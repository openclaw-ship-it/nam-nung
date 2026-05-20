import { supabase } from '@/lib/supabase';
import type { PlayerFilter, PlayerProfile } from '@/types';

export async function listPlayers(filter: PlayerFilter = {}): Promise<PlayerProfile[]> {
  let q = supabase
    .from('player_profiles')
    .select('*, user:users(*)')
    .eq('is_available', true)
    .order('rating_avg', { ascending: false });

  if (filter.sport) q = q.contains('sports', [filter.sport]);
  if (filter.city) q = q.ilike('city', `%${filter.city}%`);
  if (filter.skill) q = q.eq('skill_level', filter.skill);
  if (typeof filter.maxPrice === 'number') q = q.lte('hourly_rate', filter.maxPrice);
  if (typeof filter.minRating === 'number') q = q.gte('rating_avg', filter.minRating);

  const { data, error } = await q;
  if (error) throw error;

  let list = (data ?? []) as PlayerProfile[];
  // Search by name client-side (joined table — Postgres .ilike on joined cols cần view; giữ đơn giản)
  if (filter.search) {
    const s = filter.search.toLowerCase();
    list = list.filter((p) => p.user?.full_name?.toLowerCase().includes(s) || p.bio?.toLowerCase().includes(s));
  }
  return list;
}

export async function getPlayer(id: string): Promise<PlayerProfile> {
  const { data, error } = await supabase
    .from('player_profiles')
    .select('*, user:users(*)')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data as PlayerProfile;
}

export async function getMyPlayerProfile(): Promise<PlayerProfile | null> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data, error } = await supabase
    .from('player_profiles')
    .select('*, user:users(*)')
    .eq('user_id', auth.user.id)
    .maybeSingle();
  if (error) throw error;
  return (data as PlayerProfile) ?? null;
}

export async function upsertPlayerProfile(patch: Partial<PlayerProfile>): Promise<PlayerProfile> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Chưa đăng nhập');

  const existing = await getMyPlayerProfile();
  if (existing) {
    const { data, error } = await supabase
      .from('player_profiles')
      .update(patch)
      .eq('id', existing.id)
      .select('*, user:users(*)')
      .single();
    if (error) throw error;
    return data as PlayerProfile;
  }
  const { data, error } = await supabase
    .from('player_profiles')
    .insert({ ...patch, user_id: auth.user.id })
    .select('*, user:users(*)')
    .single();
  if (error) throw error;
  return data as PlayerProfile;
}
