const ManejadorSalaBase = require('./ManejadorSalaBase');

/**
 * Maneja salas de combate estándar, combates contra espectros de tumbas y el Jefe Final.
 */
class ManejadorSalaCombate extends ManejadorSalaBase {
  constructor(motorCombate) {
    super();
    this.motorCombate = motorCombate;
  }

  presentar(datosSala, partida) {
    const enemigo = datosSala.enemigo;
    const tienePocion = partida.inventario.some((i) => i.tipo === 'pocion' && i.cantidad > 0);

    const acciones = [
      { id: 'atacar', etiqueta: 'Atacar', riesgo: 'bajo' },
      { id: 'ataque_pesado', etiqueta: 'Ataque pesado (160% daño, 30% fallo)', riesgo: 'medio' },
    ];

    if (tienePocion) {
      acciones.push({ id: 'usar_item', etiqueta: 'Usar poción', riesgo: 'ninguno' });
    }

    if (!enemigo.es_jefe) {
      acciones.push({ id: 'huir', etiqueta: 'Intentar huir (50% éxito)', riesgo: 'alto' });
    }

    return {
      tipo: 'combate',
      titulo: enemigo.es_jefe
        ? `Trono del Abismo: ${enemigo.nombre}`
        : enemigo.es_espectro
          ? `Profanación: ${enemigo.nombre}`
          : `Encuentro: ${enemigo.nombre}`,
      descripcion: enemigo.descripcion,
      datos: {
        es_espectro: Boolean(enemigo.es_espectro),
        es_jefe: Boolean(enemigo.es_jefe),
        enemigo: {
          nombre: enemigo.nombre,
          hp: enemigo.hp_actual,
          hp_actual: enemigo.hp_actual,
          hp_max: enemigo.hp_max,
          ataque: enemigo.ataque,
          defensa: Number(enemigo.defensa || 0),
          es_espectro: Boolean(enemigo.es_espectro),
          es_jefe: Boolean(enemigo.es_jefe),
        },
      },
      acciones_disponibles: acciones,
    };
  }

  resolver(accion, payload, { partida }) {
    const enemigo = partida.datosSala.enemigo;
    const resultadoTurno = this.motorCombate.resolverTurno({
      accion,
      payload,
      partida,
      enemigo,
    });

    const efectos = {
      log: resultadoTurno.log,
      avanzarPiso: false,
      victoriaFinal: false,
      tumbaSaqueadaId: null,
      itemOtorgadoId: null,
      pocionConsumida: resultadoTurno.pocionConsumida || null,
    };

    if (partida.estaMuerto()) {
      return efectos;
    }

    if (resultadoTurno.huyo) {
      efectos.avanzarPiso = true;
      return efectos;
    }

    if (resultadoTurno.enemigoDerrotado) {
      const oroGanado = partida.ganarOro(enemigo.oro_recompensa);
      efectos.log.push(`Saqueás ${oroGanado} piezas de oro entre los restos.`);

      if (enemigo.es_espectro && enemigo.tumba_id) {
        efectos.tumbaSaqueadaId = enemigo.tumba_id;
        if (enemigo.item_botin_id) {
          efectos.itemOtorgadoId = enemigo.item_botin_id;
        }
      }

      if (enemigo.es_jefe) {
        efectos.victoriaFinal = true;
      } else {
        efectos.avanzarPiso = true;
      }
    }

    return efectos;
  }
}

module.exports = ManejadorSalaCombate;
