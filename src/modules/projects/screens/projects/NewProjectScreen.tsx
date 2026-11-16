import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useForm } from 'react-hook-form';
import { ActivityIndicator, Button, ScrollView, Text } from 'react-native';
import { ProjectFormFields } from '../../components/ProjectFormFields';
import { useCreateProject } from '../../hooks/mutations/useCreateProject';
import {
  CreateProjectForm,
  createProjectSchema,
  emptyProjectForm,
} from '../../schemas/create-project.schema';

export function NewProjectScreen() {
  const router = useRouter();
  const { mutate, isPending, error } = useCreateProject();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateProjectForm>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: emptyProjectForm,
  });

  // Se guarda en el dispositivo al instante; el motor de sync lo sube en segundo plano.
  const onSubmit = (values: CreateProjectForm) => {
    mutate(values, { onSuccess: () => router.back() });
  };

  return (
    <ScrollView
      contentContainerStyle={{ padding: 16, paddingTop: 60, gap: 12 }}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={{ fontSize: 22, fontWeight: '600' }}>Nuevo proyecto</Text>

      <ProjectFormFields control={control} errors={errors} />

      {error && <Text style={{ color: '#dc2626' }}>{error.message}</Text>}

      {isPending ? (
        <ActivityIndicator />
      ) : (
        <>
          <Button title="Crear proyecto" onPress={() => handleSubmit(onSubmit)()} />
          <Button title="Cancelar" color="#64748b" onPress={() => router.back()} />
        </>
      )}
    </ScrollView>
  );
}
