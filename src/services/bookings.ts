import { supabase } from '@/lib/supabase';
import type { Booking, BookingStatus } from '@/types';

export async function createBooking(input: Omit<Booking, 'id' | 'status' | 'created_at' | 'user_id'>): Promise<Booking> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Chưa đăng nhập');

  const { data, error } = await supabase
    .from('bookings')
    .insert({ ...input, user_id: auth.user.id, status: 'pending' as BookingStatus })
    .select('*, player:player_profiles(*, user:users(*))')
    .single();
  if (error) throw error;
  return data as Booking;
}

export async function listMyBookings(role: 'user' | 'player'): Promise<Booking[]> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return [];

  if (role === 'user') {
    const { data, error } = await supabase
      .from('bookings')
      .select('*, player:player_profiles(*, user:users(*))')
      .eq('user_id', auth.user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as Booking[];
  }

  // role === 'player': find via player_profile.user_id
  const { data: profile } = await supabase
    .from('player_profiles')
    .select('id')
    .eq('user_id', auth.user.id)
    .maybeSingle();
  if (!profile) return [];

  const { data, error } = await supabase
    .from('bookings')
    .select('*, user:users(*), player:player_profiles(*, user:users(*))')
    .eq('player_id', profile.id)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Booking[];
}

export async function updateBookingStatus(bookingId: string, status: BookingStatus): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', bookingId)
    .select('*, player:player_profiles(*, user:users(*))')
    .single();
  if (error) throw error;
  return data as Booking;
}
