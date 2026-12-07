/**
 * Servicio de consulta pública del ranking de descensos y últimas tumbas.
 */
class RankingServicio {
  constructor({ usuarioRepositorio, tumbaRepositorio }) {
    this.usuarioRepositorio = usuarioRepositorio;
    this.tumbaRepositorio = tumbaRepositorio;
  }

  async obtenerRanking() {
    const [topPisos, ultimasTumbas] = await Promise.all([
      this.usuarioRepositorio.obtenerTopPisos(10),
      this.tumbaRepositorio.obtenerUltimasTumbas(10),
    ]);

    return {
      top_pisos: topPisos.map((u) => ({
        id: Number(u.id),
        username: u.username,
        piso_maximo: Number(u.piso_maximo),
        esencia_oscura: Number(u.esencia_oscura),
      })),
      ultimas_tumbas: ultimasTumbas.map((t) => ({
        id: Number(t.id),
        jugador_caido: t.jugador_caido,
        piso: Number(t.piso),
        epitafio: t.epitafio,
        poder_espectro: Number(t.poder_espectro),
        saqueada: Boolean(t.saqueada),
        item_botin: t.item_botin_nombre
          ? { nombre: t.item_botin_nombre, rareza: t.item_botin_rareza }
          : null,
        creado_en: t.creado_en,
      })),
    };
  }
}

module.exports = RankingServicio;
