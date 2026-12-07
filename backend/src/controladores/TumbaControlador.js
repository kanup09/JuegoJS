/**
 * Controlador HTTP para edición de epitafios de tumbas.
 */
class TumbaControlador {
  constructor(tumbaServicio) {
    this.tumbaServicio = tumbaServicio;
  }

  actualizarEpitafio = async (req, res, next) => {
    try {
      const resultado = await this.tumbaServicio.actualizarEpitafio({
        tumbaId: Number(req.params.id),
        usuarioId: req.usuario.id,
        epitafio: req.body?.epitafio,
      });
      return res.status(200).json(resultado);
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = TumbaControlador;
