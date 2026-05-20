import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '@/theme/colors';
import { SKILL_LABELS, SPORTS, type PlayerProfile } from '@/types';
import { formatVnd } from '@/utils/format';

export function PlayerCard({ player, onPress }: { player: PlayerProfile; onPress: () => void }) {
  const sportLabels = player.sports
    .map((s) => SPORTS.find((sp) => sp.id === s))
    .filter(Boolean)
    .map((s) => `${s!.emoji} ${s!.label}`)
    .join(' · ');

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Image
        source={
          player.user?.avatar_url
            ? { uri: player.user.avatar_url }
            : require('../../assets/avatar-placeholder.png')
        }
        style={styles.avatar}
        defaultSource={undefined}
      />
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={styles.name} numberOfLines={1}>
            {player.user?.full_name || 'Player'}
          </Text>
          {player.is_verified && (
            <Ionicons name="checkmark-circle" size={16} color={colors.accent} />
          )}
        </View>
        <Text style={styles.sub} numberOfLines={1}>{sportLabels || '—'}</Text>
        <Text style={styles.sub} numberOfLines={1}>
          {player.city}{player.district ? ` · ${player.district}` : ''} · {SKILL_LABELS[player.skill_level]}
        </Text>
        <View style={styles.rowBetween}>
          <View style={styles.row}>
            <Ionicons name="star" size={14} color={colors.star} />
            <Text style={styles.rating}>
              {player.rating_avg.toFixed(1)} <Text style={styles.sub}>({player.rating_count})</Text>
            </Text>
          </View>
          <Text style={styles.price}>{formatVnd(player.hourly_rate)}/h</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  pressed: { opacity: 0.85 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.border,
  },
  body: { flex: 1, justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  sub: { fontSize: 13, color: colors.textMuted },
  rating: { fontSize: 13, color: colors.text, fontWeight: '500' },
  price: { fontSize: 14, fontWeight: '700', color: colors.primary },
});
