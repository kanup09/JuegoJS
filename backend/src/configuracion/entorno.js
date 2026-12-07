require('dotenv').config();

if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  throw new Error('Falta JWT_SECRET: es obligatorio en producción.');
}

const entorno = {
  puerto: Number(process.env.PORT) || 3000,
  entornoNode: process.env.NODE_ENV || 'development',
  bd: {
    host: process.env.DB_HOST || 'localhost',
    puerto: Number(process.env.DB_PORT) || 3306,
    usuario: process.env.DB_USER || 'root',
    contrasena: process.env.DB_PASSWORD || '',
    nombre: process.env.DB_NAME || 'abismo_de_los_ecos',
  },
  jwt: {
    secreto: process.env.JWT_SECRET || 'secreto_desarrollo_abismo_ecos',
    expiracion: process.env.JWT_EXPIRES_IN || '7d',
  },
  corsOrigen: process.env.CORS_ORIGIN || 'http://localhost:5173',
};

module.exports = entorno;
