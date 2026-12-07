const jwt = require('jsonwebtoken');
const ErrorAplicacion = require('../utilidades/ErrorAplicacion');

/**
 * Middleware que valida el token JWT Bearer y adjunta `req.usuario`.
 */
function crearAutenticacionMiddleware(secretoJwt) {
  return function autenticacionMiddleware(req, _res, next) {
    const cabecera = req.headers.authorization;
    if (!cabecera || !cabecera.startsWith('Bearer ')) {
      return next(new ErrorAplicacion('Debés iniciar sesión para descender al abismo.', 401));
    }

    const token = cabecera.slice(7).trim();
    try {
      const payload = jwt.verify(token, secretoJwt);
      req.usuario = {
        id: Number(payload.sub),
        username: payload.username,
      };
      return next();
    } catch (_error) {
      return next(new ErrorAplicacion('Tu sello de acceso expiró o es inválido.', 401));
    }
  };
}

module.exports = crearAutenticacionMiddleware;
