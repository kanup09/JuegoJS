const ErrorAplicacion = require('../utilidades/ErrorAplicacion');
const FormateadorRespuesta = require('../utilidades/FormateadorRespuesta');
const PartidaJugador = require('../dominio/PartidaJugador');

/**
 * Orquesta el ciclo de vida de una partida: inicio, recuperación anti-F5, acciones, muerte y victoria.
 */
class PartidaServicio {
  constructor({
    bd,
    usuarioRepositorio,
    partidaRepositorio,
    inventarioRepositorio,
    catalogoItemsRepositorio,
    tumbaRepositorio,
    generadorSalas,
    registroSalas,
  }) {
    this.bd = bd;
    this.usuarioRepositorio = usuarioRepositorio;
    this.partidaRepositorio = partidaRepositorio;
    this.inventarioRepositorio = inventarioRepositorio;
    this.catalogoItemsRepositorio = catalogoItemsRepositorio;
    this.tumbaRepositorio = tumbaRepositorio;
    this.generadorSalas = generadorSalas;
    this.registroSalas = registroSalas;
  }

  async iniciarOContinuar(usuarioId) {
    return this.bd.ejecutarEnTransaccion(async (conexion) => {
      // Lock sobre el usuario: serializa llamadas simultáneas a "nueva" (doble clic, 2 pestañas).
      const usuario = await this.usuarioRepositorio.buscarPorId(usuarioId, conexion, true);
      if (!usuario) {
        throw new ErrorAplicacion('Errante no encontrado.', 404);
      }

      const partidaExistente = await this.partidaRepositorio.buscarActivaPorUsuario(
        usuarioId,
        conexion
      );
      if (partidaExistente) {
        return this.#construirRespuestaDesdeFila(
          partidaExistente,
          ['Retomás tu descenso donde lo dejaste.'],
          conexion,
          usuario
        );
      }

      const hpMax = 100 + Number(usuario.mejora_hp) * 15;
      const ataqueBase = 10 + Number(usuario.mejora_ataque) * 2;
      const defensaBase = 2;
      const oroInicial = Number(usuario.mejora_oro) * 10;

      const salaInicial = await this.generadorSalas.generarParaPiso({
        piso: 1,
        usuarioId,
        conexion,
      });

      const filaPartida = await this.partidaRepositorio.crear(
        {
          usuarioId,
          pisoActual: 1,
          hpActual: hpMax,
          hpMax,
          ataqueBase,
          defensaBase,
          oro: oroInicial,
          tipoSala: salaInicial.tipoSala,
          datosSala: salaInicial.datosSala,
        },
        conexion
      );

      const pocionInicial = await this.catalogoItemsRepositorio.buscarPorNombre(
        'Poción Menor',
        conexion
      );
      if (pocionInicial) {
        await this.inventarioRepositorio.agregarItem(
          {
            partidaId: filaPartida.id,
            itemId: pocionInicial.id,
            tipo: pocionInicial.tipo,
            equipado: false,
            cantidad: 1,
          },
          conexion
        );
      }

      return this.#construirRespuestaDesdeFila(
        filaPartida,
        ['Cruzás el umbral del abismo con una Poción Menor.', ...salaInicial.logEntrada],
        conexion,
        usuario
      );
    });
  }

  async obtenerActual(usuarioId) {
    const filaPartida = await this.partidaRepositorio.buscarActivaPorUsuario(usuarioId);
    if (!filaPartida) {
      throw new ErrorAplicacion('No tenés ninguna partida activa en curso.', 404);
    }

    return this.#construirRespuestaDesdeFila(filaPartida, [
      `Observás el Piso ${filaPartida.piso_actual} entre las sombras.`,
    ]);
  }

  async ejecutarAccion({ usuarioId, accion, payload = {} }) {
    if (typeof accion !== 'string' || !accion.trim()) {
      throw new ErrorAplicacion('Debés indicar una acción válida.', 400);
    }

    return this.bd.ejecutarEnTransaccion(async (conexion) => {
      const filaPartida = await this.partidaRepositorio.buscarActivaPorUsuario(
        usuarioId,
        conexion,
        true
      );
      if (!filaPartida) {
        throw new ErrorAplicacion('No tenés ninguna partida activa en curso.', 404);
      }

      const usuario = await this.usuarioRepositorio.buscarPorId(usuarioId, conexion);
      const inventario = await this.inventarioRepositorio.obtenerPorPartida(
        filaPartida.id,
        conexion
      );

      const partida = new PartidaJugador({
        ...filaPartida,
        inventario,
        mejora_oro: usuario?.mejora_oro || 0,
      });

      if (accion === 'equipar_item') {
        const logEquip = await this.#equiparItem({
          partida,
          inventarioId: payload.inventario_id,
          conexion,
        });
        const inventarioActualizado = await this.inventarioRepositorio.obtenerPorPartida(
          partida.id,
          conexion
        );
        partida.inventario = inventarioActualizado;
        const salaPresentacion = this.registroSalas
          .obtener(partida.tipoSala)
          .presentar(partida.datosSala, partida);

        return FormateadorRespuesta.formatearEstadoPartida({
          partidaJugador: partida,
          salaPresentacion,
          logTurno: logEquip,
          tumbaCreadaId: null,
        });
      }

      const manejador = this.registroSalas.obtener(partida.tipoSala);
      const efectos = manejador.resolver(accion, payload, { partida });
      const logFinal = [...(efectos.log || [])];

      await this.#aplicarEfectosInventario({ partida, efectos, logFinal, conexion });

      let tumbaCreadaId = null;

      if (partida.estaMuerto()) {
        tumbaCreadaId = await this.#procesarMuerte({ partida, usuario, logFinal, conexion });
      } else if (efectos.victoriaFinal) {
        await this.#procesarVictoria({ partida, logFinal, conexion });
      } else if (efectos.avanzarPiso) {
        await this.#avanzarAlSiguientePiso({ partida, usuarioId, logFinal, conexion });
      }

      await this.partidaRepositorio.actualizarEstado(partida, conexion);
      const inventarioFinal = await this.inventarioRepositorio.obtenerPorPartida(
        partida.id,
        conexion
      );
      partida.inventario = inventarioFinal;

      const salaPresentacion = this.#presentarSalaSegunEstado(partida);

      return FormateadorRespuesta.formatearEstadoPartida({
        partidaJugador: partida,
        salaPresentacion,
        logTurno: logFinal,
        tumbaCreadaId,
      });
    });
  }

  async #equiparItem({ partida, inventarioId, conexion }) {
    const idBuscado = Number(inventarioId);
    if (!idBuscado) {
      throw new ErrorAplicacion('Indicá el inventario_id del ítem a equipar.', 400);
    }

    const registro = await this.inventarioRepositorio.buscarRegistroEnPartida(
      idBuscado,
      partida.id,
      conexion
    );
    if (!registro) {
      throw new ErrorAplicacion('Ese ítem no pertenece a tu mochila actual.', 404);
    }
    if (registro.tipo === 'pocion') {
      throw new ErrorAplicacion('Las pociones no se equipan; usalas en combate con usar_item.', 400);
    }

    await this.inventarioRepositorio.equiparItem(
      {
        partidaId: partida.id,
        inventarioId: registro.id,
        tipo: registro.tipo,
      },
      conexion
    );

    return [`Equipás ${registro.nombre} (${registro.tipo}).`];
  }

  async #aplicarEfectosInventario({ partida, efectos, logFinal, conexion }) {
    if (efectos.pocionConsumida) {
      await this.inventarioRepositorio.consumirUnidad({
        inventarioId: efectos.pocionConsumida.id,
        partidaId: partida.id,
      }, conexion);
    }

    if (efectos.itemCompradoId) {
      const itemCatalogo = await this.catalogoItemsRepositorio.buscarPorId(
        efectos.itemCompradoId,
        conexion
      );
      if (itemCatalogo) {
        await this.inventarioRepositorio.agregarItem(
          {
            partidaId: partida.id,
            itemId: itemCatalogo.id,
            tipo: itemCatalogo.tipo,
          },
          conexion
        );
      }
    }

    if (efectos.tumbaSaqueadaId) {
      const saqueada = await this.tumbaRepositorio.marcarSaqueada(
        efectos.tumbaSaqueadaId,
        conexion
      );
      if (saqueada && efectos.itemOtorgadoId) {
        const botin = await this.catalogoItemsRepositorio.buscarPorId(
          efectos.itemOtorgadoId,
          conexion
        );
        if (botin) {
          await this.inventarioRepositorio.agregarItem(
            {
              partidaId: partida.id,
              itemId: botin.id,
              tipo: botin.tipo,
            },
            conexion
          );
          logFinal.push(`Arrancás ${botin.nombre} de los restos del espectro.`);
        }
      } else if (!saqueada) {
        logFinal.push('Otro errante reclamó el botín de esta tumba antes que vos.');
      }
    }
  }

  async #procesarMuerte({ partida, usuario, logFinal, conexion }) {
    partida.estado = 'muerta';

    const esenciaGanada = partida.calcularEsenciaMuerte();
    await this.usuarioRepositorio.registrarFinPartida(
      {
        usuarioId: partida.usuarioId,
        esenciaGanada,
        pisoAlcanzado: partida.pisoActual,
      },
      conexion
    );

    const mejorItem = partida.obtenerMejorItemEquipado();
    const tumbaId = await this.tumbaRepositorio.crear(
      {
        usuarioCaidoId: partida.usuarioId,
        piso: partida.pisoActual,
        epitafio: `Aquí cayó ${usuario.username}, devorado por el Piso ${partida.pisoActual}.`,
        poderEspectro: partida.calcularPoderEspectro(),
        itemBotinId: mejorItem ? mejorItem.item_id : null,
      },
      conexion
    );

    logFinal.push('Tu visión se apaga bajo el peso de la oscuridad.');
    logFinal.push(
      `Dejás una tumba en el Piso ${partida.pisoActual} y obtenés ${esenciaGanada} de esencia oscura.`
    );

    return tumbaId;
  }

  async #procesarVictoria({ partida, logFinal, conexion }) {
    partida.estado = 'victoria';
    const esenciaVictoria = Math.floor(partida.oro * 0.5) + partida.pisoActual * 15;

    await this.usuarioRepositorio.registrarFinPartida(
      {
        usuarioId: partida.usuarioId,
        esenciaGanada: esenciaVictoria,
        pisoAlcanzado: partida.pisoActual,
      },
      conexion
    );

    logFinal.push('El Eco Primordial se quiebra en mil fragmentos de silencio.');
    logFinal.push(
      `Conquistaste el Abismo de los Ecos y recibís ${esenciaVictoria} de esencia oscura.`
    );
  }

  async #avanzarAlSiguientePiso({ partida, usuarioId, logFinal, conexion }) {
    partida.pisoActual += 1;

    const reliquia = partida.obtenerReliquiaEquipada();
    if (reliquia && reliquia.efecto && reliquia.efecto.alDescender) {
      const efectoDescenso = reliquia.efecto.alDescender({
        valorEfecto: reliquia.item.valor_efecto,
      });
      if (efectoDescenso && efectoDescenso.curacion > 0) {
        const curado = partida.curar(efectoDescenso.curacion);
        if (curado > 0) {
          logFinal.push(efectoDescenso.mensaje);
        }
      }
    }

    const siguienteSala = await this.generadorSalas.generarParaPiso({
      piso: partida.pisoActual,
      usuarioId,
      conexion,
    });

    partida.tipoSala = siguienteSala.tipoSala;
    partida.datosSala = siguienteSala.datosSala;
    logFinal.push(...siguienteSala.logEntrada);
  }

  #presentarSalaSegunEstado(partida) {
    if (partida.estado === 'muerta') {
      return {
        tipo: partida.tipoSala,
        titulo: 'Fin del Descenso',
        descripcion:
          'Tu cuerpo queda atrás como advertencia para el próximo errante. Podés grabar tu epitafio antes de volver al santuario.',
        datos: {},
        acciones_disponibles: [],
      };
    }

    if (partida.estado === 'victoria') {
      return {
        tipo: partida.tipoSala,
        titulo: 'Silencio en el Abismo',
        descripcion:
          'Has vencido al corazón del abismo. Ninguna sombra vuelve a responder desde las profundidades.',
        datos: {},
        acciones_disponibles: [],
      };
    }

    return this.registroSalas
      .obtener(partida.tipoSala)
      .presentar(partida.datosSala, partida);
  }

  async #construirRespuestaDesdeFila(filaPartida, logTurno, conexion = null, usuarioCache = null) {
    const usuario =
      usuarioCache || (await this.usuarioRepositorio.buscarPorId(filaPartida.usuario_id, conexion));
    const inventario = await this.inventarioRepositorio.obtenerPorPartida(
      filaPartida.id,
      conexion
    );

    const partida = new PartidaJugador({
      ...filaPartida,
      inventario,
      mejora_oro: usuario?.mejora_oro || 0,
    });

    const salaPresentacion = this.registroSalas
      .obtener(partida.tipoSala)
      .presentar(partida.datosSala, partida);

    return FormateadorRespuesta.formatearEstadoPartida({
      partidaJugador: partida,
      salaPresentacion,
      logTurno,
      tumbaCreadaId: null,
    });
  }
}

module.exports = PartidaServicio;
