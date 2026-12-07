const { Router } = require('express');

function crearRutasPartida(partidaControlador, autenticacionMiddleware) {
  const router = Router();
  router.use(autenticacionMiddleware);
  router.post('/nueva', partidaControlador.nueva);
  router.get('/actual', partidaControlador.actual);
  router.post('/accion', partidaControlador.accion);
  return router;
}

module.exports = crearRutasPartida;
