# Phân tích Workflow & Cách Thực Thi

## 1. Tổng quan workflow trong ảnh

Workflow trong ảnh là một **automation pipeline tạo video ngắn dạng UGC bằng AI** (TikTok / Reels / YouTube Shorts), build trên **n8n** (giao diện node-based, badge "1 item" giữa các kết nối là đặc trưng n8n). Pipeline tự động hoá toàn bộ chuỗi:

> Kịch bản → giọng đọc AI → avatar AI → ghép nhạc → burn caption động → upload Drive

### 1.1. Bóc tách 5 nhánh song song

| # | Nhánh | Các node | Mục đích |
|---|---|---|---|
| 1 | **Tạo badge X (Twitter)** | `Write XVideo3` → `Set Badge` → `Make X Handle` (POST `api.renderform.io`) → `Download X Handle` → `Write X Handle BG` | Render template ảnh "@handle + avatar + verified tick" qua **Renderform**, lưu local để overlay |
| 2 | **Xử lý voice 3s preview** | `Voice Full` → `3 sec voice` → `Read 3s voice` → `Upload file15` (Drive) → `Update Voice3` (Airtable record) | Cắt 3 giây đầu voice → upload Drive → ghi link vào Airtable (làm sample) |
| 3 | **Avatar AI (polling pattern)** | `Wait4` → `GET2` → `If3` (true/false) → `Wait5` → `DOWNLOAD VIDEO2` → `clonevideo` → `Update Avatar` | Poll job render avatar (HeyGen / D-ID / Hedra). `If3` check `status == done?` → loop hoặc download |
| 4 | **Transform & ghép nhạc** | `Read 3 sek vid` → `Transform X to 916` → `Read X 918` → `DOWNLOAD12` → `Write music3` → `Combine vids and music` | FFmpeg: pad/crop về **9:16 (1080×1920)**, mix audio nền |
| 5 | **Caption động + xuất bản** | `ElevenS2T3` (POST `api.elevenlabs.io` — Scribe STT) → `Create Ass3` → `Save ass3` → `Make video with Captions` → `Read/Write Files from Disk8` → `Upload file19` (Drive) | STT lấy timestamp từng từ → sinh file **`.ass`** (subtitle có style) → FFmpeg burn-in caption → upload Drive |

### 1.2. Stack bên ngoài

| Dịch vụ | Vai trò | Endpoint thấy được |
|---|---|---|
| **ElevenLabs** | TTS (giọng đọc) + STT (Scribe lấy word-level timestamp cho caption) | `api.elevenlabs.io` |
| **Renderform** | Render ảnh từ template (X handle badge) | `api.renderform.io` |
| **HeyGen / D-ID / Hedra** | Sinh avatar AI biết nói (lipsync) | (qua `GET2` polling) |
| **Google Drive** | Lưu file output | n8n Drive node |
| **Airtable** | Database state (mỗi row = 1 video job) | n8n Airtable `update record` |
| **FFmpeg** (qua node Execute Command) | Transform 9:16, mix audio, burn caption | local binary |

### 1.3. Caption "TÌM ĐƯỢC CÁI CUỐN"

Chữ "cuốn" = cái **hook đầu video** giữ chân người xem 3 giây đầu. Đây là setup tự động hoá A/B test nhiều hook để tìm hook tỉ lệ giữ chân (retention) cao.

---

## 2. Kiến trúc đề xuất để thực thi

Có **2 hướng** triển khai. Chọn theo budget & kỹ năng team.

### Option A — No-code (giống ảnh): **n8n + SaaS APIs**

**Khi nào chọn**: cần lên sóng nhanh (1–2 tuần), team không code mạnh, volume <500 video/tháng.

```
┌─────────────┐     ┌────────────┐     ┌──────────────┐
│  Airtable   │────▶│    n8n     │────▶│ Google Drive │
│ (job queue) │     │ (orchestr.)│     │   (output)   │
└─────────────┘     └─────┬──────┘     └──────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
   ElevenLabs        Renderform         HeyGen
   (TTS+STT)        (badge image)     (AI avatar)
                          │
                          ▼
                       FFmpeg
                  (transform/burn)
```

**Chi phí ước tính / 100 video 30s**:
- ElevenLabs Creator: ~$22/tháng (100k chars TTS + STT)
- HeyGen Creator: ~$29/tháng (~15 phút video/tháng) → cần Team $89 cho ~30 phút
- Renderform: ~$19/tháng (1k renders)
- n8n self-host (VPS $6) hoặc Cloud $24
- **Total: ~$80–150/tháng**

### Option B — Code-first: **Python orchestration (Prefect/Temporal) + APIs**

**Khi nào chọn**: volume >500 video/tháng, cần custom logic, tối ưu chi phí lâu dài.

```
src/
├── pipeline/
│   ├── orchestrator.py   # Prefect flow / Temporal workflow
│   ├── steps/
│   │   ├── script.py     # gen kịch bản (Claude API)
│   │   ├── tts.py        # ElevenLabs TTS
│   │   ├── avatar.py     # HeyGen poll-and-fetch
│   │   ├── badge.py      # Renderform render
│   │   ├── video.py      # FFmpeg wrapper
│   │   └── caption.py    # STT → ASS file
│   └── storage.py        # GDrive / S3
├── jobs/                 # Airtable / Postgres job queue
└── tests/
```

**Lợi điểm**: retry/observability tốt hơn n8n, parallelize tốt hơn, log tập trung, unit-testable.

---

## 3. Plan thực thi chi tiết (đề xuất Option A trước)

### Sprint 0 — Setup (1–2 ngày)
- [ ] Đăng ký account: ElevenLabs, Renderform, HeyGen, Airtable
- [ ] Deploy n8n self-host (Docker) hoặc dùng n8n Cloud
- [ ] Tạo Airtable base `Videos` với cột: `id`, `script`, `voice_id`, `hook`, `status`, `voice_url`, `avatar_url`, `final_url`, `error`

### Sprint 1 — Voice + Badge (2 ngày)
- [ ] Node ElevenLabs TTS: input `script` → output mp3 → upload Drive
- [ ] Cắt 3s preview bằng FFmpeg `Execute Command`: `ffmpeg -i in.mp3 -t 3 -c copy preview.mp3`
- [ ] Renderform template: ảnh X profile badge → POST với `data.handle`, `data.avatar_url`
- [ ] Update Airtable `voice_url`, `badge_url`

### Sprint 2 — Avatar polling (2 ngày)
- [ ] HeyGen "Create Video" API → nhận `video_id`
- [ ] Loop: `Wait 30s` → `GET /v1/video_status.get?video_id=X` → `If status==completed` → break, else loop
- [ ] **Quan trọng**: set max iterations để tránh infinite loop (ví dụ 20 lần = 10 phút)
- [ ] Download MP4 về local

### Sprint 3 — Video transform & caption (3 ngày)
- [ ] Transform 9:16:
  ```bash
  ffmpeg -i avatar.mp4 -vf "scale=1080:1920:force_original_aspect_ratio=decrease,
    pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black" out.mp4
  ```
- [ ] Mix nhạc nền:
  ```bash
  ffmpeg -i video.mp4 -i music.mp3 -filter_complex \
    "[1:a]volume=0.15[bg];[0:a][bg]amix=inputs=2:duration=first" out.mp4
  ```
- [ ] ElevenLabs Scribe STT → JSON với `words[].start, .end, .text`
- [ ] Sinh `.ass` file (style: font Montserrat Bold, outline, highlight word đang nói)
- [ ] Burn caption: `ffmpeg -i in.mp4 -vf "ass=subs.ass" out.mp4`

### Sprint 4 — Hook A/B test (2 ngày)
- [ ] Tạo 3–5 variant hook script cho cùng 1 chủ đề
- [ ] Render 3–5 video, post lên các account test
- [ ] Track view 3s retention sau 24h → ghi lại vào Airtable cột `retention_3s`
- [ ] Hook nào > 70% retention = "TÌM ĐƯỢC CÁI CUỐN" → nhân bản

### Sprint 5 — Hardening (2 ngày)
- [ ] Error branch trên mọi node API → ghi `error` cột Airtable + Slack alert
- [ ] Idempotency: trước khi gọi API, check đã có file chưa (resume từ điểm fail)
- [ ] Rate limit: ElevenLabs free 10k/tháng — set quota guard
- [ ] Cleanup: xoá file `/tmp` >24h cũ (cron)

---

## 4. Rủi ro & cách giảm thiểu

| Rủi ro | Tác động | Mitigation |
|---|---|---|
| Polling avatar lỗi treo workflow | Job stuck, blocked queue | Max iterations + timeout 15p, fail-fast về Airtable |
| ElevenLabs đổi API / hết quota | Pipeline chết | Fallback sang Azure TTS hoặc Coqui local |
| FFmpeg burn caption sai font tiếng Việt | Caption hiển thị "?" | Cài font có Vietnamese: Montserrat / Be Vietnam Pro, set `fontsdir` trong `.ass` |
| HeyGen ToS cấm dùng cho mass-content | Account ban | Đọc kỹ ToS, dùng watermark-free plan, không impersonate người thật |
| Bản quyền nhạc nền | Strike trên TikTok | Dùng thư viện CC0 (Pixabay) hoặc nhạc TikTok native |
| Tự động hoá vi phạm policy nền tảng | Account die | KHÔNG auto-post — chỉ render, post tay hoặc qua TikTok Business API hợp lệ |

---

## 5. Bước kế tiếp đề xuất

1. **Xác nhận stack**: Option A (n8n) hay B (Python)?
2. **Confirm tools**: HeyGen vs D-ID vs Hedra cho avatar (giá / chất lượng lipsync khác nhau nhiều)
3. **Sample input**: cho 1 kịch bản mẫu 30s + 1 ảnh avatar → tôi build PoC nhánh "voice + caption + 9:16" trước (rẻ nhất, không cần HeyGen)
4. **Chốt Airtable schema** trước khi code

> Khi bạn confirm hướng đi, tôi sẽ tạo skeleton repo (Option B) hoặc workflow JSON import được vào n8n (Option A).
