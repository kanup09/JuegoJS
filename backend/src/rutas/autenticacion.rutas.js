const { Router } = require('express');

function crearRutasAutenticacion(autenticacionControlador, autenticacionMiddleware) {
  const router = Router();
  router.post('/registro', autenticacionControlador.registrar);
  router.post('/login', autenticacionControlador.iniciarSesion);
  router.get('/me', autenticacionMiddleware, autenticacionControlador.me);
  return router;
}

module.exports = crearRutasAutenticacion;
