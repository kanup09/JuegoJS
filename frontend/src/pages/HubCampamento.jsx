import { useEffect, useState } from 'react';
import {
  Flame,
  Sparkles,
  Trophy,
  LogOut,
  Heart,
  Sword,
  Coins,
  Skull,
  ArrowDownCircle,
  Crown,
  Lock,
  Unlock,
} from 'lucide-react';
import { apiHub, apiPartida } from '../api/cliente';
import { useGame } from '../context/GameContext';
import styles from './HubCampamento.module.css';

const MEJORAS = [
  {
    tipo: 'hp',
    campoNivel: 'mejora_hp',
    titulo: 'Vigor de Ceniza',
    beneficio: '+15 HP inicial por nivel',
    Icono: Heart,
    acento: 'sangre',
  },
  {
    tipo: 'ataque',
    campoNivel: 'mejora_ataque',
    titulo: 'Filo del Errante',
    beneficio: '+2 Ataque inicial por nivel',
    Icono: Sword,
    acento: 'esencia',
  },
  {
    tipo: 'oro',
    campoNivel: 'mejora_oro',
    titulo: 'Instinto de Saqueo',
    beneficio: '+10% Oro y +10 Oro inicial por nivel',
    Icono: Coins,
    acento: 'oro',
  },
];

export default function HubCampamento() {
  const { usuario, actualizarUsuario, setEstadoPartida, cerrarSesion } = useGame();
  const [ranking, setRanking] = useState({ top_pisos: [], ultimas_tumbas: [] });
  const [cargandoRanking, setCargandoRanking] = useState(true);
  const [mejorandoTipo, setMejorandoTipo] = useState('');
  const [descendiendo, setDescendiendo] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    apiHub
      .ranking()
      .then((datos) => {
        if (activo) {
          setRanking({
            top_pisos: datos.top_pisos || [],
            ultimas_tumbas: datos.ultimas_tumbas || [],
          });
        }
      })
      .catch(() => {
        // Silencioso si el tablón falla; el resto del campamento sigue usable
      })
      .finally(() => {
        if (activo) setCargandoRanking(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const manejarDescenso = async () => {
    setError('');
    setDescendiendo(true);
    try {
      const nuevaPartida = await apiPartida.nueva();
      setEstadoPartida(nuevaPartida);
    } catch (err) {
      setError(err.message);
    } finally {
      setDescendiendo(false);
    }
  };

  const manejarMejora = async (tipo) => {
    setError('');
    setMejorandoTipo(tipo);
    try {
      const res = await apiHub.mejorar(tipo);
      actualizarUsuario(res.usuario);
    } catch (err) {
      setError(err.message);
    } finally {
      setMejorandoTipo('');
    }
  };

  return (
    <main className={styles.contenedor}>
      <header className={styles.cabecera}>
        <div className={styles.identidad}>
          <div className={styles.llamaInsignia}>
            <Flame size={28} />
          </div>
          <div>
            <span className={styles.etiquetaSantuario}>Santuario de la Hoguera</span>
            <h1 className={styles.titulo}>Errante {usuario.username}</h1>
          </div>
        </div>

        <div className={styles.indicadores}>
          <div className={`${styles.statChip} ${styles.chipEsencia}`}>
            <Sparkles size={16} />
            <div>
              <span className={styles.statEtiqueta}>Esencia Oscura</span>
              <strong className={styles.statValor}>{usuario.esencia_oscura}</strong>
            </div>
          </div>

          <div className={`${styles.statChip} ${styles.chipPiso}`}>
            <Trophy size={16} />
            <div>
              <span className={styles.statEtiqueta}>Piso Máximo</span>
              <strong className={styles.statValor}>Piso {usuario.piso_maximo}</strong>
            </div>
          </div>
        </div>

        <div className={styles.accionesCabecera}>
          <button
            type="button"
            className={styles.botonDescender}
            onClick={manejarDescenso}
            disabled={descendiendo}
          >
            <ArrowDownCircle size={18} />
            {descendiendo ? 'Abriendo el umbral...' : 'Descender al Abismo'}
          </button>

          <button
            type="button"
            className={styles.botonSalir}
            onClick={cerrarSesion}
            title="Cerrar sesión"
          >
            <LogOut size={16} />
            <span>Salir</span>
          </button>
        </div>
      </header>

      {error && (
        <div className={styles.alertaError} role="alert">
          <Skull size={16} />
          <span>{error}</span>
        </div>
      )}

      <section className={styles.seccion}>
        <div className={styles.seccionTituloFila}>
          <Flame size={18} className={styles.iconoOro} />
          <h2>Altar de Mejoras — La Hoguera</h2>
        </div>

        <div className={styles.gridMejoras}>
          {MEJORAS.map(({ tipo, campoNivel, titulo, beneficio, Icono, acento }) => {
            const nivel = Number(usuario[campoNivel] || 0);
            const costo =
              usuario.costos_mejora?.[tipo] ?? 25 * (nivel + 1);
            const alcanza = Number(usuario.esencia_oscura) >= costo;
            const procesando = mejorandoTipo === tipo;

            return (
              <article key={tipo} className={`${styles.tarjetaMejora} ${styles[`acento_${acento}`]}`}>
                <div className={styles.mejoraCabecera}>
                  <div className={styles.mejoraIcono}>
                    <Icono size={20} />
                  </div>
                  <span className={styles.nivelBadge}>Nvl {nivel}</span>
                </div>

                <h3 className={styles.mejoraTitulo}>{titulo}</h3>
                <p className={styles.mejoraDescripcion}>{beneficio}</p>

                <button
                  type="button"
                  className={styles.botonMejorar}
                  disabled={!alcanza || Boolean(mejorandoTipo)}
                  onClick={() => manejarMejora(tipo)}
                >
                  <Sparkles size={14} />
                  {procesando ? 'Imbuyendo...' : `Mejorar (${costo} Esencia)`}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className={styles.tablonGrid}>
        <article className={styles.panelTablon}>
          <div className={styles.seccionTituloFila}>
            <Crown size={18} className={styles.iconoOro} />
            <h2>Errantes Más Profundos</h2>
          </div>

          {cargandoRanking ? (
            <p className={styles.estadoVacio}>Descifrando crónicas en la ceniza...</p>
          ) : ranking.top_pisos.length === 0 ? (
            <p className={styles.estadoVacio}>Nadie ha dejado huella todavía.</p>
          ) : (
            <ol className={styles.listaRanking}>
              {ranking.top_pisos.map((errante, idx) => (
                <li
                  key={errante.id}
                  className={`${styles.filaRanking} ${
                    errante.id === usuario.id ? styles.filaPropia : ''
                  }`}
                >
                  <span className={styles.posicion}>#{idx + 1}</span>
                  <span className={styles.nombreErrante}>{errante.username}</span>
                  <span className={styles.pisoAlcanzado}>Piso {errante.piso_maximo}</span>
                </li>
              ))}
            </ol>
          )}
        </article>

        <article className={styles.panelTablon}>
          <div className={styles.seccionTituloFila}>
            <Skull size={18} className={styles.iconoSangre} />
            <h2>Muro de los Caídos</h2>
          </div>

          {cargandoRanking ? (
            <p className={styles.estadoVacio}>Escuchando ecos de lápidas recientes...</p>
          ) : ranking.ultimas_tumbas.length === 0 ? (
            <p className={styles.estadoVacio}>El muro aún no guarda nombres caídos.</p>
          ) : (
            <ul className={styles.listaTumbas}>
              {ranking.ultimas_tumbas.map((tumba) => (
                <li key={tumba.id} className={styles.tarjetaTumba}>
                  <div className={styles.tumbaCabecera}>
                    <div>
                      <strong className={styles.nombreCaido}>{tumba.jugador_caido}</strong>
                      <span className={styles.tumbaPiso}>Piso {tumba.piso}</span>
                    </div>

                    <div className={styles.tumbaMeta}>
                      <span className={styles.poderEspectro}>Poder {tumba.poder_espectro}</span>
                      <span
                        className={`${styles.estadoTumba} ${
                          tumba.saqueada ? styles.tumbaSaqueada : styles.tumbaIntacta
                        }`}
                      >
                        {tumba.saqueada ? <Lock size={12} /> : <Unlock size={12} />}
                        {tumba.saqueada ? 'Saqueada' : 'Intacta'}
                      </span>
                    </div>
                  </div>

                  <p className={styles.epitafio}>“{tumba.epitafio}”</p>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </main>
  );
}
