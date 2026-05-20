import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/Button';
import { ErrorState, LoadingState } from '@/components/States';
import { getPlayer } from '@/services/players';
import { listPlayerReviews } from '@/services/reviews';
import { colors, radius, spacing } from '@/theme/colors';
import { SKILL_LABELS, SPORTS, type PlayerProfile, type Review } from '@/types';
import { formatVnd } from '@/utils/format';

export default function PlayerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [p, r] = await Promise.all([getPlayer(id!), listPlayerReviews(id!)]);
        setPlayer(p);
        setReviews(r);
      } catch (e: any) {
        setError(e.message ?? 'Không tải được thông tin');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) return <LoadingState />;
  if (error || !player) return <ErrorState message={error ?? 'Không tìm thấy player'} />;

  const sportLabels = player.sports
    .map((s) => SPORTS.find((sp) => sp.id === s))
    .filter(Boolean)
    .map((s) => `${s!.emoji} ${s!.label}`)
    .join(' · ');

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Image
            source={
              player.user?.avatar_url
                ? { uri: player.user.avatar_url }
                : require('../../assets/avatar-placeholder.png')
            }
            style={styles.avatar}
          />
          <Text style={styles.name}>{player.user?.full_name || 'Player'}</Text>
          <View style={styles.row}>
            <Ionicons name="star" size={16} color={colors.star} />
            <Text style={styles.rating}>
              {player.rating_avg.toFixed(1)} <Text style={styles.muted}>({player.rating_count} reviews)</Text>
            </Text>
            {player.is_verified && (
              <View style={styles.verified}>
                <Ionicons name="checkmark-circle" size={14} color={colors.accent} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>
          <Text style={styles.price}>{formatVnd(player.hourly_rate)}/giờ</Text>
        </View>

        <Section title="Giới thiệu">
          <Text style={styles.bio}>{player.bio || 'Chưa có giới thiệu.'}</Text>
        </Section>

        <Section title="Thông tin">
          <Row label="Môn chơi" value={sportLabels || '—'} />
          <Row label="Trình độ" value={SKILL_LABELS[player.skill_level]} />
          <Row label="Khu vực" value={`${player.city}${player.district ? ` · ${player.district}` : ''}`} />
          <Row label="Trạng thái" value={player.is_available ? '🟢 Sẵn sàng nhận' : '⚪ Tạm nghỉ'} />
        </Section>

        <Section title={`Đánh giá (${reviews.length})`}>
          {reviews.length === 0 ? (
            <Text style={styles.muted}>Chưa có đánh giá.</Text>
          ) : (
            reviews.slice(0, 5).map((r) => (
              <View key={r.id} style={styles.review}>
                <View style={styles.row}>
                  <Text style={styles.reviewer}>{r.user?.full_name || 'User'}</Text>
                  <Text style={styles.reviewRating}>{'⭐'.repeat(r.rating)}</Text>
                </View>
                {r.comment ? <Text style={styles.bio}>{r.comment}</Text> : null}
              </View>
            ))
          )}
        </Section>
      </ScrollView>

      <View style={styles.cta}>
        <Button
          title="Đặt lịch"
          onPress={() => router.push({ pathname: '/booking/new', params: { playerId: player.id } })}
        />
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.kv}>
      <Text style={styles.muted}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md, paddingBottom: 120 },
  header: {
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.border },
  name: { fontSize: 20, fontWeight: '700', color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' },
  rating: { color: colors.text, fontWeight: '500' },
  muted: { color: colors.textMuted, fontSize: 13 },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    backgroundColor: '#ECFDF5',
    borderRadius: radius.pill,
    marginLeft: spacing.sm,
  },
  verifiedText: { color: colors.accent, fontSize: 12, fontWeight: '600' },
  price: { color: colors.primary, fontWeight: '800', fontSize: 18, marginTop: spacing.sm },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.text },
  bio: { color: colors.text, lineHeight: 20 },
  kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  value: { color: colors.text, fontWeight: '500' },
  review: { paddingVertical: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.border, gap: spacing.xs },
  reviewer: { fontWeight: '600', color: colors.text },
  reviewRating: { color: colors.star },
  cta: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
});
