const ManejadorSalaBase = require('./ManejadorSalaBase');
const ErrorAplicacion = require('../../utilidades/ErrorAplicacion');

/**
 * Maneja salas de tumba: profanar (pasa a combate contra espectro), rezar o ignorar.
 */
class ManejadorSalaTumba extends ManejadorSalaBase {
  constructor(fabricaEnemigos) {
    super();
    this.fabricaEnemigos = fabricaEnemigos;
  }

  presentar(datosSala) {
    return {
      tipo: 'tumba',
      titulo: `Lápida de ${datosSala.jugador_caido}`,
      descripcion:
        'Una estela de piedra negra bloquea el pasillo. Bajo el musgo se lee un nombre grabado a cuchillo.',
      datos: {
        tumba_id: Number(datosSala.tumba_id),
        jugador_caido: datosSala.jugador_caido,
        epitafio: datosSala.epitafio,
        poder_espectro: Number(datosSala.poder_espectro),
        botin_visible: datosSala.botin_visible || null,
      },
      acciones_disponibles: [
        { id: 'profanar', etiqueta: 'Profanar tumba (Combate)', riesgo: 'alto' },
        { id: 'rezar', etiqueta: 'Presentar respetos (-10 Oro, +25 HP)', riesgo: 'ninguno' },
        { id: 'ignorar', etiqueta: 'Seguir descendiendo', riesgo: 'ninguno' },
      ],
    };
  }

  resolver(accion, _payload, { partida }) {
    const datos = partida.datosSala;

    if (accion === 'profanar') {
      const espectro = this.fabricaEnemigos.crearEspectroDeTumba(datos);
      partida.tipoSala = 'combate';
      partida.datosSala = { enemigo: espectro };

      return {
        log: [
          `Rompés el sello de la lápida de ${datos.jugador_caido}.`,
          `Un frío sepulcral recorre el pasillo: ${espectro.nombre} se alza frente a vos.`,
        ],
        avanzarPiso: false,
      };
    }

    if (accion === 'rezar') {
      if (!partida.gastarOro(10)) {
        throw new ErrorAplicacion('No tenés 10 de oro para dejar una ofrenda en la lápida.', 400);
      }
      const curado = partida.curar(25);
      return {
        log: [
          `Dejás 10 monedas sobre la piedra y murmurás una plegaria por ${datos.jugador_caido}.`,
          `Una tibieza breve cierra tus heridas (+${curado} HP).`,
        ],
        avanzarPiso: true,
      };
    }

    if (accion === 'ignorar') {
      return {
        log: ['Bordás la tumba en silencio y buscás los escalones del siguiente piso.'],
        avanzarPiso: true,
      };
    }

    throw new ErrorAplicacion(`Acción no válida en una sala de tumba: ${accion}`, 400);
  }
}

module.exports = ManejadorSalaTumba;
