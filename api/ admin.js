// GET /api/admin?action=list — trả danh sách chờ duyệt + đã duyệt (chỉ Hồng).
// POST /api/admin { action: "approve"|"reject", email, code } — duyệt/từ chối.
// Đây là đường duyệt thứ hai, cùng kho Redis với webhook Telegram:
// duyệt ở đây hay bấm Duyệt trong Telegram đều mở khóa cho khách như nhau.
// Xác thực: so sánh `code` với env ADMIN_CODE, phía server, không có giá trị
// mặc định hard-code — chưa đặt ADMIN_CODE thì trả lỗi tiếng Việt rõ ràng.
const { redis, getUser, saveUser, json, readJson, redisConfigured } = require('./_lib');

function adminCode() {
  return process.env.ADMIN_CODE || '';
}

function checkCode(req, body) {
  const configured = adminCode();
  if (!configured) {
    return { error: 'Chưa đặt mã quản trị ADMIN_CODE trên Vercel. Hồng vào Project → Settings → Environment Variables, thêm ADMIN_CODE (tự chọn một mã chỉ Hồng biết), rồi Redeploy.', status: 500 };
  }
  const code = String((req.headers && (req.headers['x-admin-code'] || req.headers['X-Admin-Code'])) || (body && body.code) || '').trim();
  if (!code) return { error: 'Thiếu mã quản trị. Hồng nhập mã đã đặt trong ADMIN_CODE.', status: 401 };
  if (code !== configured) return { error: 'Mã quản trị sai. Hồng kiểm tra lại mã đã đặt trong ADMIN_CODE trên Vercel.', status: 401 };
  return null;
}

async function listUsers() {
  const data = await redis('/keys/' + encodeURIComponent('san50:user:*'));
  const keys = Array.isArray(data.result) ? data.result : [];
  const users = [];
  for (const key of keys) {
    const email = String(key).replace(/^san50:user:/, '');
    const user = await getUser(email);
    if (user) users.push(user);
  }
  const byNewest = (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  const byApproved = (a, b) => new Date(b.approvedAt || b.updatedAt || 0) - new Date(a.approvedAt || a.updatedAt || 0);
  return {
    pending: users.filter((u) => u.status === 'pending').sort(byNewest),
    approved: users.filter((u) => u.status === 'approved').sort(byApproved),
    rejected: users.filter((u) => u.status === 'rejected').sort(byNewest),
  };
}

module.exports = async (req, res) => {
  try {
    if (!redisConfigured()) {
      return json(res, 500, { error: 'Hệ thống chưa cấu hình kho lưu trữ (Upstash). Hồng kiểm tra env UPSTASH_* trên Vercel.' });
    }
    if (req.method === 'GET') {
      const auth = checkCode(req, {});
      if (auth) return json(res, auth.status, { error: auth.error });
      if (String((req.query && req.query.action) || 'list') !== 'list') {
        return json(res, 400, { error: 'Action không hỗ trợ.' });
      }
      const lists = await listUsers();
      return json(res, 200, { ok: true, ...lists });
    }
    if (req.method === 'POST') {
      const body = await readJson(req);
      const auth = checkCode(req, body);
      if (auth) return json(res, auth.status, { error: auth.error });
      const action = String(body.action || '');
      const email = String(body.email || '').trim().toLowerCase();
      if ((action !== 'approve' && action !== 'reject') || !/.+@.+\..+/.test(email)) {
        return json(res, 400, { error: 'Thiếu hành động duyệt/từ chối hoặc Gmail không đúng.' });
      }
      const user = await getUser(email);
      if (!user) return json(res, 404, { error: 'Không tìm thấy khách với Gmail này.' });
      if (user.status === 'approved' && action === 'approve') {
        return json(res, 200, { ok: true, status: 'approved', user });
      }
      user.status = action === 'approve' ? 'approved' : 'rejected';
      if (action === 'approve') user.approvedAt = new Date().toISOString();
      else user.rejectedAt = new Date().toISOString();
      await saveUser(user);
      return json(res, 200, { ok: true, status: user.status, user });
    }
    return json(res, 405, { error: 'Chỉ dùng GET hoặc POST.' });
  } catch (err) {
    console.error('admin error:', err);
    return json(res, 500, { error: err.message || 'Lỗi hệ thống.' });
  }
};
