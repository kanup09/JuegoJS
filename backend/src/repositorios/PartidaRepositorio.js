/**
 * Repositorio para operaciones SQL sobre la tabla `partidas`.
 */
class PartidaRepositorio {
  constructor(bd) {
    this.bd = bd;
  }

  /**
   * Con `bloquear = true` (y una conexión transaccional) toma un lock de fila (FOR UPDATE),
   * de modo que dos acciones simultáneas del mismo jugador se ejecuten una detrás de otra.
   */
  async buscarActivaPorUsuario(usuarioId, conexion = null, bloquear = false) {
    const lock = bloquear && conexion ? ' FOR UPDATE' : '';
    const filas = await this.bd.consultar(
      `SELECT * FROM partidas
       WHERE usuario_id = ? AND estado = 'activa'
       ORDER BY id DESC
       LIMIT 1${lock}`,
      [usuarioId],
      conexion
    );
    return filas[0] || null;
  }

  async buscarPorId(id, conexion = null) {
    const filas = await this.bd.consultar(
      'SELECT * FROM partidas WHERE id = ? LIMIT 1',
      [id],
      conexion
    );
    return filas[0] || null;
  }

  async crear(
    { usuarioId, pisoActual, hpActual, hpMax, ataqueBase, defensaBase, oro, tipoSala, datosSala },
    conexion = null
  ) {
    const resultado = await this.bd.consultar(
      `INSERT INTO partidas
         (usuario_id, piso_actual, hp_actual, hp_max, ataque_base, defensa_base, oro, estado, tipo_sala, datos_sala)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'activa', ?, ?)`,
      [
        usuarioId,
        pisoActual,
        hpActual,
        hpMax,
        ataqueBase,
        defensaBase,
        oro,
        tipoSala,
        JSON.stringify(datosSala),
      ],
      conexion
    );
    return this.buscarPorId(resultado.insertId, conexion);
  }

  async actualizarEstado(partida, conexion = null) {
    await this.bd.consultar(
      `UPDATE partidas
       SET piso_actual = ?,
           hp_actual = ?,
           hp_max = ?,
           ataque_base = ?,
           defensa_base = ?,
           oro = ?,
           estado = ?,
           tipo_sala = ?,
           datos_sala = ?
       WHERE id = ?`,
      [
        partida.pisoActual,
        partida.hpActual,
        partida.hpMax,
        partida.ataqueBase,
        partida.defensaBase,
        partida.oro,
        partida.estado,
        partida.tipoSala,
        JSON.stringify(partida.datosSala),
        partida.id,
      ],
      conexion
    );
  }
}

module.exports = PartidaRepositorio;
