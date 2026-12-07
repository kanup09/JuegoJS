const MAPEO_COLUMNAS_MEJORA = {
  hp: 'mejora_hp',
  ataque: 'mejora_ataque',
  oro: 'mejora_oro',
};

/**
 * Repositorio para operaciones SQL sobre la tabla `usuarios`.
 */
class UsuarioRepositorio {
  constructor(bd) {
    this.bd = bd;
  }

  async crear({ username, passwordHash }, conexion = null) {
    const resultado = await this.bd.consultar(
      'INSERT INTO usuarios (username, password_hash) VALUES (?, ?)',
      [username, passwordHash],
      conexion
    );
    return this.buscarPorId(resultado.insertId, conexion);
  }

  async buscarPorUsername(username, conexion = null) {
    const filas = await this.bd.consultar(
      'SELECT * FROM usuarios WHERE username = ? LIMIT 1',
      [username],
      conexion
    );
    return filas[0] || null;
  }

  async buscarPorId(id, conexion = null, bloquear = false) {
    const lock = bloquear && conexion ? ' FOR UPDATE' : '';
    const filas = await this.bd.consultar(
      `SELECT * FROM usuarios WHERE id = ? LIMIT 1${lock}`,
      [id],
      conexion
    );
    return filas[0] || null;
  }

  async aplicarMejora({ usuarioId, tipoMejora, costoEsencia }, conexion = null) {
    const columna = MAPEO_COLUMNAS_MEJORA[tipoMejora];
    if (!columna) return false;

    const resultado = await this.bd.consultar(
      `UPDATE usuarios
       SET ${columna} = ${columna} + 1,
           esencia_oscura = esencia_oscura - ?
       WHERE id = ? AND esencia_oscura >= ?`,
      [costoEsencia, usuarioId, costoEsencia],
      conexion
    );
    return resultado.affectedRows > 0;
  }

  async registrarFinPartida({ usuarioId, esenciaGanada, pisoAlcanzado }, conexion = null) {
    await this.bd.consultar(
      `UPDATE usuarios
       SET esencia_oscura = esencia_oscura + ?,
           piso_maximo = GREATEST(piso_maximo, ?)
       WHERE id = ?`,
      [esenciaGanada, pisoAlcanzado, usuarioId],
      conexion
    );
  }

  async obtenerTopPisos(limite = 10) {
    const limiteSeguro = Math.max(1, Math.min(50, Math.floor(Number(limite) || 10)));
    return this.bd.consultar(
      `SELECT id, username, piso_maximo, esencia_oscura, creado_en
       FROM usuarios
       ORDER BY piso_maximo DESC, esencia_oscura DESC, id ASC
       LIMIT ${limiteSeguro}`
    );
  }
}

module.exports = UsuarioRepositorio;
