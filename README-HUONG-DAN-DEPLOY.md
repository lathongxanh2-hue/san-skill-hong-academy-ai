# HƯỚNG DẪN DEPLOY — Sàn Skill HỒNG ACADEMY AI (duyệt 1 chạm qua Telegram)

Trang này là bản Vercel đầy đủ: khách đăng ký Gmail → mời cà phê bằng QR ACB → bấm “Tôi đã mời cà phê” → tin nhắn kèm nút **Duyệt** chạy về Telegram của Hồng → Hồng bấm Duyệt 1 cái là 50 skill tự mở trên trang của khách.

## 0. Hồng đã có sẵn
- Bot Telegram: **@hongacademy_ai_bot** (đã tạo qua @BotFather)
- Chat ID của Hồng: **5213943863** (đã lấy qua @userinfobot, tên @honglt_05639)
- Còn thiếu: **token của bot** (đoạn mã dài BotFather gửi lúc tạo bot) và **Upstash Redis** (kho lưu trạng thái, miễn phí). Token KHÔNG có trong project này — Hồng giữ riêng, chỉ nhập vào Vercel.

## 1. Tạo Upstash Redis miễn phí (khoảng 5 phút)
1. Mở https://console.upstash.com → đăng nhập bằng Gmail (nên dùng đúng Gmail Hồng dùng cho Vercel).
2. Bấm **Create Database** → đặt tên ví dụ `san-skill-hong` → Region chọn **Singapore (ap-southeast-1)** cho nhanh → Type chọn **Regional** → bấm **Create**.
3. Vào tab **REST API** của database vừa tạo → copy 2 giá trị:
   - `UPSTASH_REDIS_REST_URL` (dạng `https://xxx.upstash.io`)
   - `UPSTASH_REDIS_REST_TOKEN` (dãy ký tự dài)
4. Giữ 2 giá trị này để nhập vào Vercel ở bước 3. Gói miễn phí đủ dùng cho sàn này (mỗi khách chỉ lưu 1 dòng trạng thái nhỏ).

## 2. Đưa project lên Vercel
Cách nhanh nhất (không cần GitHub):
1. Mở https://vercel.com → đăng nhập → bấm **Add New → Project** → **Import** từ Git (nếu Hồng đã đẩy project lên GitHub/GitLab) — hoặc dùng Vercel CLI:
   ```bash
   cd vercel-san-skill-telegram
   vercel login
   vercel --prod
   ```
2. Khi Vercel hỏi, chọn: Framework Preset = **Other**, Root Directory = thư mục project này, Build Command để trống, Output Directory để trống (trang tĩnh + API Node).
3. Deploy lần đầu xong, Hồng sẽ có link dạng `https://san-skill-hong-academy-ai.vercel.app` — ghi lại domain này để dùng ở bước 4.

## 3. Nhập biến môi trường (env vars) trên Vercel — BẮT BUỘC
Vào Project → **Settings → Environment Variables**, thêm 5 biến (chọn cả 3 môi trường Production / Preview / Development):
| Biến | Giá trị |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Token bot từ @BotFather (đoạn mã dài, giữ kín) |
| `TELEGRAM_CHAT_ID` | `5213943863` |
| `UPSTASH_REDIS_REST_URL` | URL ở bước 1 |
| `UPSTASH_REDIS_REST_TOKEN` | Token ở bước 1 |
| `ADMIN_CODE` | Mã quản trị trang `/hong-duyet` — Hồng tự chọn một mã chỉ mình biết (ví dụ một cụm chữ + số dễ nhớ). Không có mã mặc định. |

Xong bấm **Deployments → ⋯ → Redeploy** để Vercel nạp env mới. ⚠️ Không bao giờ dán token vào code, vào file `.env` rồi đẩy lên Git, hay gửi token công khai. Mã `ADMIN_CODE` cũng vậy — chỉ nhập trong phần Environment Variables của Vercel, đừng viết mã thật vào file `.env.example` hay gửi công khai.

## 3b. Trang quản trị cho Hồng — Hồng KHÔNG cần ngồi canh

**Hồng không cần ở trên trang quản trị cả ngày.** Khi khách bấm “Tôi đã mời cà phê”, tin nhắn kèm nút **Duyệt** chạy về Telegram của Hồng trước (@hongacademy_ai_bot → tài khoản @honglt_05639). Hồng cứ làm việc bình thường, điện thoại báo tin là Hồng biết có khách mới.

Có 2 cách duyệt, bấm ở đâu cũng mở khóa cho khách như nhau:
1. **Nhanh nhất — duyệt ngay trong Telegram:** mở tin nhắn của bot, bấm nút **✅ Duyệt — Mở 50 skill** là xong. Không cần mở thêm trang nào.
2. **Duyệt trên trang quản trị:** trong tin nhắn Telegram có dòng “🔧 Mở trang quản trị: https://&lt;domain-của-Hồng&gt;/hong-duyet” — Hồng bấm vào đó (hoặc tự gõ `https://&lt;domain-của-Hồng&gt;/hong-duyet` trên trình duyệt điện thoại rồi lưu lại như một trang web bình thường). Trang hiện ô nhập **mã quản trị** — Hồng nhập mã đã đặt trong `ADMIN_CODE` (mục 3), bấm “Mở trang quản trị”. Trang hiện 2 danh sách:
   - **Đang chờ duyệt:** tên, SĐT, Gmail, số tiền khách chọn, giờ khách bấm — mỗi khách có nút **Duyệt** / **Từ chối**. Hồng kiểm tra bill trên Zalo rồi bấm Duyệt, Gmail của khách tự mở 50 skill ngay, Hồng không cần gửi file tay.
   - **Đã duyệt:** khách đã mở, vào lại đúng Gmail là thấy đủ 50 skill để tải từng cái.
   - Trang tự tải lại danh sách mỗi 20 giây, có nút “Tải lại danh sách”. Bấm “Khóa trang quản trị” để thoát (lần sau vào lại phải nhập mã).
- Trang quản trị không hiện trên trang bán, khách không thấy được link này. Ai biết link mà không có mã `ADMIN_CODE` cũng không mở được.
- **Nếu Hồng đổi mã quản trị:** đổi giá trị `ADMIN_CODE` trên Vercel rồi Redeploy là mã cũ hết hiệu lực ngay.

## 4. Nối bot Telegram với trang (webhook) — BẮT BUỘC
Để Hồng bấm Duyệt trong Telegram mà trang biết được, phải báo cho Telegram biết địa chỉ webhook. Chạy 1 lần duy nhất trên máy tính (thay `<TOKEN>` bằng token bot, `<DOMAIN>` bằng domain Vercel ở bước 2):
```bash
curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://<DOMAIN>/api/telegram"
```
Trả về `{"ok":true,...}` là xong. Kiểm tra lại bằng:
```bash
curl "https://api.telegram.org/bot<TOKEN>/getWebhookInfo"
```
— phải thấy `url` là `https://<DOMAIN>/api/telegram` và `pending_update_count` là 0.

## 5. Gắn tên miền riêng (tùy chọn)
Vercel → Project → **Settings → Domains** → nhập tên miền của Hồng (ví dụ `sanskill.hongacademy...`) → bấm Add → làm theo hướng dẫn thêm bản ghi DNS ở nơi Hồng mua tên miền (thường là 1 bản ghi CNAME trỏ về `cname.vercel-dns.com`). Đợi vài phút đến vài giờ cho DNS nhận. Sau khi đổi domain, **làm lại bước 4** với domain mới.

## 6. Kiểm thử trước khi bán (checklist)
- [ ] Mở trang, đăng ký bằng 1 Gmail thử (Hồng dùng Gmail khác Gmail chính) → thấy form vào sàn, 50 thẻ hiện khóa.
- [ ] Bấm “Mời cà phê” → thấy đúng mã QR ACB **LE THI HONG — 38408687**, chọn mức tiền, bấm “Tôi đã mời cà phê”.
- [ ] Kiểm tra Telegram của Hồng: có tin mới từ @hongacademy_ai_bot, ghi đúng tên/SĐT/Gmail/số tiền, có 2 nút **Duyệt** / **Từ chối**.
- [ ] Bấm **Duyệt** trong Telegram → tin đổi thành “ĐÃ DUYỆT”.
- [ ] Thử đường duyệt thứ hai: mở `https://<DOMAIN>/hong-duyet`, nhập mã `ADMIN_CODE`, thấy Gmail thử trong “Đang chờ duyệt” (đăng ký Gmail thử thứ hai rồi bấm “Tôi đã mời cà phê”), bấm **Duyệt** trên trang quản trị → Gmail đó mở 50 skill.
- [ ] Quay lại trang (đợi tối đa 15 giây, trang tự hỏi trạng thái) → 50 thẻ chuyển thành “Đã mở”, hiện lệnh cài để sao chép, nút tải file `.zip` trọn bộ hiện ra.
- [ ] Tải lại trang (F5) → vẫn thấy đã mở (không phải đăng ký lại).
- [ ] Thử 1 Gmail khác chưa mời cà phê → vẫn khóa, không xem được lệnh cài.

## 7. Khi khách gặp sự cố
- **Bấm “Tôi đã mời cà phê” mà Hồng không nhận được tin Telegram:** kiểm tra (1) env `TELEGRAM_BOT_TOKEN` đúng chưa, (2) đã Redeploy sau khi thêm env chưa, (3) webhook ở bước 4 đúng domain chưa, (4) Hồng đã bấm Start với @hongacademy_ai_bot chưa.
- **Hồng bấm Duyệt mà trang khách không mở:** kiểm tra env Upstash đúng chưa; mở Upstash → Data Browser → tìm key `san50:user:<gmail-khach>` — phải có `status: "approved"`.
- **Trang quản trị báo “Chưa đặt mã quản trị ADMIN_CODE”:** Hồng chưa thêm biến `ADMIN_CODE` trên Vercel (mục 3) — thêm rồi Redeploy. **Trang quản trị báo “Mã quản trị sai”:** mã nhập vào trang không khớp mã trong `ADMIN_CODE` — kiểm tra lại mã trên Vercel, hoặc đổi mã mới rồi Redeploy.
- **Hồng quên mã quản trị:** đổi giá trị `ADMIN_CODE` trên Vercel thành mã mới rồi Redeploy là vào được bằng mã mới, mã cũ hết hiệu lực.
- **Mở tay khẩn cấp (không cần Telegram):** trong Upstash → Data Browser → tạo/sửa key `san50:user:<gmail-khach>` (viết thường, đúng Gmail khách) với giá trị:
  `{"name":"Tên khách","phone":"SĐT","email":"<gmail-khach>","amount":50000,"status":"approved","createdAt":"2026-12-07T00:00:00.000Z"}`
  Khách tải lại trang là mở. Cách này chỉ dùng khi Telegram/webhook gặp sự cố.
- **Khách chuyển rồi mà chưa thấy mở:** nhắn Zalo **0396989814** kèm ảnh bill, Hồng kiểm tra rồi bấm Duyệt (hoặc mở tay như trên).

## 8. Luồng hoạt động (để Hồng hiểu)
1. Khách đăng ký Họ tên + SĐT + Gmail → lưu vào trình duyệt của khách.
2. Khách mời cà phê → trang gọi `POST /api/notify` → lưu trạng thái `pending` vào Upstash Redis → gửi tin Telegram cho Hồng kèm nút Duyệt.
3. Hồng bấm Duyệt → Telegram gọi `POST /api/telegram` (webhook) → kiểm tra đúng chat ID của Hồng → đổi trạng thái thành `approved` trong Redis.
4. Trang của khách hỏi `GET /api/status?email=...` mỗi 15 giây → thấy `approved` → mở 50 thẻ, hiện lệnh cài + link (skill 34–39) + nút tải file `.zip` trọn bộ.

## 9. Nội dung skill sau khi mở
- 44 skill có lệnh cài: chép thư mục skill vào `~/.claude/skills/<tên-skill>/` rồi gọi skill trong Claude/Codex (lệnh và mô tả lấy đúng từ file `SKILL.md` gốc của từng skill).
- 6 skill loại link (34–39): hiện đúng link gốc trong file `LINKS.md` (kho Drive, app Flow, video hướng dẫn, khóa học) — không bịa link.
- File `.zip` trọn bộ 50 skill cũng được tải về từ trang sau khi mở.
