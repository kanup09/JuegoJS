const ErrorAplicacion = require('../utilidades/ErrorAplicacion');

/**
 * Servicio para gestionar tumbas dejadas por jugadores caídos.
 */
class TumbaServicio {
  constructor({ tumbaRepositorio }) {
    this.tumbaRepositorio = tumbaRepositorio;
  }

  async actualizarEpitafio({ tumbaId, usuarioId, epitafio }) {
    const texto = typeof epitafio === 'string' ? epitafio.trim() : '';
    if (!texto) {
      throw new ErrorAplicacion('El epitafio no puede quedar vacío.', 400);
    }
    if (texto.length > 140) {
      throw new ErrorAplicacion('El epitafio no puede superar los 140 caracteres.', 400);
    }

    const tumba = await this.tumbaRepositorio.buscarPorId(tumbaId);
    if (!tumba) {
      throw new ErrorAplicacion('La lápida buscada no existe.', 404);
    }
    if (Number(tumba.usuario_caido_id) !== Number(usuarioId)) {
      throw new ErrorAplicacion('Solo el errante caído puede grabar su propio epitafio.', 403);
    }

    await this.tumbaRepositorio.actualizarEpitafio({
      id: tumbaId,
      usuarioCaidoId: usuarioId,
      epitafio: texto,
    });

    return { ok: true };
  }
}

module.exports = TumbaServicio;
