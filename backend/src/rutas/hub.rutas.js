const { Router } = require('express');

function crearRutasHub(hubControlador, autenticacionMiddleware) {
  const router = Router();
  router.post('/mejorar', autenticacionMiddleware, hubControlador.mejorar);
  return router;
}

module.exports = crearRutasHub;
