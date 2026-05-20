import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signUpWithEmail } from '@/services/auth';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { SportChip } from '@/components/SportChip';
import { colors, spacing } from '@/theme/colors';
import type { UserRole } from '@/types';

export default function RegisterScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const submit = async () => {
    setError(null);
    if (!fullName.trim()) return setError('Vui lòng nhập họ tên');
    if (password.length < 6) return setError('Mật khẩu tối thiểu 6 ký tự');
    setLoading(true);
    try {
      await signUpWithEmail({ email: email.trim(), password, fullName: fullName.trim(), role });
      setSuccess(true);
    } catch (e: any) {
      setError(e.message ?? 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.brand}>Đăng ký</Text>

          {success ? (
            <View style={styles.form}>
              <Text style={{ color: colors.success, fontWeight: '600' }}>
                Đã gửi email xác nhận. Vui lòng kiểm tra hộp thư rồi đăng nhập.
              </Text>
              <Link href="/(auth)/login" style={styles.link}>Về trang đăng nhập</Link>
            </View>
          ) : (
            <View style={styles.form}>
              <Input label="Họ tên" value={fullName} onChangeText={setFullName} />
              <Input
                label="Email"
                placeholder="ban@email.com"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <Input label="Mật khẩu" secureTextEntry value={password} onChangeText={setPassword} />

              <Text style={styles.section}>Bạn là</Text>
              <View style={styles.roleRow}>
                <SportChip label="🎯 Người tìm" active={role === 'user'} onPress={() => setRole('user')} />
                <SportChip label="🏆 Người chơi" active={role === 'player'} onPress={() => setRole('player')} />
              </View>

              {error && <Text style={styles.error}>{error}</Text>}
              <Button title="Tạo tài khoản" onPress={submit} loading={loading} />
            </View>
          )}

          <View style={styles.footer}>
            <Text style={styles.muted}>Đã có tài khoản?</Text>
            <Link href="/(auth)/login" style={styles.link}>Đăng nhập</Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: spacing.xl, gap: spacing.lg, flexGrow: 1, justifyContent: 'center' },
  brand: { fontSize: 28, fontWeight: '800', color: colors.text, textAlign: 'center' },
  form: { gap: spacing.md },
  section: { color: colors.textMuted, fontSize: 13, marginTop: spacing.sm },
  roleRow: { flexDirection: 'row', gap: spacing.sm },
  error: { color: colors.danger, fontSize: 13 },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: spacing.xs, marginTop: spacing.md },
  muted: { color: colors.textMuted },
  link: { color: colors.primary, fontWeight: '600' },
});
