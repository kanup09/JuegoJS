const { Router } = require('express');

function crearRutasTumba(tumbaControlador, autenticacionMiddleware) {
  const router = Router();
  router.post('/:id/epitafio', autenticacionMiddleware, tumbaControlador.actualizarEpitafio);
  return router;
}

module.exports = crearRutasTumba;
