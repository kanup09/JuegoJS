import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiAuth, apiPartida } from '../api/cliente';

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const guardado = localStorage.getItem('abismo_usuario');
    return guardado ? JSON.parse(guardado) : null;
  });
  const [estadoPartida, setEstadoPartida] = useState(null);
  const [inicializando, setInicializando] = useState(true);

  const guardarUsuario = useCallback((user) => {
    setUsuario(user);
    if (user) {
      localStorage.setItem('abismo_usuario', JSON.stringify(user));
    } else {
      localStorage.removeItem('abismo_usuario');
    }
  }, []);

  const iniciarSesion = useCallback(
    async ({ token, usuario: user }) => {
      localStorage.setItem('abismo_token', token);
      guardarUsuario(user);
      try {
        const activa = await apiPartida.actual();
        setEstadoPartida(activa);
      } catch {
        setEstadoPartida(null);
      }
    },
    [guardarUsuario]
  );

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem('abismo_token');
    guardarUsuario(null);
    setEstadoPartida(null);
  }, [guardarUsuario]);

  useEffect(() => {
    const token = localStorage.getItem('abismo_token');
    if (!token || !usuario) {
      setInicializando(false);
      return;
    }

    Promise.allSettled([apiAuth.me(), apiPartida.actual()])
      .then(([perfilRes, partidaRes]) => {
        if (perfilRes.status === 'fulfilled') {
          guardarUsuario(perfilRes.value.usuario);
        } else if (perfilRes.reason?.status === 401) {
          cerrarSesion();
          return;
        }

        if (partidaRes.status === 'fulfilled') {
          setEstadoPartida(partidaRes.value);
        } else if (partidaRes.reason?.status === 401) {
          cerrarSesion();
        } else {
          setEstadoPartida(null);
        }
      })
      .finally(() => setInicializando(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <GameContext.Provider
      value={{
        usuario,
        actualizarUsuario: guardarUsuario,
        estadoPartida,
        setEstadoPartida,
        iniciarSesion,
        cerrarSesion,
        inicializando,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export const useGame = () => useContext(GameContext);
