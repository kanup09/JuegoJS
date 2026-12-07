const construirContenedor = require('./contenedor');
const crearAplicacion = require('./app');

const contenedor = construirContenedor();
const app = crearAplicacion(contenedor);

async function verificarBaseDeDatos() {
  const { bd: cfg } = contenedor.entorno;
  try {
    await contenedor.bd.consultar('SELECT 1');
    const [{ n }] = await contenedor.bd.consultar('SELECT COUNT(*) AS n FROM catalogo_items');
    if (n === 0) {
      console.warn('[Aviso] El catálogo de ítems está vacío. Ejecutá: npm run db:semilla');
    }
  } catch (error) {
    console.error(`\n[Error de base de datos] ${error.code || ''} ${error.message}`);
    console.error(`  Intentando conectar a ${cfg.usuario}@${cfg.host}:${cfg.puerto}/${cfg.nombre}`);
    if (error.code === 'ECONNREFUSED') console.error('  -> MySQL no está corriendo (o el host/puerto es otro).');
    if (error.code === 'ER_ACCESS_DENIED_ERROR') console.error('  -> Usuario o contraseña incorrectos: revisá DB_USER / DB_PASSWORD en backend/.env');
    if (error.code === 'ER_BAD_DB_ERROR') console.error('  -> La base no existe: ejecutá `npm run db:inicializar`');
    if (error.code === 'ER_NO_SUCH_TABLE') console.error('  -> Faltan las tablas: ejecutá `npm run db:inicializar` y `npm run db:semilla`');
    process.exit(1);
  }
}

let servidor;
verificarBaseDeDatos().then(() => {
  servidor = app.listen(contenedor.entorno.puerto, () => {
    console.log(
      `[El Abismo de los Ecos] API escuchando en http://localhost:${contenedor.entorno.puerto}`
    );
  });
});

async function apagarConGracia(senal) {
  console.log(`\nRecibida señal ${senal}. Cerrando servidor y conexiones MySQL...`);
  if (!servidor) {
    await contenedor.bd.cerrar();
    process.exit(0);
  }
  servidor.close(async () => {
    await contenedor.bd.cerrar();
    process.exit(0);
  });
}

process.on('SIGINT', () => apagarConGracia('SIGINT'));
process.on('SIGTERM', () => apagarConGracia('SIGTERM'));
