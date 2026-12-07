# TEST REPORT — Vercel Sàn Skill HỒNG ACADEMY AI (Telegram 1 chạm)

Ngày kiểm tra: 2026-12-07. Môi trường: máy local, Node v24.22.1. **Không deploy, không gọi Telegram.**

## Đã kiểm tra và đạt
- `npm run check` (`node --check` cho `api/notify.js`, `api/telegram.js`, `api/status.js`, `api/_lib.js`, `skills.js`): **OK**.
- `vercel.json`, `package.json`: JSON hợp lệ.
- Dữ liệu skill (`skills.js`, trích từ `SKILL.md` / `LINKS.md` gốc): **50 skill, 5 sảnh, 50 ảnh bìa khác nhau, 50 slug khác nhau**; skill link-only đúng **34, 35, 36, 37, 38, 39** với link gốc trong `LINKS.md` (Drive kho prompt, 4 app Flow, video hướng dẫn, khóa học).
- Render trang (test DOM stub bằng Node, không cần trình duyệt): **50 thẻ skill, 5 sảnh, 50 ảnh bìa, 50 ô lệnh cài**, link 34–39 đầy đủ.
- File tĩnh phục vụ local (HTTP 200): `index.html` (24.276 B), `skills.js` (39.802 B), `public/qr-thanh-toan.jpg` (625.674 B), `public/50-skill-hong-academy-ai.zip` (193.959 B), 50 ảnh bìa `public/covers/*.webp` (đủ 50 file, tổng `public/` ~20 MB).
- API khi chưa cấu hình env (hành vi fail-closed, đúng thiết kế):
  - `GET /api/status?email=test@gmail.com` → 500 `{"error":"Hệ thống chưa cấu hình kho lưu trữ (Upstash)."}` (không crash).
  - `POST /api/notify` (đủ họ tên/SĐT/Gmail/số tiền) → 500 với thông báo kiểm tra env `UPSTASH_*` (không gửi Telegram khi chưa có kho lưu trữ).
  - `GET /api/telegram` → 200 `{"ok":true}`.
- Quét secret: **không tìm thấy bot token hay Upstash token** trong project (grep mẫu token Telegram không có kết quả). `.env.example` chỉ có placeholder. Không có file `.env` thật. Số tài khoản ACB 38408687 chỉ xuất hiện trong `index.html` ở phần thanh toán công khai (đúng thiết kế — đó là thông tin thanh toán, không phải secret). Chat ID 5213943863 chỉ dùng làm mặc định `TELEGRAM_CHAT_ID` và kiểm tra người bấm Duyệt (không phải secret).

## Chưa kiểm tra được (cần Hồng làm theo checklist trong README-HUONG-DAN-DEPLOY.md)
- Luồng Telegram thật (notify → tin nhắn có nút Duyệt → bấm Duyệt → trang mở): **chưa test end-to-end** vì không có bot token và chưa deploy lên Vercel (theo đúng yêu cầu: không dùng token, không publish/deploy, không gọi Telegram).
- Upstash Redis thật và webhook Telegram: cần Hồng tạo DB miễn phí, nhập env, chạy `setWebhook` rồi test theo checklist mục 6 trong README.

## BỔ SUNG 2026-12-07 — Trang quản trị /hong-duyet (duyệt dự phòng, cùng kho với Telegram)

Ngày kiểm tra: 2026-12-07. Môi trường: máy local, Node v24.22.1. **Không deploy, không gọi Telegram.**

### Mới / đổi
- `admin.html` (mới, 12.182 B): trang quản trị mobile-first, tông đỏ rượu vang #7a1e2c + gold trên nền kem như trang chính. Mở bằng mã quản trị 1 lần (lưu `sessionStorage`, không lưu vĩnh viễn), hiện 2 danh sách chính “Đang chờ duyệt” (tên, SĐT, Gmail, số tiền, giờ bấm, nút Duyệt / Từ chối) và “Đã duyệt” (+ mục nhỏ “Đã từ chối”), nút tải lại, tự tải lại mỗi 20 giây.
- `api/admin.js` (mới): `GET ?action=list` trả pending + approved (+ rejected); `POST {action:"approve"|"reject", email, code}` duyệt/từ chối. Dùng đúng key Redis `san50:user:<email>` và helper `getUser`/`saveUser` của `api/_lib.js` — không có kho thứ hai. Xác thực bằng env `ADMIN_CODE` phía server, không có giá trị mặc định hard-code.
- `api/_lib.js`: chỉ thêm `redis` vào `module.exports` để `api/admin.js` gọi `/keys/san50:user:*` (liệt kê khách); không đổi logic cũ.
- `api/notify.js`: tin Telegram giờ kèm thêm dòng “🔧 Mở trang quản trị: https://&lt;domain&gt;/hong-duyet” (lấy host từ request, không hard-code domain).
- `vercel.json`: thêm rewrite `/hong-duyet` → `/admin.html` (index.html không đổi).
- `.env.example`: thêm `ADMIN_CODE` (chỉ placeholder, không có mã thật). README: mục 3 thêm `ADMIN_CODE` vào bảng env (4 → 5 biến), thêm mục **3b “Trang quản trị cho Hồng”** (giải thích Hồng KHÔNG cần ngồi canh trang — tin Telegram báo trước, bấm Duyệt trong Telegram hoặc mở trang quản trị nhập mã rồi bấm Duyệt), checklist mục 6 thêm bước test đường duyệt thứ hai, mục 7 thêm xử lý lỗi mã quản trị/quên mã.
- `package.json`: `npm run check` giờ gồm cả `api/admin.js`.

### Đã kiểm tra và đạt (10/10, harness `/tmp/test-admin.js` với stub Upstash REST local)
- `npm run check` (gồm `api/admin.js`): **OK**; `vercel.json` JSON hợp lệ, có rewrite `/hong-duyet`.
- `ADMIN_CODE` chưa đặt → `GET /api/admin?action=list` trả **500** với lỗi tiếng Việt rõ ràng (hướng dẫn Hồng đặt `ADMIN_CODE` trên Vercel rồi Redeploy).
- Mã sai → **401** “Mã quản trị sai.”; thiếu mã → **401**.
- Mã đúng → danh sách: **1 pending / 0 approved** (khách thử seed đúng key `san50:user:khachthu@gmail.com` như `notify.js` ghi).
- `POST approve` qua admin → `status: "approved"` + `approvedAt`; **`GET /api/status?email=khachthu@gmail.com` sau đó trả `approved`** — chứng minh duyệt ở trang quản trị và duyệt trong Telegram dùng chung một kho, mở khóa cho khách như nhau.
- Danh sách sau duyệt: **0 pending / 1 approved**. Từ chối Gmail không có → **404**.
- `admin.html` phục vụ local **HTTP 200** (12.182 B), có ô mã quản trị + 2 danh sách chính, không chứa mã quản trị hay token hard-code.
- Quét secret: **không tìm thấy bot token hay giá trị `ADMIN_CODE` thật** trong project (grep mẫu token Telegram không có kết quả; `ADMIN_CODE` chỉ xuất hiện dạng đọc env / placeholder / hướng dẫn).

### Chưa kiểm tra được
- Luồng thật trên Vercel (trang `/hong-duyet` qua rewrite, duyệt bằng mã thật, tin Telegram có link quản trị): cần Hồng deploy, đặt `ADMIN_CODE` và test theo checklist mục 6 trong README (đã thêm bước test đường duyệt thứ hai).

## Lưu ý kỹ thuật
- `public/` là thư mục chuẩn của Vercel: khi deploy, `/covers/...`, `/qr-thanh-toan.jpg`, `/50-skill-hong-academy-ai.zip` được phục vụ từ gốc. Test local phải serve riêng thư mục `public/` mới thấy các file này (đã test, đều 200).
- `api/_lib.js` là file hỗ trợ dùng chung (tên bắt đầu `_` nên Vercel không tạo route cho nó); chỉ 3 route công khai: `/api/notify`, `/api/telegram`, `/api/status`.
- Nút Duyệt chỉ có hiệu lực khi người bấm có Telegram ID đúng bằng `TELEGRAM_CHAT_ID` (mặc định 5213943863).
