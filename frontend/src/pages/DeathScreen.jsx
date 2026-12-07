import { useState } from 'react';
import { Skull, Crown, Flame, CheckCircle2, ScrollText } from 'lucide-react';
import { apiAuth, apiHub } from '../api/cliente';
import { useGame } from '../context/GameContext';
import styles from './DeathScreen.module.css';

export default function DeathScreen() {
  const { estadoPartida, setEstadoPartida, actualizarUsuario } = useGame();
  const [epitafio, setEpitafio] = useState('');
  const [guardandoEpitafio, setGuardandoEpitafio] = useState(false);
  const [epitafioGuardado, setEpitafioGuardado] = useState(false);
  const [volviendo, setVolviendo] = useState(false);
  const [error, setError] = useState('');

  if (!estadoPartida) return null;

  const { partida, log_turno: logTurno = [], tumba_creada_id: tumbaCreadaId } = estadoPartida;
  const esVictoria = partida.estado === 'victoria';

  const manejarGuardarEpitafio = async (e) => {
    e.preventDefault();
    const texto = epitafio.trim();
    if (!texto || !tumbaCreadaId) return;

    setError('');
    setGuardandoEpitafio(true);
    try {
      await apiHub.guardarEpitafio(tumbaCreadaId, texto);
      setEpitafioGuardado(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardandoEpitafio(false);
    }
  };

  const manejarVolverHoguera = async () => {
    setError('');
    setVolviendo(true);
    try {
      const res = await apiAuth.me();
      actualizarUsuario(res.usuario);
      setEstadoPartida(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setVolviendo(false);
    }
  };

  return (
    <main className={styles.pantalla}>
      <section className={`${styles.panel} ${esVictoria ? styles.panelVictoria : styles.panelMuerte}`}>
        <header className={styles.cabecera}>
          <div className={styles.iconoPrincipal}>
            {esVictoria ? <Crown size={40} /> : <Skull size={40} />}
          </div>
          <span className={styles.pisoBadge}>Piso {partida.piso_actual} alcanzado</span>
          <h1 className={styles.titulo}>
            {esVictoria
              ? 'Has alcanzado el Fondo del Abismo'
              : 'Tu cuerpo se petrifica en el Abismo'}
          </h1>
        </header>

        <div className={styles.resumenLog}>
          <div className={styles.resumenTitulo}>
            <ScrollText size={15} />
            <span>Últimos Ecos</span>
          </div>
          <ul className={styles.listaLog}>
            {logTurno.map((linea, idx) => (
              <li key={`${idx}-${linea}`}>{linea}</li>
            ))}
          </ul>
        </div>

        {!esVictoria && tumbaCreadaId && (
          <form className={styles.formEpitafio} onSubmit={manejarGuardarEpitafio}>
            <label className={styles.etiqueta} htmlFor="epitafio">
              Graba tus últimas palabras en la lápida (máx. 140 caracteres)
            </label>
            <textarea
              id="epitafio"
              className={styles.textarea}
              maxLength={140}
              rows={3}
              value={epitafio}
              onChange={(e) => {
                setEpitafio(e.target.value);
                if (epitafioGuardado) setEpitafioGuardado(false);
              }}
              placeholder="Ej: No profanen la lápida del piso 4 sin pociones..."
              disabled={guardandoEpitafio}
            />
            <div className={styles.epitafioPie}>
              <span className={styles.contador}>{epitafio.length}/140</span>
              <button
                type="submit"
                className={styles.botonEpitafio}
                disabled={guardandoEpitafio || !epitafio.trim()}
              >
                {guardandoEpitafio ? 'Grabando...' : 'Grabar Epitafio'}
              </button>
            </div>

            {epitafioGuardado && (
              <p className={styles.confirmacion}>
                <CheckCircle2 size={15} />
                Tu epitafio quedó tallado en la piedra para el próximo errante.
              </p>
            )}
          </form>
        )}

        {error && (
          <div className={styles.alertaError} role="alert">
            <Skull size={15} />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          className={styles.botonHoguera}
          onClick={manejarVolverHoguera}
          disabled={volviendo}
        >
          <Flame size={18} />
          {volviendo ? 'Reavivando las brasas...' : 'Regresar a la Hoguera'}
        </button>
      </section>
    </main>
  );
}
