import { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { PlayerCard } from '@/components/PlayerCard';
import { SportChip } from '@/components/SportChip';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { listPlayers } from '@/services/players';
import { colors, radius, spacing } from '@/theme/colors';
import { SKILL_LABELS, SPORTS, type PlayerFilter, type PlayerProfile, type SkillLevel, type Sport } from '@/types';

export default function HomeScreen() {
  const router = useRouter();
  const [sport, setSport] = useState<Sport | undefined>();
  const [skill, setSkill] = useState<SkillLevel | undefined>();
  const [search, setSearch] = useState('');
  const [players, setPlayers] = useState<PlayerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const filter: PlayerFilter = { sport, skill, search: search.trim() || undefined };
      const data = await listPlayers(filter);
      setPlayers(data);
    } catch (e: any) {
      setError(e.message ?? 'Không tải được danh sách');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [sport, skill, search]);

  useEffect(() => { load(); }, [load]);

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          placeholder="Tìm theo tên, bio…"
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => load()}
          style={styles.searchInput}
          returnKeyType="search"
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        <SportChip label="Tất cả" active={!sport} onPress={() => setSport(undefined)} />
        {SPORTS.map((s) => (
          <SportChip
            key={s.id}
            label={`${s.emoji} ${s.label}`}
            active={sport === s.id}
            onPress={() => setSport(sport === s.id ? undefined : s.id)}
          />
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        <SportChip label="Mọi trình độ" active={!skill} onPress={() => setSkill(undefined)} />
        {(Object.keys(SKILL_LABELS) as SkillLevel[]).map((k) => (
          <SportChip
            key={k}
            label={SKILL_LABELS[k]}
            active={skill === k}
            onPress={() => setSkill(skill === k ? undefined : k)}
          />
        ))}
      </ScrollView>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load()} />
      ) : (
        <FlatList
          data={players}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
          renderItem={({ item }) => (
            <PlayerCard player={item} onPress={() => router.push(`/player/${item.id}`)} />
          )}
          ListEmptyComponent={
            <EmptyState
              title="Chưa có player phù hợp"
              hint="Thử bỏ filter hoặc đổi môn khác"
            />
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); load(true); }}
              tintColor={colors.primary}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    margin: spacing.lg,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: { flex: 1, height: 44, color: colors.text },
  filterRow: { paddingHorizontal: spacing.lg, gap: spacing.sm, paddingBottom: spacing.sm },
  list: { padding: spacing.lg, paddingTop: spacing.sm },
});
