/**
 * Controlador HTTP para registro y login.
 */
class AutenticacionControlador {
  constructor(autenticacionServicio) {
    this.autenticacionServicio = autenticacionServicio;
  }

  registrar = async (req, res, next) => {
    try {
      const resultado = await this.autenticacionServicio.registrar(req.body || {});
      return res.status(201).json(resultado);
    } catch (error) {
      return next(error);
    }
  };

  iniciarSesion = async (req, res, next) => {
    try {
      const resultado = await this.autenticacionServicio.iniciarSesion(req.body || {});
      return res.status(200).json(resultado);
    } catch (error) {
      return next(error);
    }
  };

  me = async (req, res, next) => {
    try {
      const resultado = await this.autenticacionServicio.obtenerPerfil(req.usuario.id);
      return res.status(200).json(resultado);
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = AutenticacionControlador;
