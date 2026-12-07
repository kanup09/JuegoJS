import { Backpack, Check, X, FlaskConical, Shield, Sword, Sparkles } from 'lucide-react';
import styles from './InventoryDrawer.module.css';

function IconoTipo({ tipo }) {
  if (tipo === 'arma') return <Sword size={15} />;
  if (tipo === 'armadura') return <Shield size={15} />;
  if (tipo === 'pocion') return <FlaskConical size={15} />;
  return <Sparkles size={15} />;
}

export default function InventoryDrawer({
  inventario = [],
  tipoSala,
  abierto,
  cargando,
  onCerrar,
  onAccion,
}) {
  const enCombate = tipoSala === 'combate';

  return (
    <>
      {abierto && <div className={styles.backdrop} onClick={onCerrar} aria-hidden="true" />}

      <aside
        className={`${styles.panel} ${abierto ? styles.panelAbierto : ''}`}
        aria-label="Inventario del errante"
      >
        <header className={styles.cabecera}>
          <div className={styles.tituloGrupo}>
            <Backpack size={17} />
            <h2>Mochila ({inventario.length})</h2>
          </div>

          <button
            type="button"
            className={styles.botonCerrar}
            onClick={onCerrar}
            aria-label="Cerrar mochila"
          >
            <X size={18} />
          </button>
        </header>

        <div className={styles.lista}>
          {inventario.length === 0 ? (
            <p className={styles.vacio}>Tu mochila está vacía.</p>
          ) : (
            inventario.map((item) => {
              const esPocion = item.tipo === 'pocion';
              return (
                <article
                  key={item.id}
                  className={`${styles.tarjeta} ${styles[`rar_${item.rareza}`] || styles.rar_comun}`}
                >
                  <div className={styles.itemTop}>
                    <div className={styles.itemNombreFila}>
                      <span className={styles.iconoTipo}>
                        <IconoTipo tipo={item.tipo} />
                      </span>
                      <strong className={styles.itemNombre}>{item.nombre}</strong>
                    </div>

                    <span className={styles.cantidad}>x{item.cantidad}</span>
                  </div>

                  <div className={styles.itemMeta}>
                    <span className={styles.rarezaTag}>{item.rareza}</span>
                    <span className={styles.efectoTag}>
                      {esPocion ? `+${item.valor_efecto} HP` : `+${item.valor_efecto} Poder`}
                    </span>
                    {item.equipado && (
                      <span className={styles.equipadoBadge}>
                        <Check size={12} /> Equipado
                      </span>
                    )}
                  </div>

                  <div className={styles.itemAcciones}>
                    {esPocion ? (
                      <button
                        type="button"
                        className={styles.botonBeber}
                        disabled={cargando || !enCombate}
                        title={
                          enCombate
                            ? 'Beber poción en este turno'
                            : 'Las pociones solo se beben en combate'
                        }
                        onClick={() =>
                          onAccion({ accion: 'usar_item', inventario_id: item.id })
                        }
                      >
                        Beber
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={styles.botonEquipar}
                        disabled={cargando || item.equipado}
                        onClick={() =>
                          onAccion({ accion: 'equipar_item', inventario_id: item.id })
                        }
                      >
                        {item.equipado ? 'Equipado' : 'Equipar'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
}
