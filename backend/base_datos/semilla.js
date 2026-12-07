const entorno = require('../src/configuracion/entorno');
const BaseDeDatos = require('../src/configuracion/BaseDeDatos');
const CATALOGO_ITEMS = require('../src/dominio/datos/catalogoItems');

async function sembrarCatalogo() {
  const bd = new BaseDeDatos(entorno.bd);

  try {
    for (const item of CATALOGO_ITEMS) {
      await bd.consultar(
        `INSERT INTO catalogo_items (nombre, tipo, valor_efecto, rareza, precio_base)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           tipo = VALUES(tipo),
           valor_efecto = VALUES(valor_efecto),
           rareza = VALUES(rareza),
           precio_base = VALUES(precio_base)`,
        [item.nombre, item.tipo, item.valor_efecto, item.rareza, item.precio_base]
      );
    }
    console.log(`Semilla ejecutada con éxito: ${CATALOGO_ITEMS.length} ítems sincronizados.`);
  } finally {
    await bd.cerrar();
  }
}

sembrarCatalogo().catch((error) => {
  console.error('Error al ejecutar la semilla de ítems:', error.message);
  process.exit(1);
});
