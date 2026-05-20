export type UserRole = 'user' | 'player' | 'admin';
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';
export type Sport = 'pickleball' | 'badminton' | 'tennis' | 'billiards';
export type BookingStatus = 'pending' | 'accepted' | 'completed' | 'cancelled';

export const SPORTS: { id: Sport; label: string; emoji: string }[] = [
  { id: 'pickleball', label: 'Pickleball', emoji: '🥒' },
  { id: 'badminton', label: 'Cầu lông', emoji: '🏸' },
  { id: 'tennis', label: 'Tennis', emoji: '🎾' },
  { id: 'billiards', label: 'Bida', emoji: '🎱' },
];

export const SKILL_LABELS: Record<SkillLevel, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Đang chờ',
  accepted: 'Đã nhận',
  completed: 'Hoàn thành',
  cancelled: 'Đã huỷ',
};

export interface AppUser {
  id: string;
  email: string | null;
  phone: string | null;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  is_blocked: boolean;
  created_at: string;
}

export interface PlayerProfile {
  id: string;
  user_id: string;
  bio: string;
  sports: Sport[];
  skill_level: SkillLevel;
  city: string;
  district: string;
  hourly_rate: number;
  rating_avg: number;
  rating_count: number;
  is_available: boolean;
  is_verified: boolean;
  created_at: string;
  user?: AppUser;
}

export interface Booking {
  id: string;
  user_id: string;
  player_id: string;
  sport: Sport;
  location: string;
  start_time: string;
  duration_hours: number;
  total_price: number;
  status: BookingStatus;
  note: string;
  created_at: string;
  player?: PlayerProfile;
  user?: AppUser;
}

export interface Message {
  id: string;
  booking_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  booking_id: string;
  user_id: string;
  player_id: string;
  rating: number;
  comment: string;
  created_at: string;
  user?: AppUser;
}

export interface PlayerFilter {
  sport?: Sport;
  city?: string;
  skill?: SkillLevel;
  maxPrice?: number;
  minRating?: number;
  search?: string;
}
