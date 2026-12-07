import { useState } from 'react';
import { Flame, User, KeyRound, Skull } from 'lucide-react';
import { apiAuth } from '../api/cliente';
import { useGame } from '../context/GameContext';
import styles from './AuthScreen.module.css';

export default function AuthScreen() {
  const { iniciarSesion } = useGame();
  const [modo, setModo] = useState('login'); // 'login' | 'registro'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const cambiarModo = (nuevoModo) => {
    setModo(nuevoModo);
    setError('');
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const fn = modo === 'login' ? apiAuth.login : apiAuth.registro;
      const data = await fn(username.trim(), password);
      await iniciarSesion(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className={styles.pantalla}>
      <section className={styles.panel}>
        <header className={styles.cabecera}>
          <Flame size={34} className={styles.iconoLlama} />
          <h1 className={styles.titulo}>El Abismo de los Ecos</h1>
          <p className={styles.subtitulo}>
            Donde los caídos dejan su acero y sus últimas palabras.
          </p>
        </header>

        <div className={styles.pestanas}>
          <button
            type="button"
            className={`${styles.pestana} ${modo === 'login' ? styles.pestanaActiva : ''}`}
            onClick={() => cambiarModo('login')}
          >
            Volver a la Hoguera
          </button>
          <button
            type="button"
            className={`${styles.pestana} ${modo === 'registro' ? styles.pestanaActiva : ''}`}
            onClick={() => cambiarModo('registro')}
          >
            Nuevo Errante
          </button>
        </div>

        <form className={styles.formulario} onSubmit={manejarSubmit}>
          <div className={styles.campo}>
            <label className={styles.etiqueta} htmlFor="username">
              <User size={14} /> Nombre del Errante
            </label>
            <input
              id="username"
              className={styles.input}
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Ej: Kaelen_09"
              autoComplete="username"
              required
            />
            {modo === 'registro' && (
              <span className={styles.ayuda}>3 a 20 caracteres (letras, números o _)</span>
            )}
          </div>

          <div className={styles.campo}>
            <label className={styles.etiqueta} htmlFor="password">
              <KeyRound size={14} /> Contraseña
            </label>
            <input
              id="password"
              className={styles.input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              autoComplete={modo === 'login' ? 'current-password' : 'new-password'}
              required
            />
            {modo === 'registro' && (
              <span className={styles.ayuda}>Mínimo 6 caracteres</span>
            )}
          </div>

          {error && (
            <div className={styles.alertaError} role="alert">
              <Skull size={16} />
              <span>{error}</span>
            </div>
          )}

          <button className={styles.botonEnviar} type="submit" disabled={cargando}>
            {cargando
              ? 'Invocando...'
              : modo === 'login'
              ? 'Cruzar el Umbral'
              : 'Grabar Nombre en la Piedra'}
          </button>
        </form>
      </section>
    </main>
  );
}