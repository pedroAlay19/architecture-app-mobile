import { formatMoney } from '@/lib/format';
import { Pressable, Text, View } from 'react-native';
import { LocalProject, SyncStatus } from '../interfaces/local-project.interface';

const SYNC_BADGES: Record<SyncStatus, { label: string; color: string } | null> = {
  synced: null,
  pending: { label: 'Pendiente', color: '#0369a1' },
  error: { label: 'Error al sincronizar', color: '#dc2626' },
};

interface Props {
  project: LocalProject;
  onPress: () => void;
}

export function ProjectListItem({ project, onPress }: Props) {
  const badge = SYNC_BADGES[project.syncStatus];

  return (
    <Pressable
      onPress={onPress}
      style={{ padding: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginTop: 8 }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <Text style={{ fontWeight: '600', flex: 1 }}>{project.name}</Text>
        {badge && <Text style={{ color: badge.color, fontSize: 12 }}>{badge.label}</Text>}
      </View>
      <Text>{project.location}</Text>
      <Text style={{ color: '#64748b' }}>{formatMoney(project.totalBudget)}</Text>
    </Pressable>
  );
}
