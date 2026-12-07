const mysql = require('mysql2/promise');

/**
 * Encapsula el pool de conexiones a MySQL y provee ejecución segura de consultas y transacciones.
 */
class BaseDeDatos {
  constructor(configBd) {
    this.configBd = configBd;
    this.pool = mysql.createPool({
      host: configBd.host,
      port: configBd.puerto,
      user: configBd.usuario,
      password: configBd.contrasena,
      database: configBd.nombre,
      allowPublicKeyRetrieval: true,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }

  /**
   * Ejecuta una consulta parametrizada usando el pool o una conexión transaccional.
   */
  async consultar(sql, parametros = [], conexion = null) {
    const ejecutor = conexion || this.pool;
    const [filas] = await ejecutor.execute(sql, parametros);
    return filas;
  }

  /**
   * Ejecuta una función dentro de una transacción SQL atómica (BEGIN / COMMIT / ROLLBACK).
   */
  async ejecutarEnTransaccion(trabajo) {
    const conexion = await this.pool.getConnection();
    try {
      await conexion.beginTransaction();
      const resultado = await trabajo(conexion);
      await conexion.commit();
      return resultado;
    } catch (error) {
      await conexion.rollback();
      throw error;
    } finally {
      conexion.release();
    }
  }

  async cerrar() {
    await this.pool.end();
  }
}

module.exports = BaseDeDatos;
