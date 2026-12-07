/**
 * Error controlado de aplicación con código de estado HTTP.
 */
class ErrorAplicacion extends Error {
  constructor(mensaje, codigoEstado = 400, detalles = null) {
    super(mensaje);
    this.name = 'ErrorAplicacion';
    this.codigoEstado = codigoEstado;
    this.detalles = detalles;
  }
}

module.exports = ErrorAplicacion;
