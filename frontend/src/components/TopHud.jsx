import { Compass, Heart, Sword, Shield, Coins, Backpack } from 'lucide-react';
import styles from './TopHud.module.css';

export default function TopHud({ partida, cantidadInventario, onToggleMochila }) {
  const hpActual = Number(partida.hp_actual || 0);
  const hpMax = Math.max(1, Number(partida.hp_max || 1));
  const porcentajeHp = Math.max(0, Math.min(100, Math.round((hpActual / hpMax) * 100)));

  return (
    <header className={styles.hud}>
      <div className={styles.bloquePiso}>
        <Compass size={18} className={styles.iconoPiso} />
        <span className={styles.pisoTexto}>Piso {partida.piso_actual}</span>
      </div>

      <div className={styles.bloqueVida}>
        <div className={styles.vidaEtiqueta}>
          <Heart size={14} className={styles.iconoCorazon} />
          <span>
            {hpActual} / {hpMax}
          </span>
        </div>
        <div className={styles.barraFondo} aria-label="Puntos de vida">
          <div className={styles.barraRelleno} style={{ width: `${porcentajeHp}%` }} />
        </div>
      </div>

      <div className={styles.stats}>
        <div className={styles.statItem} title="Ataque total">
          <Sword size={15} className={styles.iconoAtaque} />
          <span>Ataque ({partida.ataque_total})</span>
        </div>

        <div className={styles.statItem} title="Defensa total">
          <Shield size={15} className={styles.iconoDefensa} />
          <span>Defensa ({partida.defensa_total})</span>
        </div>

        <div className={styles.statItem} title="Oro acumulado">
          <Coins size={15} className={styles.iconoOro} />
          <span>Oro ({partida.oro})</span>
        </div>
      </div>

      <button
        type="button"
        className={styles.botonMochila}
        onClick={onToggleMochila}
        aria-label="Abrir o cerrar mochila"
      >
        <Backpack size={16} />
        <span>Mochila ({cantidadInventario})</span>
      </button>
    </header>
  );
}
