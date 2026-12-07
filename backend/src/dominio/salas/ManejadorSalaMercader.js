const ManejadorSalaBase = require('./ManejadorSalaBase');
const ErrorAplicacion = require('../../utilidades/ErrorAplicacion');

/**
 * Maneja salas de mercader errante (3 ítems aleatorios comprables con oro).
 */
class ManejadorSalaMercader extends ManejadorSalaBase {
  presentar(datosSala) {
    const ofertas = (datosSala.items || []).map((oferta) => ({
      ...oferta,
      vendido: Boolean(oferta.comprado),
    }));
    const acciones = ofertas
      .filter((oferta) => !oferta.vendido)
      .map((oferta) => ({
        id: 'comprar_item',
        parametros: { item_id: oferta.item_id },
        etiqueta: `Comprar ${oferta.nombre} (${oferta.precio} Oro)`,
        riesgo: 'ninguno',
      }));

    acciones.push({
      id: 'ignorar',
      etiqueta: 'Despedirse y seguir descendiendo',
      riesgo: 'ninguno',
    });

    return {
      tipo: 'mercader',
      titulo: 'Mercader Encapuchado',
      descripcion:
        'Un viejo envuelto en harapos húmedos extiende un paño sobre la piedra. "Todo tiene precio abajo del sol."',
      datos: {
        items: ofertas,
      },
      acciones_disponibles: acciones,
    };
  }

  resolver(accion, payload, { partida }) {
    if (accion === 'ignorar') {
      return {
        log: ['El mercader recoge su lámpara de aceite mientras bajás las escaleras.'],
        avanzarPiso: true,
      };
    }

    if (accion === 'comprar_item') {
      const itemId = Number(payload?.item_id);
      if (!itemId) {
        throw new ErrorAplicacion('Indicá el item_id que querés comprar.', 400);
      }

      const oferta = (partida.datosSala.items || []).find(
        (entry) => Number(entry.item_id) === itemId && !entry.comprado
      );
      if (!oferta) {
        throw new ErrorAplicacion('Ese ítem no está disponible en la mesa del mercader.', 400);
      }

      if (!partida.gastarOro(oferta.precio)) {
        throw new ErrorAplicacion(`Necesitás ${oferta.precio} de oro para comprar ${oferta.nombre}.`, 400);
      }

      oferta.comprado = true;
      return {
        log: [`Pagás ${oferta.precio} de oro y guardás ${oferta.nombre} en tu mochila.`],
        avanzarPiso: false,
        itemCompradoId: oferta.item_id,
      };
    }

    throw new ErrorAplicacion(`Acción no válida frente al mercader: ${accion}`, 400);
  }
}

module.exports = ManejadorSalaMercader;
