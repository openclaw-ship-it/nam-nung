import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { EmptyState, ErrorState, LoadingState } from '@/components/States';
import { useAuth } from '@/hooks/useAuth';
import { listMyBookings, updateBookingStatus } from '@/services/bookings';
import { colors, radius, spacing } from '@/theme/colors';
import { STATUS_LABELS, SPORTS, type Booking, type BookingStatus } from '@/types';
import { formatDateTime, formatVnd } from '@/utils/format';

const statusColor: Record<BookingStatus, string> = {
  pending: colors.warning,
  accepted: colors.accent,
  completed: colors.textMuted,
  cancelled: colors.danger,
};

export default function BookingsScreen() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const role = user?.role === 'player' ? 'player' : 'user';

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await listMyBookings(role);
      setBookings(data);
    } catch (e: any) {
      setError(e.message ?? 'Không tải được booking');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [role]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: string, status: BookingStatus) => {
    try {
      await updateBookingStatus(id, status);
      load();
    } catch (e: any) {
      // soft-fail: chỉ log, list sẽ giữ trạng thái cũ
      console.warn(e.message);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      data={bookings}
      keyExtractor={(b) => b.id}
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); load(); }}
          tintColor={colors.primary}
        />
      }
      renderItem={({ item }) => {
        const sport = SPORTS.find((s) => s.id === item.sport);
        const counterpart = role === 'user' ? item.player?.user?.full_name : item.user?.full_name;
        return (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.sport}>{sport ? `${sport.emoji} ${sport.label}` : item.sport}</Text>
              <Text style={[styles.status, { color: statusColor[item.status] }]}>
                {STATUS_LABELS[item.status]}
              </Text>
            </View>
            <Text style={styles.counterpart}>{role === 'user' ? 'Player' : 'Khách'}: {counterpart || '—'}</Text>
            <Text style={styles.detail}>📅 {formatDateTime(item.start_time)} · {item.duration_hours}h</Text>
            <Text style={styles.detail}>📍 {item.location}</Text>
            <Text style={styles.price}>{formatVnd(item.total_price)}</Text>

            {role === 'player' && item.status === 'pending' && (
              <View style={styles.actions}>
                <Pressable style={[styles.action, styles.accept]} onPress={() => updateStatus(item.id, 'accepted')}>
                  <Text style={styles.actionText}>Nhận</Text>
                </Pressable>
                <Pressable style={[styles.action, styles.reject]} onPress={() => updateStatus(item.id, 'cancelled')}>
                  <Text style={styles.actionText}>Từ chối</Text>
                </Pressable>
              </View>
            )}
            {role === 'player' && item.status === 'accepted' && (
              <View style={styles.actions}>
                <Pressable style={[styles.action, styles.accept]} onPress={() => updateStatus(item.id, 'completed')}>
                  <Text style={styles.actionText}>Đánh dấu hoàn thành</Text>
                </Pressable>
              </View>
            )}
            {role === 'user' && (item.status === 'pending' || item.status === 'accepted') && (
              <View style={styles.actions}>
                <Pressable style={[styles.action, styles.reject]} onPress={() => updateStatus(item.id, 'cancelled')}>
                  <Text style={styles.actionText}>Huỷ booking</Text>
                </Pressable>
              </View>
            )}
          </View>
        );
      }}
      ListEmptyComponent={
        <EmptyState
          title={role === 'player' ? 'Chưa có booking nào' : 'Bạn chưa đặt lịch nào'}
          hint={role === 'user' ? 'Vào tab Khám phá để tìm player' : 'Bật available để nhận booking'}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sport: { fontSize: 16, fontWeight: '700', color: colors.text },
  status: { fontSize: 13, fontWeight: '600' },
  counterpart: { color: colors.text, fontSize: 14 },
  detail: { color: colors.textMuted, fontSize: 13 },
  price: { color: colors.primary, fontWeight: '700', fontSize: 15, marginTop: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  action: { flex: 1, paddingVertical: spacing.sm, borderRadius: radius.md, alignItems: 'center' },
  accept: { backgroundColor: colors.accent },
  reject: { backgroundColor: colors.danger },
  actionText: { color: '#fff', fontWeight: '600' },
});
