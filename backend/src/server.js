const construirContenedor = require('./contenedor');
const crearAplicacion = require('./app');

const contenedor = construirContenedor();
const app = crearAplicacion(contenedor);

const servidor = app.listen(contenedor.entorno.puerto, () => {
  console.log(
    `[El Abismo de los Ecos] API escuchando en http://localhost:${contenedor.entorno.puerto}`
  );
});

async function apagarConGracia(senal) {
  console.log(`\nRecibida señal ${senal}. Cerrando servidor y conexiones MySQL...`);
  servidor.close(async () => {
    await contenedor.bd.cerrar();
    process.exit(0);
  });
}

process.on('SIGINT', () => apagarConGracia('SIGINT'));
process.on('SIGTERM', () => apagarConGracia('SIGTERM'));
