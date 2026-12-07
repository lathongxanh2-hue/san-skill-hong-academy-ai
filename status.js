// GET /api/status?email=... — trang web hỏi trạng thái mở khóa mỗi 15 giây.
// Trả về: none | pending | approved | rejected
const { getUser, json, redisConfigured } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return json(res, 405, { error: 'Chỉ dùng GET.' });
  try {
    const email = String((req.query && req.query.email) || '').trim().toLowerCase();
    if (!/.+@.+\..+/.test(email)) return json(res, 400, { error: 'Thiếu Gmail.' });
    if (!redisConfigured()) {
      return json(res, 500, { error: 'Hệ thống chưa cấu hình kho lưu trữ (Upstash).' });
    }
    const user = await getUser(email);
    return json(res, 200, { ok: true, status: user ? user.status : 'none' });
  } catch (err) {
    console.error('status error:', err);
    return json(res, 500, { error: err.message || 'Lỗi hệ thống.' });
  }
};
