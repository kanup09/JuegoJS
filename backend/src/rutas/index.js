const { Router } = require('express');
const crearRutasAutenticacion = require('./autenticacion.rutas');
const crearRutasHub = require('./hub.rutas');
const crearRutasPartida = require('./partida.rutas');
const crearRutasTumba = require('./tumba.rutas');
const crearRutasRanking = require('./ranking.rutas');

function crearRutasApi({
  autenticacionControlador,
  hubControlador,
  partidaControlador,
  tumbaControlador,
  rankingControlador,
  autenticacionMiddleware,
}) {
  const router = Router();

  router.get('/salud', (_req, res) => {
    res.status(200).json({ ok: true, juego: 'El Abismo de los Ecos' });
  });

  router.use('/auth', crearRutasAutenticacion(autenticacionControlador, autenticacionMiddleware));
  router.use('/hub', crearRutasHub(hubControlador, autenticacionMiddleware));
  router.use('/partidas', crearRutasPartida(partidaControlador, autenticacionMiddleware));
  router.use('/tumbas', crearRutasTumba(tumbaControlador, autenticacionMiddleware));
  router.use('/ranking', crearRutasRanking(rankingControlador));

  return router;
}

module.exports = crearRutasApi;
