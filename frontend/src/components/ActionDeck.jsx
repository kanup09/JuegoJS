import { Swords, AlertTriangle, ShieldCheck, Flame } from 'lucide-react';
import styles from './ActionDeck.module.css';

const ETIQUETAS_RIESGO = {
  ninguno: 'Sin riesgo',
  bajo: 'Riesgo bajo',
  medio: 'Riesgo medio',
  alto: 'Riesgo alto',
};

function IconoRiesgo({ riesgo }) {
  if (riesgo === 'alto') return <Flame size={14} />;
  if (riesgo === 'medio') return <AlertTriangle size={14} />;
  if (riesgo === 'bajo') return <Swords size={14} />;
  return <ShieldCheck size={14} />;
}

export default function ActionDeck({ acciones = [], cargando, onAccion }) {
  if (!acciones.length) return null;

  return (
    <section className={styles.cubierta} aria-label="Acciones disponibles">
      {acciones.map((acc, index) => {
        const riesgo = acc.riesgo || 'ninguno';
        const clave = `${acc.id}-${acc.parametros?.item_id ?? index}`;

        return (
          <button
            key={clave}
            type="button"
            className={`${styles.botonAccion} ${styles[`riesgo_${riesgo}`] || styles.riesgo_ninguno}`}
            disabled={cargando}
            onClick={() => onAccion({ accion: acc.id, ...(acc.parametros || {}) })}
          >
            <span className={styles.etiquetaPrincipal}>{acc.etiqueta}</span>
            <span className={styles.badgeRiesgo}>
              <IconoRiesgo riesgo={riesgo} />
              {ETIQUETAS_RIESGO[riesgo] || riesgo}
            </span>
          </button>
        );
      })}
    </section>
  );
}
