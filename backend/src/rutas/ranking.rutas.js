const { Router } = require('express');

function crearRutasRanking(rankingControlador) {
  const router = Router();
  router.get('/', rankingControlador.obtener);
  return router;
}

module.exports = crearRutasRanking;
