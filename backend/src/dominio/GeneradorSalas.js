const { PISO_JEFE_FINAL } = require('./datos/enemigos');
const { EVENTOS_ABISMO } = require('./datos/eventos');

/**
 * Genera el contenido de la sala correspondiente al piso al que desciende el jugador.
 */
class GeneradorSalas {
  constructor({ fabricaEnemigos, tumbaRepositorio, catalogoItemsRepositorio }) {
    this.fabricaEnemigos = fabricaEnemigos;
    this.tumbaRepositorio = tumbaRepositorio;
    this.catalogoItemsRepositorio = catalogoItemsRepositorio;
  }

  async generarParaPiso({ piso, usuarioId, conexion = null }) {
    if (piso >= PISO_JEFE_FINAL) {
      const jefe = this.fabricaEnemigos.crearJefeFinal(piso);
      return {
        tipoSala: 'combate',
        datosSala: { enemigo: jefe },
        logEntrada: [
          `Descendiste al Piso ${piso}, el fondo último del abismo.`,
          `Ante un trono de lápidas rotas aguarda ${jefe.nombre}.`,
        ],
      };
    }

    const tirada = Math.random();

    // 15% Tumba (si no hay disponible en ese piso, cae a combate)
    if (tirada < 0.15) {
      const tumba = await this.tumbaRepositorio.buscarDisponibleEnPiso(piso, usuarioId, conexion);
      if (tumba) {
        return {
          tipoSala: 'tumba',
          datosSala: {
            tumba_id: Number(tumba.id),
            jugador_caido: tumba.jugador_caido,
            epitafio: tumba.epitafio,
            poder_espectro: Number(tumba.poder_espectro),
            item_botin_id: tumba.item_botin_id ? Number(tumba.item_botin_id) : null,
            botin_visible: tumba.botin_nombre
              ? {
                  nombre: tumba.botin_nombre,
                  rareza: tumba.botin_rareza,
                  valor_efecto: Number(tumba.botin_valor_efecto),
                }
              : null,
          },
          logEntrada: [
            `Descendiste al Piso ${piso}.`,
            'El aire se vuelve helado frente a una tumba reciente.',
          ],
        };
      }
    }

    // 55% Combate (incluye el fallback si no hubo tumba disponible)
    if (tirada < 0.7) {
      const enemigo = this.fabricaEnemigos.crearEnemigoParaPiso(piso);
      return {
        tipoSala: 'combate',
        datosSala: { enemigo },
        logEntrada: [
          `Descendiste al Piso ${piso}.`,
          `De la oscuridad surge ${enemigo.nombre}.`,
        ],
      };
    }

    // 20% Evento
    if (tirada < 0.9) {
      const evento = EVENTOS_ABISMO[Math.floor(Math.random() * EVENTOS_ABISMO.length)];
      return {
        tipoSala: 'evento',
        datosSala: {
          codigo: evento.codigo,
          titulo: evento.titulo,
          descripcion: evento.descripcion,
        },
        logEntrada: [
          `Descendiste al Piso ${piso}.`,
          `Encontrás una cámara silenciosa: ${evento.titulo}.`,
        ],
      };
    }

    // 10% Mercader
    const items = await this.catalogoItemsRepositorio.obtenerAleatorios(3, conexion);
    if (items.length === 0) {
      const enemigo = this.fabricaEnemigos.crearEnemigoParaPiso(piso);
      return {
        tipoSala: 'combate',
        datosSala: { enemigo },
        logEntrada: [
          `Descendiste al Piso ${piso}.`,
          `De la oscuridad surge ${enemigo.nombre}.`,
        ],
      };
    }

    const ofertas = items.map((item) => ({
      item_id: Number(item.id),
      nombre: item.nombre,
      tipo: item.tipo,
      valor_efecto: Number(item.valor_efecto),
      rareza: item.rareza,
      precio: Math.max(8, Math.round(Number(item.precio_base) * (1 + (piso - 1) * 0.05))),
      comprado: false,
    }));

    return {
      tipoSala: 'mercader',
      datosSala: { items: ofertas },
      logEntrada: [
        `Descendiste al Piso ${piso}.`,
        'Un farol mortecino ilumina la silueta de un mercader encapuchado.',
      ],
    };
  }
}

module.exports = GeneradorSalas;
