import { GameProvider, useGame } from './context/GameContext';
import AuthScreen from './pages/AuthScreen';
import HubCampamento from './pages/HubCampamento';
import DungeonRun from './pages/DungeonRun';

function RouterJuego() {
  const { usuario, estadoPartida, inicializando } = useGame();

  if (inicializando) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--texto-ceniza)' }}>
        Avivando las brasas...
      </div>
    );
  }

  if (!usuario) return <AuthScreen />;

  if (estadoPartida) {
    return <DungeonRun key={estadoPartida.partida.id} />;
  }

  return <HubCampamento />;
}

export default function App() {
  return (
    <GameProvider>
      <RouterJuego />
    </GameProvider>
  );
}
