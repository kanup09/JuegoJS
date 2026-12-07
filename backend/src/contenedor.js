const entorno = require('./configuracion/entorno');
const BaseDeDatos = require('./configuracion/BaseDeDatos');
const crearAutenticacionMiddleware = require('./middlewares/autenticacionMiddleware');
const crearCorsMiddleware = require('./middlewares/corsMiddleware');

const UsuarioRepositorio = require('./repositorios/UsuarioRepositorio');
const CatalogoItemsRepositorio = require('./repositorios/CatalogoItemsRepositorio');
const PartidaRepositorio = require('./repositorios/PartidaRepositorio');
const InventarioRepositorio = require('./repositorios/InventarioRepositorio');
const TumbaRepositorio = require('./repositorios/TumbaRepositorio');

const FabricaEnemigos = require('./dominio/combate/FabricaEnemigos');
const MotorCombate = require('./dominio/combate/MotorCombate');
const GeneradorSalas = require('./dominio/GeneradorSalas');
const ManejadorSalaCombate = require('./dominio/salas/ManejadorSalaCombate');
const ManejadorSalaTumba = require('./dominio/salas/ManejadorSalaTumba');
const ManejadorSalaEvento = require('./dominio/salas/ManejadorSalaEvento');
const ManejadorSalaMercader = require('./dominio/salas/ManejadorSalaMercader');
const RegistroSalas = require('./dominio/salas/RegistroSalas');

const AutenticacionServicio = require('./servicios/AutenticacionServicio');
const HubServicio = require('./servicios/HubServicio');
const RankingServicio = require('./servicios/RankingServicio');
const TumbaServicio = require('./servicios/TumbaServicio');
const PartidaServicio = require('./servicios/PartidaServicio');

const AutenticacionControlador = require('./controladores/AutenticacionControlador');
const HubControlador = require('./controladores/HubControlador');
const RankingControlador = require('./controladores/RankingControlador');
const TumbaControlador = require('./controladores/TumbaControlador');
const PartidaControlador = require('./controladores/PartidaControlador');

/**
 * Composition Root: instancia y conecta todas las capas del backend.
 */
function construirContenedor() {
  const bd = new BaseDeDatos(entorno.bd);

  // Repositorios
  const usuarioRepositorio = new UsuarioRepositorio(bd);
  const catalogoItemsRepositorio = new CatalogoItemsRepositorio(bd);
  const partidaRepositorio = new PartidaRepositorio(bd);
  const inventarioRepositorio = new InventarioRepositorio(bd);
  const tumbaRepositorio = new TumbaRepositorio(bd);

  // Dominio
  const fabricaEnemigos = new FabricaEnemigos();
  const motorCombate = new MotorCombate();
  const generadorSalas = new GeneradorSalas({
    fabricaEnemigos,
    tumbaRepositorio,
    catalogoItemsRepositorio,
  });

  const registroSalas = new RegistroSalas({
    combate: new ManejadorSalaCombate(motorCombate),
    tumba: new ManejadorSalaTumba(fabricaEnemigos),
    evento: new ManejadorSalaEvento(),
    mercader: new ManejadorSalaMercader(),
  });

  // Servicios
  const autenticacionServicio = new AutenticacionServicio({
    usuarioRepositorio,
    configJwt: entorno.jwt,
  });
  const hubServicio = new HubServicio({ usuarioRepositorio });
  const rankingServicio = new RankingServicio({
    usuarioRepositorio,
    tumbaRepositorio,
  });
  const tumbaServicio = new TumbaServicio({ tumbaRepositorio });
  const partidaServicio = new PartidaServicio({
    bd,
    usuarioRepositorio,
    partidaRepositorio,
    inventarioRepositorio,
    catalogoItemsRepositorio,
    tumbaRepositorio,
    generadorSalas,
    registroSalas,
  });

  // Controladores
  const autenticacionControlador = new AutenticacionControlador(autenticacionServicio);
  const hubControlador = new HubControlador(hubServicio);
  const rankingControlador = new RankingControlador(rankingServicio);
  const tumbaControlador = new TumbaControlador(tumbaServicio);
  const partidaControlador = new PartidaControlador(partidaServicio);

  // Middlewares configurados
  const autenticacionMiddleware = crearAutenticacionMiddleware(entorno.jwt.secreto);
  const corsMiddleware = crearCorsMiddleware(entorno.corsOrigen);

  return {
    entorno,
    bd,
    autenticacionMiddleware,
    corsMiddleware,
    autenticacionControlador,
    hubControlador,
    rankingControlador,
    tumbaControlador,
    partidaControlador,
  };
}

module.exports = construirContenedor;
