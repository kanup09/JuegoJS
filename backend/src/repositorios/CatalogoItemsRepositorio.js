/**
 * Repositorio para consultas sobre `catalogo_items`.
 */
class CatalogoItemsRepositorio {
  constructor(bd) {
    this.bd = bd;
  }

  async buscarPorId(id, conexion = null) {
    const filas = await this.bd.consultar(
      'SELECT * FROM catalogo_items WHERE id = ? LIMIT 1',
      [id],
      conexion
    );
    return filas[0] || null;
  }

  async buscarPorNombre(nombre, conexion = null) {
    const filas = await this.bd.consultar(
      'SELECT * FROM catalogo_items WHERE nombre = ? LIMIT 1',
      [nombre],
      conexion
    );
    return filas[0] || null;
  }

  async obtenerAleatorios(cantidad = 3, conexion = null) {
    const limiteSeguro = Math.max(1, Math.min(20, Math.floor(Number(cantidad) || 3)));
    return this.bd.consultar(
      `SELECT * FROM catalogo_items ORDER BY RAND() LIMIT ${limiteSeguro}`,
      [],
      conexion
    );
  }
}

module.exports = CatalogoItemsRepositorio;
