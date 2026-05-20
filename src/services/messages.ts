import { supabase } from '@/lib/supabase';
import type { Message } from '@/types';

export async function listMessages(bookingId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('booking_id', bookingId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Message[];
}

export async function sendMessage(input: {
  booking_id: string;
  receiver_id: string;
  content: string;
}): Promise<Message> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error('Chưa đăng nhập');
  const { data, error } = await supabase
    .from('messages')
    .insert({ ...input, sender_id: auth.user.id })
    .select()
    .single();
  if (error) throw error;
  return data as Message;
}

export function subscribeMessages(bookingId: string, onInsert: (m: Message) => void) {
  const ch = supabase
    .channel(`messages:${bookingId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `booking_id=eq.${bookingId}` },
      (payload) => onInsert(payload.new as Message)
    )
    .subscribe();
  return () => {
    supabase.removeChannel(ch);
  };
}
