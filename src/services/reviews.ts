import { supabase } from '@/lib/supabase';
import type { Review } from '@/types';

export async function listPlayerReviews(playerId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*, user:users(*)')
    .eq('player_id', playerId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Review[];
}

export async function createReview(input: {
  booking_id: string;
  player_id: string;
  rating: number;
  comment: string;
}): Promise<Review> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Chưa đăng nhập');
  const { data, error } = await supabase
    .from('reviews')
    .insert({ ...input, user_id: auth.user.id })
    .select()
    .single();
  if (error) throw error;
  return data as Review;
}
