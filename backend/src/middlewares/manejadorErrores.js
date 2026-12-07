const ErrorAplicacion = require('../utilidades/ErrorAplicacion');

/**
 * Middleware global para convertir excepciones en respuestas JSON limpias.
 */
function manejadorErrores(err, _req, res, _next) {
  if (err instanceof ErrorAplicacion) {
    const cuerpo = { error: err.message };
    if (err.detalles) {
      cuerpo.detalles = err.detalles;
    }
    return res.status(err.codigoEstado).json(cuerpo);
  }

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo JSON enviado no es válido.' });
  }

  console.error('[Error no controlado]', err);
  return res.status(500).json({ error: 'Un eco imprevisto quebró la piedra del servidor.' });
}

module.exports = manejadorErrores;
