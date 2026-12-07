/**
 * Repositorio para operaciones SQL sobre la tabla `tumbas`.
 */
class TumbaRepositorio {
  constructor(bd) {
    this.bd = bd;
  }

  async crear({ usuarioCaidoId, piso, epitafio, poderEspectro, itemBotinId }, conexion = null) {
    const resultado = await this.bd.consultar(
      `INSERT INTO tumbas (usuario_caido_id, piso, epitafio, poder_espectro, item_botin_id, saqueada)
       VALUES (?, ?, ?, ?, ?, FALSE)`,
      [usuarioCaidoId, piso, epitafio, poderEspectro, itemBotinId || null],
      conexion
    );
    return resultado.insertId;
  }

  async buscarPorId(id, conexion = null) {
    const filas = await this.bd.consultar(
      'SELECT * FROM tumbas WHERE id = ? LIMIT 1',
      [id],
      conexion
    );
    return filas[0] || null;
  }

  async actualizarEpitafio({ id, usuarioCaidoId, epitafio }) {
    const resultado = await this.bd.consultar(
      'UPDATE tumbas SET epitafio = ? WHERE id = ? AND usuario_caido_id = ?',
      [epitafio, id, usuarioCaidoId]
    );
    return resultado.affectedRows > 0;
  }

  async buscarDisponibleEnPiso(piso, usuarioId, conexion = null) {
    const filas = await this.bd.consultar(
      `SELECT t.id, t.piso, t.epitafio, t.poder_espectro, t.item_botin_id,
              u.username AS jugador_caido,
              ci.nombre AS botin_nombre, ci.rareza AS botin_rareza, ci.valor_efecto AS botin_valor_efecto
       FROM tumbas t
       INNER JOIN usuarios u ON u.id = t.usuario_caido_id
       LEFT JOIN catalogo_items ci ON ci.id = t.item_botin_id
       WHERE t.piso = ?
         AND t.saqueada = FALSE
         AND t.usuario_caido_id != ?
       ORDER BY RAND()
       LIMIT 1`,
      [piso, usuarioId],
      conexion
    );
    return filas[0] || null;
  }

  async marcarSaqueada(id, conexion = null) {
    const resultado = await this.bd.consultar(
      'UPDATE tumbas SET saqueada = TRUE WHERE id = ? AND saqueada = FALSE',
      [id],
      conexion
    );
    return resultado.affectedRows > 0;
  }

  async obtenerUltimasTumbas(limite = 10) {
    const limiteSeguro = Math.max(1, Math.min(50, Math.floor(Number(limite) || 10)));
    return this.bd.consultar(
      `SELECT t.id, t.piso, t.epitafio, t.poder_espectro, t.saqueada, t.creado_en,
              u.username AS jugador_caido,
              ci.nombre AS item_botin_nombre, ci.rareza AS item_botin_rareza
       FROM tumbas t
       INNER JOIN usuarios u ON u.id = t.usuario_caido_id
       LEFT JOIN catalogo_items ci ON ci.id = t.item_botin_id
       ORDER BY t.creado_en DESC, t.id DESC
       LIMIT ${limiteSeguro}`
    );
  }
}

module.exports = TumbaRepositorio;
