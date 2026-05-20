import { supabase } from '@/lib/supabase';
import type { AppUser, UserRole } from '@/types';

export async function signUpWithEmail(params: {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
}) {
  const { data, error } = await supabase.auth.signUp({
    email: params.email,
    password: params.password,
    options: {
      data: { full_name: params.fullName, role: params.role },
    },
  });
  if (error) throw error;
  return data;
}

export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser(): Promise<AppUser | null> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', auth.user.id)
    .single();
  if (error) throw error;
  return data as AppUser;
}

export async function updateProfile(patch: Partial<AppUser>) {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Chưa đăng nhập');
  const { data, error } = await supabase
    .from('users')
    .update(patch)
    .eq('id', auth.user.id)
    .select()
    .single();
  if (error) throw error;
  return data as AppUser;
}
