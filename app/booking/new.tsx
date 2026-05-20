import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { SportChip } from '@/components/SportChip';
import { ErrorState, LoadingState } from '@/components/States';
import { getPlayer } from '@/services/players';
import { createBooking } from '@/services/bookings';
import { colors, radius, spacing } from '@/theme/colors';
import { SPORTS, type PlayerProfile, type Sport } from '@/types';
import { formatVnd } from '@/utils/format';

// Default: ngày mai 18:00
function defaultStart() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(18, 0, 0, 0);
  return d;
}

function toLocalInput(d: Date) {
  // YYYY-MM-DD HH:mm
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function parseLocalInput(s: string): Date | null {
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]));
  return isNaN(d.getTime()) ? null : d;
}

export default function NewBookingScreen() {
  const { playerId } = useLocalSearchParams<{ playerId: string }>();
  const router = useRouter();

  const [player, setPlayer] = useState<PlayerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [sport, setSport] = useState<Sport | undefined>();
  const [startTime, setStartTime] = useState(toLocalInput(defaultStart()));
  const [duration, setDuration] = useState('1');
  const [location, setLocation] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const p = await getPlayer(playerId!);
        setPlayer(p);
        setSport(p.sports[0]);
      } catch (e: any) {
        setLoadError(e.message ?? 'Không tải được player');
      } finally {
        setLoading(false);
      }
    })();
  }, [playerId]);

  const totalPrice = useMemo(() => {
    const h = parseFloat(duration) || 0;
    return (player?.hourly_rate ?? 0) * h;
  }, [duration, player]);

  const submit = async () => {
    setError(null);
    const start = parseLocalInput(startTime);
    const h = parseFloat(duration);
    if (!sport) return setError('Chọn môn chơi');
    if (!start) return setError('Thời gian không hợp lệ (YYYY-MM-DD HH:mm)');
    if (!h || h <= 0) return setError('Số giờ phải > 0');
    if (!location.trim()) return setError('Nhập địa điểm/sân');
    if (!player) return;

    setSubmitting(true);
    try {
      await createBooking({
        player_id: player.id,
        sport,
        location: location.trim(),
        start_time: start.toISOString(),
        duration_hours: h,
        total_price: Math.round(player.hourly_rate * h),
        note: note.trim(),
      });
      Alert.alert('Đã gửi', 'Booking đã được gửi tới player.', [
        { text: 'OK', onPress: () => router.replace('/(tabs)/bookings') },
      ]);
    } catch (e: any) {
      setError(e.message ?? 'Tạo booking thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState />;
  if (loadError || !player) return <ErrorState message={loadError ?? 'Không tìm thấy player'} />;

  const availableSports = player.sports.length > 0 ? player.sports : SPORTS.map((s) => s.id);

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.container}>
      <View style={styles.summary}>
        <Text style={styles.sumName}>{player.user?.full_name}</Text>
        <Text style={styles.sumPrice}>{formatVnd(player.hourly_rate)}/giờ</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Môn chơi</Text>
        <View style={styles.chipRow}>
          {availableSports.map((id) => {
            const s = SPORTS.find((x) => x.id === id);
            if (!s) return null;
            return (
              <SportChip
                key={id}
                label={`${s.emoji} ${s.label}`}
                active={sport === id}
                onPress={() => setSport(id)}
              />
            );
          })}
        </View>
      </View>

      <Input
        label="Thời gian bắt đầu (YYYY-MM-DD HH:mm)"
        value={startTime}
        onChangeText={setStartTime}
        autoCapitalize="none"
      />
      <Input label="Số giờ chơi" keyboardType="numeric" value={duration} onChangeText={setDuration} />
      <Input label="Địa điểm / sân" value={location} onChangeText={setLocation} />
      <Input label="Ghi chú (tuỳ chọn)" value={note} onChangeText={setNote} multiline numberOfLines={3} />

      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>Tổng tiền</Text>
        <Text style={styles.totalValue}>{formatVnd(totalPrice)}</Text>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
      <Button title="Gửi yêu cầu booking" onPress={submit} loading={submitting} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sumName: { fontWeight: '700', fontSize: 16, color: colors.text },
  sumPrice: { color: colors.primary, fontWeight: '700' },
  section: { gap: spacing.sm },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '500' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: '#FFF7F2',
    borderRadius: radius.md,
  },
  totalLabel: { color: colors.text, fontWeight: '600' },
  totalValue: { color: colors.primary, fontWeight: '800', fontSize: 18 },
  error: { color: colors.danger, fontSize: 13 },
});
