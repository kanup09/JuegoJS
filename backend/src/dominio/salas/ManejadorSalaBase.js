/**
 * Clase base abstracta para los manejadores de sala (Patrón Strategy).
 */
class ManejadorSalaBase {
  presentar(_datosSala, _partida) {
    throw new Error('Método presentar() no implementado.');
  }

  resolver(_accion, _payload, _contexto) {
    throw new Error('Método resolver() no implementado.');
  }
}

module.exports = ManejadorSalaBase;
