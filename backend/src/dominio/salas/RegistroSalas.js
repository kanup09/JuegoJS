const ErrorAplicacion = require('../../utilidades/ErrorAplicacion');

/**
 * Despachador de estrategias según `tipo_sala`.
 */
class RegistroSalas {
  constructor(manejadoresPorTipo) {
    this.manejadores = manejadoresPorTipo;
  }

  obtener(tipoSala) {
    const manejador = this.manejadores[tipoSala];
    if (!manejador) {
      throw new ErrorAplicacion(`Tipo de sala desconocido: ${tipoSala}`, 500);
    }
    return manejador;
  }
}

module.exports = RegistroSalas;
