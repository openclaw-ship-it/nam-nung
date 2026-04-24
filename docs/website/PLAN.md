# Kế hoạch Website — Namnung

> Brand: **Namnung** (by Việt Mỹ Cosmetics) · Dòng sản phẩm: mỹ phẩm chăm sóc tóc & cơ thể từ thảo dược (bồ kết, hà thủ ô, chanh, gừng, bưởi). Nguyên liệu organic từ Tây Nguyên, sản xuất 2018.

---

## 1. Mục tiêu & KPI

| Mục tiêu | KPI đo | Mốc 6 tháng |
|---|---|---|
| Kênh bán hàng D2C chính | GMV/tháng qua web | 300–500tr/tháng |
| Tăng brand search | Volume tìm "namnung" trên Google | +200% |
| Thu lead nurture | Email list | 5.000 subscribers |
| Tỷ lệ chuyển đổi | Sessions → Order | 1.5–2.5% |
| Trung bình đơn hàng | AOV | 450k VND |
| Lặp lại mua | Return customer rate | 25% |
| Hỗ trợ content marketing | Traffic từ organic + social | 60% tổng traffic |

---

## 2. Chân dung khách hàng

**Primary** — Nữ 25–45, Hà Nội / TP.HCM / Đà Nẵng, thu nhập 15–40tr, đang rụng tóc / tóc yếu / quan tâm clean beauty / ưu tiên made-in-Vietnam và bao bì eco.

**Secondary** — Nữ 45–60 (mẹ / người lớn tuổi), tin dùng bồ kết hà thủ ô truyền thống, mua cho cả gia đình.

**Tertiary** — Nam 25–40 rụng tóc, tìm sản phẩm thảo dược không hoá chất.

**Insight chính**: KH thảo dược rất sợ "nghe quảng cáo thì hay, dùng không hiệu quả". → Website phải gánh niềm tin: nguồn nguyên liệu, chứng nhận Bộ Y tế, nhà máy, review thực, before/after, cam kết đổi trả.

---

## 3. Sitemap / IA

```
/                           Home
/san-pham                   Shop — listing (filter: loại, thành phần, vấn đề tóc)
  /san-pham/<slug>          PDP (product detail)
/bo-suu-tap/<slug>          Collection/combo (gội + ủ, set quà)
/cau-chuyen                 About: câu chuyện thương hiệu
  /nguon-nguyen-lieu        Nguồn thảo dược Tây Nguyên (map + ảnh vùng trồng)
  /quy-trinh-san-xuat       Nhà máy & quy trình (timeline, ảnh, video)
  /chung-nhan               Giấy phép Bộ Y tế, test lab, organic cert
/blog                       Content hub (SEO)
  /blog/<slug>              Article
/review                     Testimonial + UGC tổng hợp (TikTok/IG embed)
/cam-ket                    Chính sách đổi trả, bảo hành, vận chuyển
/lien-he                    Contact + store locator
/tai-khoan                  Account (đơn hàng, địa chỉ, loyalty points)
/gio-hang                   Cart
/thanh-toan                 Checkout
/tim-kiem                   Search results

Footer: FAQ, chính sách bảo mật, điều khoản, cộng tác viên/đại lý
```

**Hệ filter ở `/san-pham`** (quan trọng cho SEO long-tail):
- **Loại**: Dầu gội, Kem ủ, Dầu xả, Serum, Set combo
- **Thành phần chính**: Bồ kết, Hà thủ ô, Chanh, Gừng, Bưởi
- **Vấn đề cần giải quyết**: Rụng tóc, Tóc dầu, Gàu, Tóc khô xơ, Bạc sớm
- **Size**: Mini (travel), Standard, Family
- **Giá**: <200k / 200–500k / >500k

Mỗi filter → URL riêng friendly (`/san-pham?vande=rung-toc`) để rank cho query dài kiểu "dầu gội thảo dược trị rụng tóc".

---

## 4. Page-by-page plan

### 4.1. Home — mục tiêu: giữ chân 15s + dẫn vào PDP

Blocks (thứ tự desktop, mobile stack):

1. **Hero** — video 6s loop (người dùng gội đầu bằng sản phẩm + cận cảnh bọt) + headline _"Gội thảo dược — rụng tóc lùi 90 ngày"_ + CTA "Khám phá". Video muted, autoplay, poster fallback.
2. **USP strip** — 4 icon: `Organic Tây Nguyên` / `Bộ Y Tế cấp phép` / `Không paraben, sulfate` / `Đổi trả 30 ngày`.
3. **Bestseller carousel** — 4 SKU top, card có giá + "Thêm vào giỏ" 1-click.
4. **Câu chuyện nguyên liệu** — ảnh panorama Tây Nguyên (đã có) + 2 đoạn text + CTA "Đọc tiếp" → `/cau-chuyen/nguon-nguyen-lieu`.
5. **Before/after carousel** — 6–8 case thật (có chữ ký KH đồng ý), thời gian dùng, sản phẩm gì.
6. **Quy trình sản xuất** — ảnh nhà máy (đã có trong brochure) + timeline 6 bước: thu hái → sơ chế → chiết xuất → phối trộn → chiết rót → kiểm định.
7. **Review wall** — 12 ô UGC (TikTok/Instagram embed thật, không fake).
8. **Combo gợi ý** — upsell: gội + ủ tiết kiệm 15%.
9. **Blog mới nhất** — 3 bài.
10. **Newsletter + offer** — giảm 10% đơn đầu khi đăng ký email.
11. **Footer** — liên hệ, chứng nhận, icon mạng xã hội.

### 4.2. PDP (`/san-pham/<slug>`) — mục tiêu: convert

Blocks:
1. **Gallery** — 6–8 ảnh + 1 video dùng thật + ảnh 360° nếu có.
2. **Title + giá + badge** — "Organic · Bộ Y Tế cấp phép".
3. **Size/size combo selector** — radio, hiển thị giá update live.
4. **Quantity + "Thêm vào giỏ" + "Mua ngay"** — sticky trên mobile.
5. **Shipping estimator** — nhập tỉnh → estimate ngày giao + phí.
6. **Tabs**:
   - **Thành phần** — từng thảo dược + công dụng (link tới page giải thích).
   - **Cách dùng** — step-by-step, có video gif.
   - **Kết quả mong đợi** — 1 tuần / 1 tháng / 3 tháng.
   - **Cam kết** — đổi trả, COD, chính sách.
   - **FAQ** — 5–8 câu về sản phẩm này.
7. **Bundle offer** — "Mua kèm kem ủ tiết kiệm 15%".
8. **Review section** — star average, breakdown 5-4-3-2-1, filter "có ảnh", pagination.
9. **Sản phẩm liên quan** — 4 SKU cùng dòng.
10. **Trust section** — ảnh giấy phép, ảnh lab test, logo đối tác.

SEO: schema.org `Product`, `AggregateRating`, `Review`, `BreadcrumbList`, `FAQPage`, `Offer`.

### 4.3. Câu chuyện (`/cau-chuyen/*`) — mục tiêu: build trust

Dùng full-width editorial layout giống bản brochure trong ảnh: paragraphs alternating với ảnh to, parallax nhẹ. Nội dung kế thừa từ brochure:
- Vì sao Namnung? (nguyên liệu truyền thống đang bị thay thế)
- Tại sao chọn Tây Nguyên?
- Hành trình 2018 → nay
- Tiêu chuẩn organic + bảo vệ môi trường
- Nhà máy & thiết bị

### 4.4. Blog — SEO engine

Content pillar & 3 cluster khởi động:

| Pillar | Cluster (10–15 bài mỗi cluster) | Intent |
|---|---|---|
| **Rụng tóc** | nguyên nhân, cách trị, thảo dược, hà thủ ô, bồ kết, review, so sánh | commercial + info |
| **Tóc khoẻ tự nhiên** | gội đầu đúng cách, ủ tóc, da đầu dầu, gàu, bạc sớm | info |
| **Thảo dược Việt** | Tây Nguyên, bồ kết là gì, hà thủ ô tác dụng, công thức dân gian | info + brand |

Mỗi bài: 1.500–2.500 từ, infographic, table so sánh, CTA soft đến PDP liên quan.

---

## 5. Design direction

- **Bảng màu**: lấy từ brochure — xanh rêu đậm `#0F3D2E` (trust, organic), kem ngà `#F5EFE1`, xanh navy `#1E3A5F` (nhãn chai), đỏ gạch `#9B3A2B` (accent, CTA).
- **Typography**: serif VN (Playfair Display / DM Serif Display) cho heading + sans VN (Be Vietnam Pro / Inter) cho body. Heading chữ nhỏ, leading rộng — cảm giác editorial, premium.
- **Hình ảnh**: ảnh thật > render. Ưu tiên bàn tay người dùng, không quá "studio nhẵn".
- **Micro-interactions**: nhẹ, không flashy. Hover card nâng 2px; ảnh parallax 10–15% trên hero.
- **Mobile-first**: 70%+ traffic sẽ từ mobile (TikTok/IG click-through).

---

## 6. Tech stack — 3 lựa chọn

| Tier | Stack | Ưu | Nhược | Chi phí khởi tạo | Thời gian |
|---|---|---|---|---|---|
| **A. No-code** | Shopify Basic + theme Dawn/Impulse tuỳ chỉnh | Nhanh, ổn định, checkout cực tốt, app ecosystem | Phí $39/tháng + fee giao dịch, khó custom sâu | 15–30tr | 3–4 tuần |
| **B. Headless** ⭐ đề xuất | **Next.js 15 (App Router) + Shopify Hydrogen API + Sanity CMS + Vercel** | Tốc độ TOP (PageSpeed 95+), SEO mạnh, UX tự do, content team dễ dùng Sanity | Cần dev, chi phí hosting +$20/tháng | 60–100tr | 8–10 tuần |
| **C. Full custom** | Next.js + Medusa.js self-host + Postgres + S3 | Không lock-in, 0% giao dịch | Tốn ops, team dev phải maintain | 120–200tr | 12–16 tuần |

**Đề xuất Tier B** cho Namnung: brand premium cần page speed + visual storytelling tự do, nhưng không cần phức tạp bằng custom.

### Stack chi tiết (Tier B)

```
Frontend           Next.js 15 (App Router, RSC) + TailwindCSS + Framer Motion
CMS (content)      Sanity v3 — Studio embedded tại /studio
Commerce           Shopify Storefront API (headless) hoặc Haravan API
Search             Algolia (hoặc MeiliSearch self-host)
Email              Klaviyo (flow: abandoned cart, post-purchase, winback)
Analytics          GA4 + Meta Pixel + TikTok Pixel + Microsoft Clarity (heatmap)
Reviews            Judge.me (Shopify) hoặc Loox — embed widget
Chat               Facebook Messenger + Zalo OA + live chat fallback
Hosting            Vercel (frontend) + Shopify (checkout) + Sanity Cloud
Payment            VNPay, Momo, ZaloPay, COD, thẻ quốc tế
Shipping           GHN, GHTK, J&T — tích hợp qua Pancake/Haravan
CDN images         Sanity CDN + next/image
```

---

## 7. E-commerce features cần có

- [ ] Checkout 1 trang, COD toggle dễ
- [ ] Auto-tính phí ship theo vùng (GHN API)
- [ ] Mã giảm giá (theo %, theo đơn tối thiểu, theo sản phẩm, theo KH mới)
- [ ] Combo dynamic (buy 2 save 15%)
- [ ] Loyalty: mỗi 10k = 1 điểm, 100 điểm = 10k giảm
- [ ] Affiliate / CTV: tracking link + dashboard hoa hồng
- [ ] Live stock theo kho (tránh over-sell khi livestream)
- [ ] Review có ảnh + duyệt trước khi hiện
- [ ] Đăng ký mua lại (subscription) — 6 tuần/lần auto ship, giảm 10%
- [ ] Gift card / thẻ quà tặng
- [ ] Bảng size quà tặng cho combo mùa lễ

---

## 8. SEO & content marketing

### On-page
- Schema: Organization, Product, Review, FAQ, Breadcrumb, Article
- Sitemap.xml tự động, robots.txt
- Page speed: LCP <2.5s, CLS <0.1, INP <200ms (Next.js + next/image giúp đạt)
- Meta title/description theo template, override được tại Sanity
- Canonical, hreflang nếu mở rộng EN/TH sau

### Off-page & content
- 2 bài blog/tuần (cluster rụng tóc trước)
- Guest post 1/tháng trên Afamily, Kenh14, Elle VN
- PR: ra mắt sản phẩm mới → gửi 20 beauty reviewer gói trải nghiệm
- TikTok/Reels: 5 video/tuần (dùng pipeline automation đã build trong repo này!)

### Link từ video automation → website
Pipeline n8n trong `workflows/video-automation.json` tạo video ngắn → upload TikTok/Reels với:
- Bio link về `/san-pham/<slug>` của SKU được nhắc
- UTM tracking: `?utm_source=tiktok&utm_medium=organic&utm_campaign=hook_<id>`
- Airtable table `Videos` có cột `linked_sku` + `final_url` sẵn → dễ mapping

---

## 9. Analytics & conversion tracking

```
Event                     Trigger                      Platforms
view_item                 PDP load                     GA4, Meta, TikTok
add_to_cart               Thêm giỏ                     GA4, Meta, TikTok
begin_checkout            Vào /thanh-toan              GA4, Meta
purchase                  Đơn hàng done                GA4, Meta, TikTok
scroll_75                 Scroll 75% home              GA4
video_play                Hero video play              GA4
email_signup              Submit newsletter            GA4, Klaviyo
whatsapp_click            Click Zalo/Messenger         GA4
```

Funnel: view → ATC → checkout → purchase. Báo tuần: CR từng bước, cart abandonment rate, top dropping pages, top SKU.

---

## 10. Tích hợp với video automation pipeline trong repo

Repo này đã có pipeline tạo video ngắn ở [`workflows/video-automation.json`](../../workflows/video-automation.json). Để website hưởng lợi:

1. **Airtable `Videos` → website CMS**: cron n8n đẩy video `status=done` vào Sanity document `shortVideo` → website tự render `/review` wall.
2. **PDP nhúng video review** — query Sanity `*[_type == "shortVideo" && sku._ref == ^.id]` → hiện carousel video dưới phần review chữ.
3. **UTM auto**: khi upload TikTok caption tự thêm `bio.namnung.vn/p/<sku>` (short URL phục vụ tracking).
4. **Hook A/B**: cột `retention_3s` trong Airtable → dashboard nội bộ trên admin website xem hook nào convert tốt nhất → request thêm vào content kế hoạch.

---

## 11. Timeline đề xuất (10 tuần, stack B)

| Tuần | Milestone |
|---|---|
| 1 | Audit brand assets, chốt IA, wireframe low-fi, chốt stack |
| 2 | Design system (Figma) + hi-fi home + PDP |
| 2–3 | Design các trang còn lại + review |
| 3 | Setup Sanity schema, Shopify catalog, Vercel project |
| 4–5 | Build frontend home, PDP, shop listing |
| 6 | Build checkout integration, cart, account |
| 6–7 | Build blog, câu chuyện, review, static pages |
| 7 | Content migration (import sản phẩm, bài viết) |
| 8 | SEO technical: schema, sitemap, speed |
| 8 | Analytics & pixel setup, test attribution |
| 9 | UAT, bug fix, browser QA, mobile QA |
| 9 | Load test, security check (OWASP top 10) |
| 10 | Soft launch (ẩn trước công chúng, test bạn bè) |
| 10 | Go-live + PR + paid campaign bật |

---

## 12. Chi phí dự kiến (1 năm đầu, stack B)

| Hạng mục | One-time | Monthly |
|---|---|---|
| Design (Figma) | 20–35tr | — |
| Development (8–10 tuần, 1–2 FE dev) | 40–70tr | — |
| Shopify Basic plan | — | $39 (~1tr) |
| Sanity Growth | — | $99 (~2.5tr) |
| Vercel Pro | — | $20 (~500k) |
| Algolia | — | $50 (~1.2tr) |
| Klaviyo | — | từ $45 (~1.1tr, tuỳ list size) |
| Domain + email + SSL | 2tr/năm | — |
| Content (2 bài/tuần × 500k) | — | 4tr |
| Paid ads khởi động | — | 30–100tr (tuỳ scale) |
| **Tổng** | **60–105tr** | **~10–15tr/tháng** (chưa ads) |

---

## 13. Bước kế tiếp — cần quyết định

1. **Chọn tier** (A no-code / **B headless** / C full custom)?
2. **Có sẵn brand book chưa?** (logo vector, màu, font chính thức) — nếu chưa, cần design brand kit trước.
3. **Danh sách SKU & giá cuối cùng?** — cần file excel để lập catalog.
4. **Shopify hay Haravan?** — nếu team quen Haravan/Sapo thì giữ, nhưng Shopify Storefront API chín hơn cho headless.
5. **Cho tôi mock data của 3 SKU + 5 bài blog** để build được prototype trang chủ + 1 PDP demo trong repo này.

Khi có câu trả lời 1–4, tôi sẽ:
- Tạo Figma file (hoặc wireframe ASCII/markdown nếu chưa có Figma)
- Scaffold Next.js + Sanity project trong thư mục `web/` của repo này
- Build homepage + 1 PDP demo kết nối với mock data
