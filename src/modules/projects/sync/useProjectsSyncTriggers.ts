import * as Network from 'expo-network';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useProjectsSync } from './useProjectsSync';

/**
 * Cuándo sincronizar automáticamente. Se monta una vez en el layout de (app):
 * - al entrar (abrir la app ya logueado o justo después del login),
 * - cuando la app vuelve a primer plano,
 * - cuando vuelve la conexión (expo-network).
 * Los errores se ignoran: lo que no subió queda 'pending' para la próxima vez.
 * Si se subieron pendientes, el usuario recibe una notificación.
 */
export const useProjectsSyncTriggers = () => {
  const { sync } = useProjectsSync();

  useEffect(() => {
    const run = () => {
      sync({ notify: true }).catch(() => {});
    };

    run();

    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') run();
    });

    let wasConnected = true;
    const networkSubscription = Network.addNetworkStateListener(({ isConnected }) => {
      const connected = isConnected === true;
      if (connected && !wasConnected) run();
      wasConnected = connected;
    });

    return () => {
      appStateSubscription.remove();
      networkSubscription.remove();
    };
  }, [sync]);
};
