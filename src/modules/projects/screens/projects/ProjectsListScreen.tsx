import { useSessionStore } from '@/modules/auth/store/sesion.store';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Button, FlatList, Text, View } from 'react-native';
import { ProjectListItem } from '../../components/ProjectListItem';
import { StatusTabs } from '../../components/StatusTab';
import { SyncBanner } from '../../components/SyncBanner';
import { useLocalProjects } from '../../hooks/queries/useLocalProjects';
import { LocalProject } from '../../interfaces/local-project.interface';
import { ProjectStatus } from '../../interfaces/project.interface';
import { useProjectsSync } from '../../sync/useProjectsSync';

export function ProjectsListScreen() {
  const router = useRouter();
  const logout = useSessionStore((s) => s.logout);
  const [status, setStatus] = useState<ProjectStatus>('in_progress');

  // Offline-first: la lista sale de SQLite, nunca espera a la red.
  const { data: projects = [], isLoading } = useLocalProjects(status);
  const { sync, isSyncing } = useProjectsSync();

  // Sincronizado → detalle del servidor. Aún no sincronizado → edición local.
  const openProject = (project: LocalProject) =>
    router.push(
      project.syncStatus === 'synced'
        ? `/projects/${project.id}`
        : `/projects/pending/${project.id}`,
    );

  return (
    <View style={{ flex: 1, padding: 16, paddingTop: 60 }}>
      <Text style={{ fontSize: 24, fontWeight: '600' }}>Mis proyectos</Text>
      <Button title="Nuevo proyecto" onPress={() => router.push('/projects/new')} />
      <Button title="Cerrar sesión" onPress={logout} />

      <SyncBanner />
      <StatusTabs value={status} onChange={setStatus} />

      {isLoading ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={projects}
          keyExtractor={(p) => p.id}
          refreshing={isSyncing}
          onRefresh={() => sync({}).catch(() => {})}
          ListEmptyComponent={
            <Text>
              {status === 'in_progress' ? 'No tienes obras en progreso' : 'Aún no hay obras finalizadas'}
            </Text>
          }
          renderItem={({ item }) => (
            <ProjectListItem project={item} onPress={() => openProject(item)} />
          )}
        />
      )}
    </View>
  );
}
