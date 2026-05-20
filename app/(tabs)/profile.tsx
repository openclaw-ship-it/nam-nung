import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { SportChip } from '@/components/SportChip';
import { LoadingState } from '@/components/States';
import { useAuth } from '@/hooks/useAuth';
import { signOut, updateProfile } from '@/services/auth';
import { getMyPlayerProfile, upsertPlayerProfile } from '@/services/players';
import { colors, radius, spacing } from '@/theme/colors';
import { SKILL_LABELS, SPORTS, type PlayerProfile, type SkillLevel, type Sport } from '@/types';

export default function ProfileScreen() {
  const { user, refresh } = useAuth();
  const [fullName, setFullName] = useState('');
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [skill, setSkill] = useState<SkillLevel>('beginner');
  const [sports, setSports] = useState<Sport[]>([]);
  const [available, setAvailable] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const isPlayer = user?.role === 'player';

  const load = useCallback(async () => {
    if (!user) return;
    setFullName(user.full_name);
    if (isPlayer) {
      const p = await getMyPlayerProfile();
      if (p) {
        setProfile(p);
        setBio(p.bio);
        setCity(p.city);
        setDistrict(p.district);
        setHourlyRate(String(p.hourly_rate));
        setSkill(p.skill_level);
        setSports(p.sports);
        setAvailable(p.is_available);
      }
    }
    setLoading(false);
  }, [user, isPlayer]);

  useEffect(() => { load(); }, [load]);

  const toggleSport = (s: Sport) => {
    setSports((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  };

  const save = async () => {
    setSaving(true);
    try {
      await updateProfile({ full_name: fullName.trim() });
      if (isPlayer) {
        await upsertPlayerProfile({
          bio: bio.trim(),
          city: city.trim(),
          district: district.trim(),
          hourly_rate: parseInt(hourlyRate || '0', 10) || 0,
          skill_level: skill,
          sports,
          is_available: available,
        });
      }
      await refresh();
      Alert.alert('Đã lưu', 'Cập nhật thành công.');
    } catch (e: any) {
      Alert.alert('Lỗi', e.message ?? 'Không lưu được');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) return <LoadingState />;

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.section}>Thông tin chung</Text>
        <Input label="Họ tên" value={fullName} onChangeText={setFullName} />
        <Input label="Email" value={user.email ?? ''} editable={false} />
        <Text style={styles.role}>Role: {user.role}</Text>
      </View>

      {isPlayer && (
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.section}>Player dashboard</Text>
            <View style={styles.rowBetween}>
              <Text style={styles.muted}>Available</Text>
              <Switch value={available} onValueChange={setAvailable} />
            </View>
          </View>

          <Input label="Bio" value={bio} onChangeText={setBio} multiline numberOfLines={3} />

          <Text style={styles.muted}>Môn chơi</Text>
          <View style={styles.chipRow}>
            {SPORTS.map((s) => (
              <SportChip
                key={s.id}
                label={`${s.emoji} ${s.label}`}
                active={sports.includes(s.id)}
                onPress={() => toggleSport(s.id)}
              />
            ))}
          </View>

          <Text style={styles.muted}>Trình độ</Text>
          <View style={styles.chipRow}>
            {(Object.keys(SKILL_LABELS) as SkillLevel[]).map((k) => (
              <SportChip
                key={k}
                label={SKILL_LABELS[k]}
                active={skill === k}
                onPress={() => setSkill(k)}
              />
            ))}
          </View>

          <Input label="Thành phố" value={city} onChangeText={setCity} />
          <Input label="Quận/Huyện" value={district} onChangeText={setDistrict} />
          <Input label="Giá / giờ (VND)" keyboardType="numeric" value={hourlyRate} onChangeText={setHourlyRate} />

          {profile && (
            <Text style={styles.muted}>
              ⭐ {profile.rating_avg.toFixed(1)} ({profile.rating_count} reviews) ·{' '}
              {profile.is_verified ? '✓ Đã xác minh' : 'Chưa xác minh'}
            </Text>
          )}
        </View>
      )}

      <Button title="Lưu thay đổi" onPress={save} loading={saving} />
      <Button title="Đăng xuất" variant="secondary" onPress={signOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  section: { fontSize: 16, fontWeight: '700', color: colors.text },
  role: { color: colors.textMuted, fontSize: 13, textTransform: 'capitalize' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  muted: { color: colors.textMuted, fontSize: 13 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
