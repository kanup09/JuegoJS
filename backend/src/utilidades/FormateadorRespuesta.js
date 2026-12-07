/**
 * Construye las respuestas HTTP respetando el contrato JSON obligatorio de la API.
 */
class FormateadorRespuesta {
  static formatearEstadoPartida({
    partidaJugador,
    salaPresentacion,
    logTurno = [],
    tumbaCreadaId = null,
  }) {
    return {
      partida: {
        id: Number(partidaJugador.id),
        piso_actual: Number(partidaJugador.pisoActual),
        hp_actual: Number(partidaJugador.hpActual),
        hp_max: Number(partidaJugador.hpMax),
        ataque_total: Number(partidaJugador.obtenerAtaqueTotal()),
        defensa_total: Number(partidaJugador.obtenerDefensaTotal()),
        oro: Number(partidaJugador.oro),
        estado: partidaJugador.estado,
      },
      inventario: partidaJugador.inventario.map((item) => ({
        id: Number(item.id),
        item_id: Number(item.item_id),
        nombre: item.nombre,
        tipo: item.tipo,
        valor_efecto: Number(item.valor_efecto),
        rareza: item.rareza,
        equipado: Boolean(item.equipado),
        cantidad: Number(item.cantidad),
      })),
      sala: salaPresentacion,
      log_turno: Array.isArray(logTurno) ? logTurno : [String(logTurno)],
      tumba_creada_id: tumbaCreadaId ?? null,
    };
  }

  static formatearUsuario(usuario) {
    const mejoraHp = Number(usuario.mejora_hp);
    const mejoraAtaque = Number(usuario.mejora_ataque);
    const mejoraOro = Number(usuario.mejora_oro);

    return {
      id: Number(usuario.id),
      username: usuario.username,
      esencia_oscura: Number(usuario.esencia_oscura),
      piso_maximo: Number(usuario.piso_maximo),
      mejora_hp: mejoraHp,
      mejora_ataque: mejoraAtaque,
      mejora_oro: mejoraOro,
      costos_mejora: {
        hp: 25 * (mejoraHp + 1),
        ataque: 25 * (mejoraAtaque + 1),
        oro: 25 * (mejoraOro + 1),
      },
      creado_en: usuario.creado_en,
    };
  }
}

module.exports = FormateadorRespuesta;
