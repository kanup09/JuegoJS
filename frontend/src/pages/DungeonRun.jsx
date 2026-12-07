import { useState } from 'react';
import { Skull } from 'lucide-react';
import { apiPartida } from '../api/cliente';
import { useGame } from '../context/GameContext';
import TopHud from '../components/TopHud';
import RoomStage from '../components/RoomStage';
import ActionDeck from '../components/ActionDeck';
import InventoryDrawer from '../components/InventoryDrawer';
import CombatLog from '../components/CombatLog';
import DeathScreen from './DeathScreen';
import styles from './DungeonRun.module.css';

export default function DungeonRun() {
  const { estadoPartida, setEstadoPartida } = useGame();
  const [historialLog, setHistorialLog] = useState(
    () => estadoPartida?.log_turno || []
  );
  const [cargandoAccion, setCargandoAccion] = useState(false);
  const [errorAccion, setErrorAccion] = useState('');
  const [mochilaAbierta, setMochilaAbierta] = useState(false);

  if (!estadoPartida) return null;

  const { partida, inventario = [], sala } = estadoPartida;

  if (partida.estado === 'muerta' || partida.estado === 'victoria') {
    return <DeathScreen />;
  }

  const manejarAccion = async (payload) => {
    setErrorAccion('');
    setCargandoAccion(true);
    try {
      const nuevoEstado = await apiPartida.accion(payload);
      setEstadoPartida(nuevoEstado);
      if (Array.isArray(nuevoEstado.log_turno) && nuevoEstado.log_turno.length > 0) {
        setHistorialLog((prev) => [...prev, ...nuevoEstado.log_turno]);
      }
    } catch (err) {
      setErrorAccion(err.message);
    } finally {
      setCargandoAccion(false);
    }
  };

  return (
    <div className={styles.pagina}>
      <TopHud
        partida={partida}
        cantidadInventario={inventario.length}
        onToggleMochila={() => setMochilaAbierta((prev) => !prev)}
      />

      <main className={styles.layout}>
        <div className={styles.columnaPrincipal}>
          {errorAccion && (
            <div className={styles.alertaError} role="alert">
              <Skull size={16} />
              <span>{errorAccion}</span>
            </div>
          )}

          <RoomStage sala={sala} />

          <ActionDeck
            acciones={sala?.acciones_disponibles || []}
            cargando={cargandoAccion}
            onAccion={manejarAccion}
          />

          <CombatLog historial={historialLog} />
        </div>

        <InventoryDrawer
          inventario={inventario}
          tipoSala={sala?.tipo}
          abierto={mochilaAbierta}
          cargando={cargandoAccion}
          onCerrar={() => setMochilaAbierta(false)}
          onAccion={manejarAccion}
        />
      </main>
    </div>
  );
}
