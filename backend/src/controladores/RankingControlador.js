/**
 * Controlador HTTP para el ranking público de pisos y tumbas recientes.
 */
class RankingControlador {
  constructor(rankingServicio) {
    this.rankingServicio = rankingServicio;
  }

  obtener = async (_req, res, next) => {
    try {
      const resultado = await this.rankingServicio.obtenerRanking();
      return res.status(200).json(resultado);
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = RankingControlador;
