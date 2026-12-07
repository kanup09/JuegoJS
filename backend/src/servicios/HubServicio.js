const ErrorAplicacion = require('../utilidades/ErrorAplicacion');
const FormateadorRespuesta = require('../utilidades/FormateadorRespuesta');

const CAMPOS_MEJORA = {
  hp: 'mejora_hp',
  ataque: 'mejora_ataque',
  oro: 'mejora_oro',
};

/**
 * Servicio del santuario inicial (Hub) para gastar esencia oscura en mejoras permanentes.
 */
class HubServicio {
  constructor({ usuarioRepositorio }) {
    this.usuarioRepositorio = usuarioRepositorio;
  }

  async mejorar({ usuarioId, tipoMejora }) {
    const campo = CAMPOS_MEJORA[tipoMejora];
    if (!campo) {
      throw new ErrorAplicacion('Tipo de mejora inválido. Usá "hp", "ataque" u "oro".', 400);
    }

    const usuario = await this.usuarioRepositorio.buscarPorId(usuarioId);
    if (!usuario) {
      throw new ErrorAplicacion('Errante no encontrado.', 404);
    }

    const nivelActual = Number(usuario[campo]);
    const costoEsencia = 25 * (nivelActual + 1);

    if (Number(usuario.esencia_oscura) < costoEsencia) {
      throw new ErrorAplicacion(
        `Necesitás ${costoEsencia} de esencia oscura para mejorar ${tipoMejora}.`,
        400
      );
    }

    const aplicada = await this.usuarioRepositorio.aplicarMejora({
      usuarioId,
      tipoMejora,
      costoEsencia,
    });
    if (!aplicada) {
      throw new ErrorAplicacion('No se pudo completar la mejora por esencia insuficiente.', 400);
    }

    const usuarioActualizado = await this.usuarioRepositorio.buscarPorId(usuarioId);
    return {
      usuario: FormateadorRespuesta.formatearUsuario(usuarioActualizado),
    };
  }
}

module.exports = HubServicio;
