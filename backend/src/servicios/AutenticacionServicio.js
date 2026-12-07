const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const ErrorAplicacion = require('../utilidades/ErrorAplicacion');
const FormateadorRespuesta = require('../utilidades/FormateadorRespuesta');

/**
 * Servicio de autenticación de errantes (registro y login con JWT).
 */
class AutenticacionServicio {
  constructor({ usuarioRepositorio, configJwt }) {
    this.usuarioRepositorio = usuarioRepositorio;
    this.configJwt = configJwt;
  }

  async registrar({ username, password }) {
    const nombreLimpio = typeof username === 'string' ? username.trim() : '';
    if (nombreLimpio.length < 3 || nombreLimpio.length > 50) {
      throw new ErrorAplicacion('El nombre de errante debe tener entre 3 y 50 caracteres.', 400);
    }
    if (typeof password !== 'string' || password.length < 6 || password.length > 72) {
      throw new ErrorAplicacion('La contraseña debe tener entre 6 y 72 caracteres.', 400);
    }

    const existente = await this.usuarioRepositorio.buscarPorUsername(nombreLimpio);
    if (existente) {
      throw new ErrorAplicacion('Ese nombre ya fue grabado en el abismo. Elegí otro.', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    let usuario;
    try {
      usuario = await this.usuarioRepositorio.crear({
        username: nombreLimpio,
        passwordHash,
      });
    } catch (error) {
      if (error && error.code === 'ER_DUP_ENTRY') {
        throw new ErrorAplicacion('Ese nombre ya fue grabado en el abismo. Elegí otro.', 409);
      }
      throw error;
    }

    return {
      token: this.#firmarToken(usuario),
      usuario: FormateadorRespuesta.formatearUsuario(usuario),
    };
  }

  async iniciarSesion({ username, password }) {
    const nombreLimpio = typeof username === 'string' ? username.trim() : '';
    if (!nombreLimpio || typeof password !== 'string' || !password) {
      throw new ErrorAplicacion('Ingresá usuario y contraseña.', 400);
    }

    const usuario = await this.usuarioRepositorio.buscarPorUsername(nombreLimpio);
    if (!usuario) {
      throw new ErrorAplicacion('Credenciales inválidas.', 401);
    }

    const coincide = await bcrypt.compare(password, usuario.password_hash);
    if (!coincide) {
      throw new ErrorAplicacion('Credenciales inválidas.', 401);
    }

    return {
      token: this.#firmarToken(usuario),
      usuario: FormateadorRespuesta.formatearUsuario(usuario),
    };
  }

  async obtenerPerfil(usuarioId) {
    const usuario = await this.usuarioRepositorio.buscarPorId(usuarioId);
    if (!usuario) {
      throw new ErrorAplicacion('Errante no encontrado.', 404);
    }
    return {
      usuario: FormateadorRespuesta.formatearUsuario(usuario),
    };
  }

  #firmarToken(usuario) {
    return jwt.sign(
      { sub: usuario.id, username: usuario.username },
      this.configJwt.secreto,
      { expiresIn: this.configJwt.expiracion }
    );
  }
}

module.exports = AutenticacionServicio;
