# nam-nung

Repo cho brand **Namnung** (mỹ phẩm thảo dược — dầu gội bồ kết hà thủ ô chanh gừng bưởi, nguyên liệu organic từ Tây Nguyên).

- 🌐 **Website plan**: [`docs/website/PLAN.md`](./docs/website/PLAN.md) · Wireframe: [`docs/website/WIREFRAME.md`](./docs/website/WIREFRAME.md)
- 🎬 **Video marketing automation** (TikTok/Reels): [`ANALYSIS.md`](./ANALYSIS.md) · Schema: [`airtable/schema.md`](./airtable/schema.md)

---

## Video automation pipeline

Automation tạo video ngắn AI (9:16) bằng n8n — dùng cho marketing content.

## Luồng

```
Airtable (pending) → ElevenLabs TTS → save voice.mp3
                   → Renderform (X badge) ──┐
                   → HeyGen avatar ──► poll ─┼─► 9:16 ─► overlay badge ─► mix BGM
                                             │           ▲
                                             │           │
                                             └──────────┐│
ElevenLabs Scribe (STT voice.mp3) ─► generate .ass ─► burn captions
                                                         │
                                                         ▼
                                                    Google Drive
                                                         │
                                                         ▼
                                                  Airtable (done)
```

## Yêu cầu

- Docker + Docker Compose
- Accounts/API keys: ElevenLabs, Renderform, HeyGen (hoặc D-ID/Hedra), Airtable, Google (OAuth cho Drive)

## Setup

```bash
cp .env.example .env
# điền các API key vào .env

# (tùy chọn) copy font tiếng Việt vào n8n/fonts/ để caption render chuẩn
#   https://fonts.google.com/?subset=vietnamese — tải Be Vietnam Pro

docker compose up -d --build
open http://localhost:5678     # login bằng N8N_BASIC_AUTH_USER/PASSWORD
```

### Import workflow

1. n8n UI → **Workflows** → **Import from File** → chọn `workflows/video-automation.json`
2. Vào từng credential node, tạo credential tương ứng:
   - **Airtable** (Personal Access Token)
   - **Google Drive** (OAuth2)
3. Tạo Airtable base theo [`airtable/schema.md`](./airtable/schema.md).
4. Đặt 1 file nhạc vào `scripts/music/default.mp3` (bind-mount sẵn, không cần rebuild).
5. Tạo 1 record Airtable với `status=pending`, điền `script`, `handle`, `display_name` → bấm **Execute Workflow**.

## Kiểm thử nhanh (không cần n8n)

```bash
# 1. Tạo ASS từ STT JSON mẫu
python3 scripts/python/generate_ass.py samples/stt.json /tmp/subs.ass

# 2. Transform video bất kỳ sang 9:16
scripts/ffmpeg/to_9_16.sh input.mp4 /tmp/v1.mp4

# 3. Burn caption
scripts/ffmpeg/burn_captions.sh /tmp/v1.mp4 /tmp/subs.ass /tmp/final.mp4
```

## Layout

```
.
├── docker-compose.yml        # n8n + FFmpeg + Python, bind-mount /work + /scripts
├── n8n/Dockerfile            # n8n image bổ sung ffmpeg + python + Vietnamese fonts
├── workflows/
│   └── video-automation.json # 24-node pipeline, import được vào n8n
├── scripts/
│   ├── ffmpeg/
│   │   ├── cut_preview.sh       # cắt 3s đầu voice
│   │   ├── to_9_16.sh           # scale + pad 1080x1920
│   │   ├── overlay_badge.sh     # overlay PNG badge
│   │   ├── mix_music.sh         # ghép nhạc nền (loop + gain)
│   │   └── burn_captions.sh     # burn ASS subtitle
│   ├── python/
│   │   └── generate_ass.py      # ElevenLabs STT → .ass karaoke
│   └── music/                   # BGM (bind-mount, không vào image)
├── airtable/
│   └── schema.md                # schema table Videos
├── ANALYSIS.md                  # phân tích workflow gốc trong ảnh
└── .env.example
```

## Tuning

| Vấn đề | Chỉnh ở đâu |
|---|---|
| Caption font sai / "?" | `n8n/fonts/` thêm TTF Vietnamese + rebuild; hoặc đổi `--font` trong `Generate .ass` |
| Nhạc nền to quá | `Mix Music` node — tham số thứ 4 (gain 0.05–0.2) |
| Polling HeyGen lâu | `Wait 30s` → giảm còn 15s; thêm max iterations bằng `$runIndex` |
| Caption chạy nhanh quá | `--words-per-line 3` (ít từ mỗi dòng = mỗi từ hiển thị lâu hơn) |
| 9:16 bị crop mặt avatar | Sửa `to_9_16.sh` đổi `force_original_aspect_ratio=decrease` → `increase` + `crop` |

## Roadmap

- [ ] Webhook trigger từ Airtable button thay Manual Trigger
- [ ] Ghi `status` trung gian (tts_done / avatar_ready) để resume khi fail
- [ ] Error branch + Slack alert
- [ ] A/B hook automation: render N variant hook → metric `retention_3s`
