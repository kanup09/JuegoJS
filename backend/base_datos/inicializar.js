const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const entorno = require('../src/configuracion/entorno');

async function inicializarBaseDeDatos() {
  const rutaEsquema = path.join(__dirname, 'esquema.sql');
  const sql = fs.readFileSync(rutaEsquema, 'utf8');

  const conexion = await mysql.createConnection({
    host: entorno.bd.host,
    port: entorno.bd.puerto,
    user: entorno.bd.usuario,
    password: entorno.bd.contrasena,
    allowPublicKeyRetrieval: true,
    multipleStatements: true,
  });

  try {
    await conexion.query(sql);
    console.log('Base de datos y tablas inicializadas correctamente.');
  } finally {
    await conexion.end();
  }
}

inicializarBaseDeDatos().catch((error) => {
  console.error('Error al inicializar la base de datos:', error.message);
  process.exit(1);
});
