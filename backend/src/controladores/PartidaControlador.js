/**
 * Controlador HTTP para el flujo de partidas y acciones por turnos.
 */
class PartidaControlador {
  constructor(partidaServicio) {
    this.partidaServicio = partidaServicio;
  }

  nueva = async (req, res, next) => {
    try {
      const resultado = await this.partidaServicio.iniciarOContinuar(req.usuario.id);
      return res.status(200).json(resultado);
    } catch (error) {
      return next(error);
    }
  };

  actual = async (req, res, next) => {
    try {
      const resultado = await this.partidaServicio.obtenerActual(req.usuario.id);
      return res.status(200).json(resultado);
    } catch (error) {
      return next(error);
    }
  };

  accion = async (req, res, next) => {
    try {
      const { accion, ...restoPayload } = req.body || {};
      const resultado = await this.partidaServicio.ejecutarAccion({
        usuarioId: req.usuario.id,
        accion,
        payload: restoPayload,
      });
      return res.status(200).json(resultado);
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = PartidaControlador;
