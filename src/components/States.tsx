import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/theme/colors';

export function LoadingState({ label = 'Đang tải…' }: { label?: string }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator color={colors.primary} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.emptyTitle}>{title}</Text>
      {hint && <Text style={styles.label}>{hint}</Text>}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.container}>
      <Text style={[styles.emptyTitle, { color: colors.danger }]}>Có lỗi xảy ra</Text>
      <Text style={styles.label}>{message}</Text>
      {onRetry && (
        <Text style={styles.retry} onPress={onRetry}>Thử lại</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  label: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
  },
  retry: {
    marginTop: spacing.md,
    color: colors.primary,
    fontWeight: '600',
  },
});
