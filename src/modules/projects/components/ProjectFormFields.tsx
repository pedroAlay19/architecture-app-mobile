import { Control, Controller, FieldErrors } from 'react-hook-form';
import { Text, TextInput, View } from 'react-native';
import { CreateProjectForm } from '../schemas/create-project.schema';

const fields: {
  name: keyof CreateProjectForm;
  label: string;
  placeholder?: string;
  keyboardType?: 'default' | 'number-pad' | 'decimal-pad';
}[] = [
  { name: 'name', label: 'Nombre de obra' },
  { name: 'location', label: 'Ubicación' },
  { name: 'client', label: 'Contratante' },
  { name: 'startDate', label: 'Fecha de inicio', placeholder: 'AAAA-MM-DD (ej. 2027-01-15)' },
  { name: 'durationDays', label: 'Plazo en días', keyboardType: 'number-pad' },
  { name: 'totalBudget', label: 'Presupuesto total (USD)', keyboardType: 'decimal-pad' },
];

interface Props {
  control: Control<CreateProjectForm>;
  errors: FieldErrors<CreateProjectForm>;
}

/** Campos del proyecto, compartidos por "Nuevo proyecto" y "Editar pendiente". */
export function ProjectFormFields({ control, errors }: Props) {
  return (
    <>
      {fields.map(({ name, label, placeholder, keyboardType }) => (
        <Controller
          key={name}
          control={control}
          name={name}
          render={({ field: { value, onChange, onBlur } }) => (
            <View style={{ gap: 4 }}>
              <Text>{label}</Text>
              <TextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={placeholder}
                keyboardType={keyboardType}
                autoCapitalize={name === 'startDate' ? 'none' : 'sentences'}
                style={{
                  borderWidth: 1,
                  borderColor: errors[name] ? '#dc2626' : '#ccc',
                  borderRadius: 8,
                  padding: 12,
                }}
              />
              {errors[name] && (
                <Text style={{ color: '#dc2626', fontSize: 12 }}>{errors[name]?.message}</Text>
              )}
            </View>
          )}
        />
      ))}
    </>
  );
}
