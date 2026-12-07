/**
 * Repositorio para operaciones SQL sobre `inventario_partida`.
 */
class InventarioRepositorio {
  constructor(bd) {
    this.bd = bd;
  }

  async obtenerPorPartida(partidaId, conexion = null) {
    return this.bd.consultar(
      `SELECT ip.id, ip.item_id, ci.nombre, ci.tipo, ci.valor_efecto, ci.rareza, ip.equipado, ip.cantidad
       FROM inventario_partida ip
       INNER JOIN catalogo_items ci ON ci.id = ip.item_id
       WHERE ip.partida_id = ?
       ORDER BY ip.id ASC`,
      [partidaId],
      conexion
    );
  }

  async buscarRegistroEnPartida(inventarioId, partidaId, conexion = null) {
    const filas = await this.bd.consultar(
      `SELECT ip.id, ip.partida_id, ip.item_id, ip.equipado, ip.cantidad,
              ci.nombre, ci.tipo, ci.valor_efecto, ci.rareza
       FROM inventario_partida ip
       INNER JOIN catalogo_items ci ON ci.id = ip.item_id
       WHERE ip.id = ? AND ip.partida_id = ?
       LIMIT 1`,
      [inventarioId, partidaId],
      conexion
    );
    return filas[0] || null;
  }

  async agregarItem({ partidaId, itemId, tipo, equipado = false, cantidad = 1 }, conexion = null) {
    if (tipo === 'pocion') {
      const existentes = await this.bd.consultar(
        'SELECT id FROM inventario_partida WHERE partida_id = ? AND item_id = ? LIMIT 1',
        [partidaId, itemId],
        conexion
      );
      if (existentes[0]) {
        await this.bd.consultar(
          'UPDATE inventario_partida SET cantidad = cantidad + ? WHERE id = ?',
          [cantidad, existentes[0].id],
          conexion
        );
        return existentes[0].id;
      }
    }

    const resultado = await this.bd.consultar(
      `INSERT INTO inventario_partida (partida_id, item_id, equipado, cantidad)
       VALUES (?, ?, ?, ?)`,
      [partidaId, itemId, Boolean(equipado), cantidad],
      conexion
    );
    return resultado.insertId;
  }

  async equiparItem({ partidaId, inventarioId, tipo }, conexion = null) {
    await this.bd.consultar(
      `UPDATE inventario_partida ip
       INNER JOIN catalogo_items ci ON ci.id = ip.item_id
       SET ip.equipado = FALSE
       WHERE ip.partida_id = ? AND ci.tipo = ?`,
      [partidaId, tipo],
      conexion
    );

    await this.bd.consultar(
      'UPDATE inventario_partida SET equipado = TRUE WHERE id = ? AND partida_id = ?',
      [inventarioId, partidaId],
      conexion
    );
  }

  async consumirUnidad({ inventarioId, partidaId }, conexion = null) {
    await this.bd.consultar(
      'UPDATE inventario_partida SET cantidad = cantidad - 1 WHERE id = ? AND partida_id = ? AND cantidad > 0',
      [inventarioId, partidaId],
      conexion
    );

    await this.bd.consultar(
      'DELETE FROM inventario_partida WHERE id = ? AND partida_id = ? AND cantidad <= 0',
      [inventarioId, partidaId],
      conexion
    );
  }
}

module.exports = InventarioRepositorio;
