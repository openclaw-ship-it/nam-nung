# Rủ Chơi

Marketplace giúp tìm/thuê người chơi thể thao cùng (Pickleball, Cầu lông, Tennis, Bida).

**Stack:** React Native + Expo (TypeScript, expo-router) · Supabase (Postgres + Auth + Realtime + Storage)

## Tính năng MVP

- Đăng ký / đăng nhập email + chọn role (`user` / `player`)
- Home: tìm kiếm, filter theo môn / trình độ / khu vực / giá / rating
- Player detail: profile, bio, reviews, nút "Đặt lịch"
- Booking flow 1 màn hình: môn → giờ → số giờ → địa điểm → ghi chú
- Tab Lịch: user huỷ, player accept/reject/complete
- Profile / player dashboard: cập nhật bio, môn chơi, giá, available toggle
- Chat realtime + Review: schema + service đã sẵn, UI ở PR sau
- Admin: schema có `is_blocked` / `is_verified`, dashboard ở PR sau

## Cấu trúc project

```
.
├── app/                     # expo-router screens
│   ├── _layout.tsx          # root + auth guard
│   ├── (auth)/              # login, register
│   ├── (tabs)/              # home, bookings, profile
│   ├── player/[id].tsx      # player detail
│   └── booking/new.tsx      # booking flow
├── src/
│   ├── lib/supabase.ts      # Supabase client
│   ├── services/            # auth, players, bookings, messages, reviews
│   ├── hooks/useAuth.ts
│   ├── components/          # Button, Input, PlayerCard, SportChip, States
│   ├── types/               # TS types khớp DB
│   ├── theme/colors.ts
│   └── utils/format.ts
├── supabase/
│   ├── migrations/0001_initial_schema.sql
│   └── seed.sql
├── assets/avatar-placeholder.png
├── app.json                 # Expo config
└── package.json
```

## Setup local

### 1. Cài dependencies

```bash
npm install
# hoặc
yarn
```

### 2. Tạo Supabase project

1. Tạo project tại https://supabase.com → Settings → API copy `URL` và `anon key`
2. Apply migration:
   - **Cách A (dashboard):** SQL Editor → paste nội dung `supabase/migrations/0001_initial_schema.sql` → Run
   - **Cách B (CLI):**
     ```bash
     npm i -g supabase
     supabase login
     supabase link --project-ref <your-ref>
     supabase db push
     ```

### 3. Cấu hình env

```bash
cp .env.example .env
# Sửa EXPO_PUBLIC_SUPABASE_URL và EXPO_PUBLIC_SUPABASE_ANON_KEY
```

### 4. Chạy app

```bash
npx expo start
```

- Quét QR bằng app **Expo Go** trên iOS/Android
- Hoặc nhấn `i` (iOS sim), `a` (Android emulator), `w` (web)

### 5. Tạo mock data

1. Đăng ký vài tài khoản với role `player` qua app
2. Vào tab **Tôi**, điền profile + bật available
3. Đăng ký 1 tài khoản role `user` để test booking flow

## Database schema

Xem `supabase/migrations/0001_initial_schema.sql`:

- `users` — extends `auth.users`, có `role`, `is_blocked`
- `player_profiles` — bio, sports (array), skill, city, hourly_rate, rating
- `bookings` — pending/accepted/completed/cancelled
- `messages` — chat (realtime publication đã enable)
- `reviews` — 1–5 sao, auto-update rating_avg qua trigger

RLS policies đã setup cho từng bảng (user chỉ thấy/sửa data của mình; player_profiles + reviews public read).

## Còn lại cho PR sau

- Màn chat realtime (service đã có)
- Màn review sau khi booking completed
- Admin dashboard (web hoặc native)
- Google/Phone OAuth (cần config thêm trong Supabase Auth)
- Upload avatar (expo-image-picker → Supabase Storage)
- Payment thật

## Luồng chính

```
Mở app → Login/Register → Home (chọn môn/filter)
       → Player Detail → Đặt lịch
       → Tab Lịch (theo dõi status)
       → (sau khi completed) Review player
```
