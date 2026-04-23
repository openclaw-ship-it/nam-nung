# Airtable schema — `Videos`

Base: `AIRTABLE_BASE_ID`  ·  Table: `Videos`

| Field | Type | Notes |
|---|---|---|
| `id` | Formula / Autonumber | Dùng làm thư mục `/work/<id>/` — nên immutable |
| `script` | Long text | Kịch bản đầy đủ (input cho TTS + HeyGen) |
| `hook` | Single line | Câu hook 3s đầu (để A/B test) |
| `topic` | Single select | Chủ đề (kênh / cụm content) |
| `handle` | Single line | X handle (không @), để render badge |
| `display_name` | Single line | Tên hiển thị trên badge |
| `voice_id` | Single line | Override ELEVENLABS_VOICE_ID nếu cần per-job |
| `heygen_avatar_id` | Single line | Override avatar |
| `music_track` | Single line | Tên file nhạc trong `/scripts/music/` (optional) |
| `status` | Single select | `pending` / `tts_done` / `avatar_ready` / `rendering` / `done` / `error` |
| `voice_url` | URL | Drive link của voice preview 3s |
| `badge_url` | URL | Drive link của badge PNG |
| `avatar_url` | URL | Drive link của avatar MP4 raw |
| `final_url` | URL | Drive link của MP4 hoàn chỉnh |
| `error` | Long text | Message khi fail |
| `retention_3s` | Percent | Nhập tay sau 24h để chấm hook |
| `created_at` | Created time | |
| `updated_at` | Last modified time | |

## Trạng thái

```
pending  ──►  tts_done  ──►  avatar_ready  ──►  rendering  ──►  done
                                                        │
                                                        └──►  error
```

Workflow v1 hiện không ghi các trạng thái trung gian (chỉ `pending` → `done`). Khi bạn cần resume từ điểm fail thì thêm node `Airtable update` sau mỗi giai đoạn để set trạng thái mới.

## View đề xuất

- **Queue** — filter `status = pending`, sort `created_at asc` — n8n workflow pull từ view này.
- **Errors** — filter `status = error` — để xử lý tay.
- **Hook ranking** — filter `retention_3s != null`, sort `retention_3s desc` — xác định "cái cuốn".
- **Done today** — filter `status = done AND IS_AFTER(updated_at, DATEADD(TODAY(), -1, 'days'))`.
