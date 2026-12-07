import {
  Swords,
  Ghost,
  Skull,
  Shield,
  Sword,
  Flame,
  Package,
  Droplets,
  Sparkles,
  Store,
  Coins,
  Crown,
} from 'lucide-react';
import styles from './RoomStage.module.css';

const ETIQUETA_TIPO_ITEM = {
  arma: 'Arma',
  armadura: 'Armadura',
  pocion: 'Poción',
  reliquia: 'Reliquia',
};

function EscenaCombate({ sala }) {
  const enemigo = sala.datos?.enemigo || {};
  const esEspectro = Boolean(sala.datos?.es_espectro || enemigo.es_espectro);
  const esJefe = Boolean(sala.datos?.es_jefe || enemigo.es_jefe);
  const hpActual = Number(enemigo.hp ?? enemigo.hp_actual ?? 0);
  const hpMax = Math.max(1, Number(enemigo.hp_max || 1));
  const porcentaje = Math.max(0, Math.min(100, Math.round((hpActual / hpMax) * 100)));

  return (
    <div className={styles.contenidoSala}>
      <div className={styles.cabeceraSala}>
        <div className={styles.etiquetas}>
          <span className={styles.badgeTipo}>
            {esEspectro ? <Ghost size={14} /> : esJefe ? <Crown size={14} /> : <Swords size={14} />}
            {esJefe ? 'Jefe del Abismo' : esEspectro ? 'Espectro Profanado' : 'Combate'}
          </span>
          {esEspectro && <span className={styles.badgeEspectro}>Sombra de Errante</span>}
        </div>
        <h2 className={styles.tituloSala}>{sala.titulo}</h2>
        <p className={styles.descripcionSala}>{sala.descripcion}</p>
      </div>

      <div className={styles.tarjetaEnemigo}>
        <div className={styles.enemigoTop}>
          <strong className={styles.enemigoNombre}>{enemigo.nombre}</strong>
          <span className={styles.enemigoHpTexto}>
            {hpActual} / {hpMax} HP
          </span>
        </div>

        <div className={styles.barraEnemigoFondo}>
          <div className={styles.barraEnemigoRelleno} style={{ width: `${porcentaje}%` }} />
        </div>

        <div className={styles.enemigoStats}>
          <span>
            <Sword size={14} /> Ataque: {enemigo.ataque ?? 0}
          </span>
          <span>
            <Shield size={14} /> Defensa: {enemigo.defensa ?? 0}
          </span>
        </div>
      </div>
    </div>
  );
}

function EscenaTumba({ sala }) {
  const datos = sala.datos || {};
  const botin = datos.botin_visible;

  return (
    <div className={styles.contenidoSala}>
      <div className={styles.cabeceraSala}>
        <span className={`${styles.badgeTipo} ${styles.badgeTumba}`}>
          <Skull size={14} /> Tumba de Errante
        </span>
        <h2 className={styles.tituloSala}>{sala.titulo}</h2>
        <p className={styles.descripcionSala}>{sala.descripcion}</p>
      </div>

      <div className={styles.lapida}>
        <div className={styles.lapidaCabecera}>
          <span className={styles.lapidaNombre}>{datos.jugador_caido}</span>
          <span className={styles.lapidaPoder}>Poder Espectral: {datos.poder_espectro}</span>
        </div>

        <blockquote className={styles.lapidaEpitafio}>“{datos.epitafio}”</blockquote>

        {botin ? (
          <div className={`${styles.botinTumba} ${styles[`rar_${botin.rareza}`] || ''}`}>
            <Sparkles size={15} />
            <span>
              Junto a la piedra brilla: <strong>{botin.nombre}</strong> (+{botin.valor_efecto})
            </span>
          </div>
        ) : (
          <p className={styles.sinBotin}>No dejó pertenencias visibles sobre la losa.</p>
        )}
      </div>
    </div>
  );
}

function EscenaEvento({ sala }) {
  const eventoId = String(sala.datos?.evento_id || sala.datos?.codigo || '').toLowerCase();

  let Icono = Sparkles;
  let claseIcono = styles.eventoDefault;
  if (eventoId.includes('altar')) {
    Icono = Flame;
    claseIcono = styles.eventoAltar;
  } else if (eventoId.includes('cofre')) {
    Icono = Package;
    claseIcono = styles.eventoCofre;
  } else if (eventoId.includes('fuente')) {
    Icono = Droplets;
    claseIcono = styles.eventoFuente;
  }

  return (
    <div className={styles.contenidoSala}>
      <div className={styles.eventoCentro}>
        <div className={`${styles.eventoEmblema} ${claseIcono}`}>
          <Icono size={34} />
        </div>
        <span className={styles.badgeTipo}>Evento del Abismo</span>
        <h2 className={styles.tituloSala}>{sala.titulo}</h2>
        <p className={styles.descripcionSala}>{sala.descripcion}</p>
      </div>
    </div>
  );
}

function EscenaMercader({ sala }) {
  const items = sala.datos?.items || [];

  return (
    <div className={styles.contenidoSala}>
      <div className={styles.cabeceraSala}>
        <span className={`${styles.badgeTipo} ${styles.badgeMercader}`}>
          <Store size={14} /> Mercader Errante
        </span>
        <h2 className={styles.tituloSala}>{sala.titulo}</h2>
        <p className={styles.descripcionSala}>{sala.descripcion}</p>
      </div>

      <div className={styles.listaMercader}>
        {items.map((item) => {
          const vendido = Boolean(item.vendido ?? item.comprado);
          return (
            <div
              key={item.item_id}
              className={`${styles.ofertaItem} ${styles[`rar_${item.rareza}`] || ''} ${
                vendido ? styles.ofertaVendida : ''
              }`}
            >
              <div>
                <strong className={styles.ofertaNombre}>{item.nombre}</strong>
                <span className={styles.ofertaDetalle}>
                  {ETIQUETA_TIPO_ITEM[item.tipo] || item.tipo} · Efecto +{item.valor_efecto} ·{' '}
                  {item.rareza}
                </span>
              </div>

              <div className={styles.ofertaPrecio}>
                {vendido ? (
                  <span className={styles.etiquetaVendido}>Vendido</span>
                ) : (
                  <span className={styles.precioOro}>
                    <Coins size={14} /> {item.precio} Oro
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function RoomStage({ sala }) {
  if (!sala) return null;

  const tipo = sala.tipo || 'combate';

  return (
    <section className={`${styles.escenario} ${styles[`tipo_${tipo}`] || ''}`}>
      {tipo === 'combate' && <EscenaCombate sala={sala} />}
      {tipo === 'tumba' && <EscenaTumba sala={sala} />}
      {tipo === 'evento' && <EscenaEvento sala={sala} />}
      {tipo === 'mercader' && <EscenaMercader sala={sala} />}
    </section>
  );
}
