/**
 * Controlador HTTP para las mejoras permanentes del santuario (Hub).
 */
class HubControlador {
  constructor(hubServicio) {
    this.hubServicio = hubServicio;
  }

  mejorar = async (req, res, next) => {
    try {
      const resultado = await this.hubServicio.mejorar({
        usuarioId: req.usuario.id,
        tipoMejora: req.body?.tipo_mejora,
      });
      return res.status(200).json(resultado);
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = HubControlador;
