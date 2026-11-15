import { useProjectsSyncTriggers } from '@/modules/projects/sync/useProjectsSyncTriggers';
import { Stack } from 'expo-router';

export default function AppLayout() {
  // Solo se monta con sesión activa: sincroniza al entrar, al volver a primer plano y al recuperar la red.
  useProjectsSyncTriggers();

  return <Stack screenOptions={{ headerShown: false }} />;
}
