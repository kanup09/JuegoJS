const ErrorAplicacion = require('../../utilidades/ErrorAplicacion');

/**
 * Resuelve la lógica pura de un turno de combate por turnos.
 */
class MotorCombate {
  resolverTurno({ accion, payload, partida, enemigo }) {
    const log = [];
    const reliquia = partida.obtenerReliquiaEquipada();
    let enemigoDerrotado = false;
    let huyo = false;

    if (accion === 'atacar' || accion === 'ataque_pesado') {
      const esPesado = accion === 'ataque_pesado';
      if (esPesado && Math.random() < 0.3) {
        log.push(`Intentás un golpe devastador contra ${enemigo.nombre}, pero tu hoja corta el aire.`);
      } else {
        let dano = partida.obtenerAtaqueTotal();
        if (esPesado) {
          dano = Math.round(dano * 1.6);
        }

        let esCritico = false;
        if (reliquia && reliquia.efecto && reliquia.efecto.obtenerProbabilidadCritico) {
          const prob = reliquia.efecto.obtenerProbabilidadCritico(reliquia.item.valor_efecto);
          if (Math.random() < prob) {
            dano = Math.round(dano * 1.5);
            esCritico = true;
          }
        }

        enemigo.hp_actual = Math.max(0, enemigo.hp_actual - dano);
        const etiquetaGolpe = esPesado ? 'Ataque pesado' : 'Golpe certero';
        log.push(
          `${etiquetaGolpe}${esCritico ? ' (CRÍTICO)' : ''}: infligís ${dano} de daño a ${enemigo.nombre}.`
        );

        if (reliquia && reliquia.efecto && reliquia.efecto.alGolpear) {
          const efectoGolpe = reliquia.efecto.alGolpear({
            valorEfecto: reliquia.item.valor_efecto,
          });
          if (efectoGolpe && efectoGolpe.curacion > 0) {
            const curado = partida.curar(efectoGolpe.curacion);
            if (curado > 0) {
              log.push(efectoGolpe.mensaje);
            }
          }
        }
      }
    } else if (accion === 'usar_item') {
      const inventarioId = payload?.inventario_id ? Number(payload.inventario_id) : null;
      const pocion = partida.inventario.find(
        (item) =>
          item.tipo === 'pocion' &&
          item.cantidad > 0 &&
          (inventarioId ? item.id === inventarioId : true)
      );

      if (!pocion) {
        throw new ErrorAplicacion('No tenés pociones disponibles en tu mochila.', 400);
      }

      const curado = partida.curar(pocion.valor_efecto);
      pocion.cantidad -= 1;
      log.push(`Bebés ${pocion.nombre} y recuperás ${curado} HP.`);
      const contraataque = this.#aplicarContraataqueEnemigo({ partida, enemigo, reliquia, log });
      return {
        log,
        enemigoDerrotado: contraataque.enemigoDerrotadoPorReflejo,
        huyo: false,
        pocionConsumida: pocion,
      };
    } else if (accion === 'huir') {
      if (enemigo.es_jefe) {
        throw new ErrorAplicacion('No hay salida atrás: debés enfrentar al Eco Primordial.', 400);
      }

      if (Math.random() < 0.5) {
        huyo = true;
        log.push(`Aprovechás una sombra y huís de ${enemigo.nombre} hacia las escaleras.`);
        return { log, enemigoDerrotado: false, huyo: true };
      }

      log.push(`Intentás escapar, pero ${enemigo.nombre} te corta el paso.`);
      const contraataque = this.#aplicarContraataqueEnemigo({ partida, enemigo, reliquia, log });
      return {
        log,
        enemigoDerrotado: contraataque.enemigoDerrotadoPorReflejo,
        huyo: false,
      };
    } else {
      throw new ErrorAplicacion(`Acción de combate no reconocida: ${accion}`, 400);
    }

    if (enemigo.hp_actual <= 0) {
      enemigoDerrotado = true;
      log.push(`${enemigo.nombre} cae vencido y se disuelve en polvo gris.`);
      return { log, enemigoDerrotado, huyo };
    }

    const contraataque = this.#aplicarContraataqueEnemigo({ partida, enemigo, reliquia, log });
    return {
      log,
      enemigoDerrotado: contraataque.enemigoDerrotadoPorReflejo || false,
      huyo: false,
    };
  }

  #aplicarContraataqueEnemigo({ partida, enemigo, reliquia, log }) {
    const defensa = partida.obtenerDefensaTotal();
    const danoEnemigo = Math.max(1, enemigo.ataque - defensa);
    partida.recibirDano(danoEnemigo);
    log.push(`${enemigo.nombre} te ataca y causa ${danoEnemigo} de daño.`);

    let enemigoDerrotadoPorReflejo = false;
    if (!partida.estaMuerto() && reliquia && reliquia.efecto && reliquia.efecto.alRecibirGolpe) {
      const reflejo = reliquia.efecto.alRecibirGolpe({
        valorEfecto: reliquia.item.valor_efecto,
        enemigo,
      });
      if (reflejo) {
        log.push(reflejo.mensaje);
        if (enemigo.hp_actual <= 0) {
          enemigoDerrotadoPorReflejo = true;
          log.push(`${enemigo.nombre} sucumbe ante la maldición de tu reliquia.`);
        }
      }
    }

    return { enemigoDerrotadoPorReflejo };
  }
}

module.exports = MotorCombate;
