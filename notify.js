// POST /api/notify — khách bấm "Tôi đã mời cà phê".
// Lưu yêu cầu chờ duyệt vào Upstash Redis, rồi gửi tin Telegram cho Hồng
// kèm nút Duyệt / Từ chối (1 chạm). Không gọi Telegram trực tiếp từ trình
// duyệt (token không bao giờ lộ ra client).
const crypto = require('crypto');
const { getUser, saveUser, redisSet, reqKey, tgApi, json, readJson, CHAT_ID, redisConfigured } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 405, { error: 'Chỉ dùng POST.' });
  try {
    const body = await readJson(req);
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const amount = Number(body.amount) || 0;
    if (!name || !phone || !/.+@.+\..+/.test(email)) {
      return json(res, 400, { error: 'Thiếu họ tên, số điện thoại hoặc Gmail.' });
    }
    if (!redisConfigured()) {
      return json(res, 500, { error: 'Hệ thống chưa cấu hình kho lưu trữ (Upstash). Hồng kiểm tra env UPSTASH_* trên Vercel.' });
    }
    const existing = await getUser(email);
    if (existing && existing.status === 'approved') {
      return json(res, 200, { ok: true, status: 'approved' });
    }
    const user = {
      name, phone, email, amount,
      status: 'pending',
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    await saveUser(user);

    // Mã yêu cầu ngắn để nút Telegram mang theo (callback_data tối đa 64 byte).
    const reqId = crypto.randomBytes(6).toString('hex');
    await redisSet(reqKey(reqId), email);

    const host = (req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || '';
    const adminUrl = host ? `https://${host}/hong-duyet` : '/hong-duyet';
    const text =
      `☕ KHÁCH MỚI MỜI CÀ PHÊ — Sàn Skill HỒNG ACADEMY AI\n\n` +
      `👤 ${name}\n📞 ${phone}\n📧 ${email}\n💰 Số tiền chọn: ${amount.toLocaleString('vi-VN')}đ\n` +
      `🕐 ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}\n\n` +
      `Bấm Duyệt để mở trọn bộ 50 skill cho khách này.\n\n` +
      `🔧 Mở trang quản trị: ${adminUrl}`;
    await tgApi('sendMessage', {
      chat_id: CHAT_ID,
      text,
      reply_markup: {
        inline_keyboard: [[
          { text: '✅ Duyệt — Mở 50 skill', callback_data: `approve:${reqId}` },
          { text: '❌ Từ chối', callback_data: `reject:${reqId}` },
        ]],
      },
    });
    return json(res, 200, { ok: true, status: 'pending' });
  } catch (err) {
    console.error('notify error:', err);
    return json(res, 500, { error: err.message || 'Lỗi hệ thống.' });
  }
};
