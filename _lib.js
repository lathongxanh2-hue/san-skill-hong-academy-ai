// Shared helpers: Upstash Redis (REST) + Telegram Bot API.
// All secrets come from environment variables only — nothing is hardcoded.
// Required env: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, TELEGRAM_BOT_TOKEN
// Optional env: TELEGRAM_CHAT_ID (defaults to 5213943863 — Hong's Telegram chat, not a secret)

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID || '5213943863';

function redisConfigured() {
  return Boolean(REDIS_URL && REDIS_TOKEN);
}

async function redis(path, options = {}) {
  if (!redisConfigured()) throw new Error('Upstash Redis chưa cấu hình (thiếu UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN).');
  const res = await fetch(REDIS_URL.replace(/\/$/, '') + path, {
    ...options,
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error('Redis lỗi: ' + (data.error || res.status));
  return data;
}

// Upstash REST returns { result: ... } ; GET returns the raw string or null.
async function redisGet(key) {
  const data = await redis('/get/' + encodeURIComponent(key));
  return data.result ?? null;
}

async function redisSet(key, value) {
  const data = await redis('/set/' + encodeURIComponent(key) + '/' + encodeURIComponent(value));
  return data.result;
}

const userKey = (email) => `san50:user:${String(email).trim().toLowerCase()}`;
const reqKey = (id) => `san50:req:${id}`;

async function getUser(email) {
  const raw = await redisGet(userKey(email));
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

async function saveUser(user) {
  user.updatedAt = new Date().toISOString();
  await redisSet(userKey(user.email), JSON.stringify(user));
  return user;
}

async function tgApi(method, body) {
  if (!BOT_TOKEN) throw new Error('Telegram bot chưa cấu hình (thiếu TELEGRAM_BOT_TOKEN).');
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.ok) throw new Error('Telegram lỗi: ' + (data.description || res.status));
  return data.result;
}

function json(res, status, obj) {
  res.status(status).setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(obj));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 10000) req.destroy(); });
    req.on('end', () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { reject(new Error('JSON không hợp lệ.')); }
    });
    req.on('error', reject);
  });
}

module.exports = { redis, redisConfigured, redisGet, redisSet, getUser, saveUser, userKey, reqKey, tgApi, json, readJson, CHAT_ID };
