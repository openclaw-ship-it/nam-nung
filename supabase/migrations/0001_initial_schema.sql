-- Rủ Chơi - Initial schema
-- Marketplace tìm/thuê người chơi thể thao cùng

-- ============================================================================
-- ENUM TYPES
-- ============================================================================

create type user_role as enum ('user', 'player', 'admin');
create type skill_level as enum ('beginner', 'intermediate', 'advanced');
create type sport_type as enum ('pickleball', 'badminton', 'tennis', 'billiards');
create type booking_status as enum ('pending', 'accepted', 'completed', 'cancelled');

-- ============================================================================
-- USERS (extends auth.users)
-- ============================================================================

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  phone text,
  full_name text not null default '',
  avatar_url text,
  role user_role not null default 'user',
  is_blocked boolean not null default false,
  created_at timestamptz not null default now()
);

create index users_role_idx on public.users(role);

-- ============================================================================
-- PLAYER PROFILES
-- ============================================================================

create table public.player_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  bio text default '',
  sports sport_type[] not null default '{}',
  skill_level skill_level not null default 'beginner',
  city text not null default '',
  district text default '',
  hourly_rate integer not null default 0, -- VND
  rating_avg numeric(2,1) not null default 0,
  rating_count integer not null default 0,
  is_available boolean not null default true,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create index player_profiles_sports_idx on public.player_profiles using gin(sports);
create index player_profiles_city_idx on public.player_profiles(city);
create index player_profiles_available_idx on public.player_profiles(is_available, is_verified);

-- ============================================================================
-- BOOKINGS
-- ============================================================================

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  player_id uuid not null references public.player_profiles(id) on delete cascade,
  sport sport_type not null,
  location text not null,
  start_time timestamptz not null,
  duration_hours numeric(3,1) not null check (duration_hours > 0),
  total_price integer not null check (total_price >= 0),
  status booking_status not null default 'pending',
  note text default '',
  created_at timestamptz not null default now()
);

create index bookings_user_idx on public.bookings(user_id, created_at desc);
create index bookings_player_idx on public.bookings(player_id, created_at desc);
create index bookings_status_idx on public.bookings(status);

-- ============================================================================
-- MESSAGES (chat realtime)
-- ============================================================================

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  receiver_id uuid not null references public.users(id) on delete cascade,
  content text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index messages_booking_idx on public.messages(booking_id, created_at);

-- ============================================================================
-- REVIEWS
-- ============================================================================

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  player_id uuid not null references public.player_profiles(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text default '',
  created_at timestamptz not null default now()
);

create index reviews_player_idx on public.reviews(player_id, created_at desc);

-- ============================================================================
-- TRIGGERS: keep player rating_avg / rating_count in sync
-- ============================================================================

create or replace function public.refresh_player_rating(p_player_id uuid)
returns void language plpgsql as $$
begin
  update public.player_profiles
  set
    rating_avg = coalesce((select round(avg(rating)::numeric, 1) from public.reviews where player_id = p_player_id), 0),
    rating_count = (select count(*) from public.reviews where player_id = p_player_id)
  where id = p_player_id;
end;
$$;

create or replace function public.reviews_after_change()
returns trigger language plpgsql as $$
begin
  perform public.refresh_player_rating(coalesce(new.player_id, old.player_id));
  return null;
end;
$$;

create trigger reviews_aiu_refresh
after insert or update or delete on public.reviews
for each row execute function public.reviews_after_change();

-- ============================================================================
-- TRIGGER: create public.users row on auth.users signup
-- ============================================================================

create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email, phone, full_name, avatar_url, role)
  values (
    new.id,
    new.email,
    new.phone,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.raw_user_meta_data->>'avatar_url',
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'user')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

alter table public.users enable row level security;
alter table public.player_profiles enable row level security;
alter table public.bookings enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;

-- users
create policy "users readable by all signed-in"
  on public.users for select
  to authenticated using (true);

create policy "users update own row"
  on public.users for update
  to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- player_profiles
create policy "player_profiles public read"
  on public.player_profiles for select
  to anon, authenticated using (true);

create policy "player_profiles insert own"
  on public.player_profiles for insert
  to authenticated with check (auth.uid() = user_id);

create policy "player_profiles update own"
  on public.player_profiles for update
  to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- bookings: user sees own bookings, player sees bookings on their profile
create policy "bookings read involved parties"
  on public.bookings for select
  to authenticated using (
    auth.uid() = user_id
    or auth.uid() = (select user_id from public.player_profiles where id = bookings.player_id)
  );

create policy "bookings insert as user"
  on public.bookings for insert
  to authenticated with check (auth.uid() = user_id);

create policy "bookings update involved parties"
  on public.bookings for update
  to authenticated using (
    auth.uid() = user_id
    or auth.uid() = (select user_id from public.player_profiles where id = bookings.player_id)
  );

-- messages
create policy "messages read involved parties"
  on public.messages for select
  to authenticated using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "messages insert as sender"
  on public.messages for insert
  to authenticated with check (auth.uid() = sender_id);

create policy "messages update receiver mark read"
  on public.messages for update
  to authenticated using (auth.uid() = receiver_id) with check (auth.uid() = receiver_id);

-- reviews
create policy "reviews public read"
  on public.reviews for select
  to anon, authenticated using (true);

create policy "reviews insert by booking user"
  on public.reviews for insert
  to authenticated with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.bookings
      where id = reviews.booking_id
        and user_id = auth.uid()
        and status = 'completed'
    )
  );

-- ============================================================================
-- REALTIME
-- ============================================================================

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.bookings;
