const express = require('express');
const crearRutasApi = require('./rutas');
const manejadorErrores = require('./middlewares/manejadorErrores');

function crearAplicacion(contenedor) {
  const app = express();

  app.use(contenedor.corsMiddleware);
  app.use(express.json());

  app.use(
    '/api',
    crearRutasApi({
      autenticacionControlador: contenedor.autenticacionControlador,
      hubControlador: contenedor.hubControlador,
      partidaControlador: contenedor.partidaControlador,
      tumbaControlador: contenedor.tumbaControlador,
      rankingControlador: contenedor.rankingControlador,
      autenticacionMiddleware: contenedor.autenticacionMiddleware,
    })
  );

  app.use((_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada en el abismo.' });
  });

  app.use(manejadorErrores);

  return app;
}

module.exports = crearAplicacion;
