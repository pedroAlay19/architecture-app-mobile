import { useNetworkState } from 'expo-network';
import { ActivityIndicator, Text, View } from 'react-native';
import { useUnsyncedProjectsCount } from '../hooks/useLocalProjects';
import { useProjectsSync } from '../sync/useProjectsSync';

/**
 * Indicador de estado de la sincronización (solo informa, no tiene acciones):
 * la sync es automática. Muestra el contador de pendientes de la guía.
 */
export function SyncBanner() {
  const { isConnected } = useNetworkState();
  const { data: unsyncedCount = 0 } = useUnsyncedProjectsCount();
  const { isSyncing } = useProjectsSync();

  const offline = isConnected === false;

  if (!offline && unsyncedCount === 0) {
    return <Text style={{ marginTop: 12, color: '#16a34a' }}>✓ Todo sincronizado</Text>;
  }

  const message = offline
    ? `Sin conexión · ${unsyncedCount} pendientes de sincronizar`
    : `${unsyncedCount} pendientes de sincronizar`;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 10,
        marginTop: 12,
        borderRadius: 8,
        backgroundColor: offline ? '#fef3c7' : '#e0f2fe',
      }}
    >
      {isSyncing && <ActivityIndicator size="small" />}
      <Text style={{ flex: 1 }}>{message}</Text>
    </View>
  );
}
