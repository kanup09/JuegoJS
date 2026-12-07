/**
 * Middleware CORS que habilita peticiones desde el frontend (por ejemplo Vite en localhost:5173).
 */
function crearCorsMiddleware(origenPermitido) {
  const origenes = String(origenPermitido || '*')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  return function corsMiddleware(req, res, next) {
    const origenPeticion = req.headers.origin;

    if (origenes.includes('*')) {
      res.setHeader('Access-Control-Allow-Origin', '*');
    } else if (origenPeticion && origenes.includes(origenPeticion)) {
      res.setHeader('Access-Control-Allow-Origin', origenPeticion);
      res.setHeader('Vary', 'Origin');
    }

    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }

    return next();
  };
}

module.exports = crearCorsMiddleware;
