-- Mock data for development. Run after migrations.
-- NOTE: tạo user qua Supabase Auth UI/CLI trước, sau đó update các UUID dưới đây.

-- Ví dụ insert players (cần đã có users với role='player')
-- Thay <uuid-x> bằng id thật từ public.users

/*
insert into public.player_profiles (user_id, bio, sports, skill_level, city, district, hourly_rate, is_available, is_verified) values
  ('<uuid-1>', 'Cựu VĐV pickleball, dạy beginner-intermediate', '{pickleball,badminton}', 'advanced', 'Hồ Chí Minh', 'Quận 1', 250000, true, true),
  ('<uuid-2>', 'Chơi tennis 5 năm, available cuối tuần', '{tennis}', 'intermediate', 'Hà Nội', 'Cầu Giấy', 200000, true, true),
  ('<uuid-3>', 'Bida 3 băng, sẵn sàng giao lưu', '{billiards}', 'advanced', 'Đà Nẵng', 'Hải Châu', 150000, true, false),
  ('<uuid-4>', 'Cầu lông phong trào, vui là chính', '{badminton}', 'beginner', 'Hồ Chí Minh', 'Quận 7', 120000, true, true);
*/
