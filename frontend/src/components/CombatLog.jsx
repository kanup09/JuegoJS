import { useEffect, useRef } from 'react';
import { ScrollText } from 'lucide-react';
import styles from './CombatLog.module.css';

export default function CombatLog({ historial = [] }) {
  const finRef = useRef(null);

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [historial]);

  return (
    <section className={styles.consola} aria-label="Bitácora del descenso">
      <header className={styles.cabecera}>
        <ScrollText size={15} />
        <h3>Bitácora de Ecos</h3>
      </header>

      <div className={styles.cuerpo}>
        {historial.length === 0 ? (
          <p className={styles.vacio}>El silencio del abismo aguarda tu primer paso...</p>
        ) : (
          <ul className={styles.lista}>
            {historial.map((linea, idx) => (
              <li
                key={`${idx}-${linea}`}
                className={`${styles.entrada} ${
                  idx === historial.length - 1 ? styles.entradaReciente : ''
                }`}
              >
                <span className={styles.prefijo}>›</span>
                <span>{linea}</span>
              </li>
            ))}
          </ul>
        )}
        <div ref={finRef} />
      </div>
    </section>
  );
}
