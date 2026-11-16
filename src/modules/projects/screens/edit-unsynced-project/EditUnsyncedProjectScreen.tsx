import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { ActivityIndicator, Alert, Button, ScrollView, Text, View } from 'react-native';
import { ProjectFormFields } from '../../components/ProjectFormFields';
import { useDeleteUnsyncedProject } from '../../hooks/mutations/useDeleteUnsyncedProject';
import { useLocalProject } from '../../hooks/queries/useLocalProject';
import { useUpdateUnsyncedProject } from '../../hooks/mutations/useUpdateUnsyncedProject';
import { LocalProject } from '../../interfaces/local-project.interface';
import { CreateProjectForm, createProjectSchema } from '../../schemas/create-project.schema';
import { localProjectToForm } from '../../utils/local-project.mapper';

export function EditUnsyncedProjectScreen() {
  const router = useRouter();
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { data: project, isLoading } = useLocalProject(projectId);

  if (isLoading) return <ActivityIndicator style={{ flex: 1 }} />;

  if (!project || project.syncStatus === 'synced') {
    return (
      <View style={{ flex: 1, padding: 16, paddingTop: 60, gap: 8 }}>
        <Text>
          {project ? 'Este proyecto ya se sincronizó.' : 'Este proyecto ya no existe en el dispositivo.'}
        </Text>
        <Button title="Volver" onPress={() => router.back()} />
      </View>
    );
  }

  // El formulario se monta solo cuando ya hay datos: defaultValues se lee una única vez.
  return <EditUnsyncedProjectForm project={project} />;
}

function EditUnsyncedProjectForm({ project }: { project: LocalProject }) {
  const router = useRouter();
  const { mutate: update, isPending: isSaving } = useUpdateUnsyncedProject();
  const { mutate: remove } = useDeleteUnsyncedProject();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateProjectForm>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: localProjectToForm(project),
  });

  const onSubmit = (form: CreateProjectForm) => {
    update({ id: project.id, form }, { onSuccess: () => router.back() });
  };

  const confirmDelete = () => {
    Alert.alert('Eliminar proyecto', `¿Eliminar "${project.name}"? Aún no se envió al servidor.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        // Se sale primero: al borrar, esta pantalla se queda sin datos y se desmontaría.
        onPress: () => {
          router.back();
          remove(project.id);
        },
      },
    ]);
  };

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, paddingTop: 60, gap: 12 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={{ fontSize: 22, fontWeight: '600' }}>Proyecto sin sincronizar</Text>

      {project.syncStatus === 'error' ? (
        <View style={{ backgroundColor: '#fee2e2', padding: 10, borderRadius: 8 }}>
          <Text style={{ color: '#991b1b' }}>
            El servidor lo rechazó: {project.syncError}. Corrige los datos y guarda para reintentar.
          </Text>
        </View>
      ) : (
        <Text style={{ color: '#64748b' }}>
          Guardado en este dispositivo. Se enviará al servidor cuando haya conexión.
        </Text>
      )}

      <ProjectFormFields control={control} errors={errors} />

      {isSaving ? (
        <ActivityIndicator />
      ) : (
        <>
          <Button title="Guardar cambios" onPress={() => handleSubmit(onSubmit)()} />
          <Button title="Eliminar" color="#dc2626" onPress={confirmDelete} />
          <Button title="Cancelar" color="#64748b" onPress={() => router.back()} />
        </>
      )}
    </ScrollView>
  );
}
