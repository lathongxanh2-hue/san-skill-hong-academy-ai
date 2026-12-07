// POST /api/telegram — webhook Telegram (đặt webhook trỏ về URL này).
// Nhận callback_query khi Hồng bấm Duyệt / Từ chối trong Telegram.
// Chỉ chấp nhận nút bấm từ đúng chat của Hồng (TELEGRAM_CHAT_ID, mặc định
// 5213943863); người khác bấm sẽ bị từ chối.
const { getUser, saveUser, redisGet, reqKey, tgApi, json, readJson, CHAT_ID } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return json(res, 200, { ok: true });
  try {
    const body = await readJson(req);

    // Tin /start gửi tới bot (chỉ Hồng): hướng dẫn ngắn.
    if (body.message && body.message.text && String(body.message.text).trim() === '/start') {
      const fromId = String(body.message.from.id);
      if (fromId === String(CHAT_ID)) {
        await tgApi('sendMessage', {
          chat_id: CHAT_ID,
          text: 'Chào Hồng! Bot duyệt Sàn Skill HỒNG ACADEMY AI đã sẵn sàng.\n\nKhi khách bấm "Tôi đã mời cà phê" trên trang, bot sẽ gửi tin kèm nút Duyệt / Từ chối. Hồng bấm Duyệt là skill tự mở cho khách đó.',
        });
      }
      return json(res, 200, { ok: true });
    }

    const cb = body.callback_query;
    if (!cb) return json(res, 200, { ok: true });

    const fromId = String(cb.from.id);
    if (fromId !== String(CHAT_ID)) {
      await tgApi('answerCallbackQuery', { callback_query_id: cb.id, text: 'Chỉ Hồng mới duyệt được.', show_alert: true });
      return json(res, 200, { ok: true });
    }

    const data = String(cb.data || '');
    const [action, reqId] = data.split(':');
    if ((action !== 'approve' && action !== 'reject') || !reqId) {
      return json(res, 200, { ok: true });
    }
    const email = await redisGet(reqKey(reqId));
    if (!email) {
      await tgApi('answerCallbackQuery', { callback_query_id: cb.id, text: 'Yêu cầu này đã hết hạn hoặc không tìm thấy.', show_alert: true });
      return json(res, 200, { ok: true });
    }
    const user = (await getUser(email)) || { name: '', phone: '', email, amount: 0 };
    user.status = action === 'approve' ? 'approved' : 'rejected';
    await saveUser(user);

    const verdict = action === 'approve'
      ? `✅ ĐÃ DUYỆT — ${user.name} (${user.email}) đã mở trọn bộ 50 skill.`
      : `❌ ĐÃ TỪ CHỐI — ${user.name} (${user.email}). Khách cần liên hệ Zalo 0396989814.`;
    try {
      await tgApi('editMessageText', {
        chat_id: CHAT_ID,
        message_id: cb.message.message_id,
        text: (cb.message.text || '') + '\n\n' + verdict,
      });
    } catch { /* tin đã sửa rồi thì bỏ qua */ }
    await tgApi('answerCallbackQuery', { callback_query_id: cb.id, text: action === 'approve' ? 'Đã mở 50 skill cho khách.' : 'Đã từ chối.' });
    return json(res, 200, { ok: true });
  } catch (err) {
    console.error('telegram webhook error:', err);
    return json(res, 200, { ok: true }); // luôn trả 200 để Telegram không gửi lại liên tục
  }
};
