const ManejadorSalaBase = require('./ManejadorSalaBase');
const ErrorAplicacion = require('../../utilidades/ErrorAplicacion');
const { obtenerEventoPorCodigo } = require('../datos/eventos');

/**
 * Maneja salas de evento con decisiones de riesgo y recompensa.
 */
class ManejadorSalaEvento extends ManejadorSalaBase {
  presentar(datosSala) {
    const evento = obtenerEventoPorCodigo(datosSala.codigo);
    if (!evento) {
      return {
        tipo: 'evento',
        titulo: datosSala.titulo || 'Eco del Pasillo',
        descripcion: datosSala.descripcion || 'Un murmullo se disuelve entre las piedras.',
        datos: { codigo: datosSala.codigo, evento_id: datosSala.codigo },
        acciones_disponibles: [
          { id: 'rechazar_evento', etiqueta: 'Seguir descendiendo', riesgo: 'ninguno' },
        ],
      };
    }

    return {
      tipo: 'evento',
      titulo: evento.titulo,
      descripcion: evento.descripcion,
      datos: { codigo: evento.codigo, evento_id: evento.codigo },
      acciones_disponibles: [
        { id: 'aceptar_evento', etiqueta: evento.etiquetaAceptar, riesgo: evento.riesgoAceptar },
        { id: 'rechazar_evento', etiqueta: evento.etiquetaRechazar, riesgo: 'ninguno' },
      ],
    };
  }

  resolver(accion, _payload, { partida }) {
    const evento = obtenerEventoPorCodigo(partida.datosSala.codigo);

    if (accion === 'aceptar_evento') {
      if (!evento) {
        throw new ErrorAplicacion('El evento ya no responde a tu llamado.', 400);
      }
      const log = evento.resolverAceptar(partida);
      return {
        log,
        avanzarPiso: !partida.estaMuerto(),
      };
    }

    if (accion === 'rechazar_evento') {
      return {
        log: ['Ignorás la tentación de la penumbra y continuás descendiendo.'],
        avanzarPiso: true,
      };
    }

    throw new ErrorAplicacion(`Acción no válida en una sala de evento: ${accion}`, 400);
  }
}

module.exports = ManejadorSalaEvento;
