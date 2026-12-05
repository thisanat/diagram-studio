// เซิร์ฟเวอร์ของสตูดิโอไดอะแกรม
// - เสิร์ฟไฟล์หน้าเว็บในโฟลเดอร์ public/
// - รับคำขอ AI ที่ /api/ai แล้วส่งต่อให้ Google Gemini ด้วย API key ที่เก็บไว้ฝั่งเซิร์ฟเวอร์ (ผู้ใช้มองไม่เห็น key)
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(here, 'public');

// อ่านไฟล์ .env (ถ้ามี) แบบง่ายๆ โดยไม่ต้องติดตั้งแพ็กเกจเพิ่ม
try {
  const env = await fs.readFile(path.join(here, '.env'), 'utf8');
  for (const line of env.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
} catch { /* ไม่มีไฟล์ .env ก็ใช้ค่าจาก environment ของเครื่อง */ }

const PORT = Number(process.env.PORT) || 3000;
// ใช้ Google Gemini (ฟรี) ขอ key ได้ที่ https://aistudio.google.com/apikey
const KEY = (process.env.GEMINI_API_KEY || '').trim();
const AI_ON = Boolean(KEY);
// ถ้าโมเดลแรกใช้ไม่ได้หรือโควตาฟรีหมด จะลองโมเดลถัดไปให้อัตโนมัติ
const PREFERRED = [...new Set([process.env.GEMINI_MODEL, 'gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-2.0-flash']
  .filter(Boolean).map((m) => m.trim().replace(/^models\//, '')))];
const MODEL = PREFERRED[0];
const API = process.env.GEMINI_API_BASE || 'https://generativelanguage.googleapis.com/v1beta';
const FILE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'application/pdf'];

const SYSTEM = 'คุณคือผู้ช่วยวาดไดอะแกรมระบบ (Context Diagram, DFD, ER, Flowchart) ' +
  'ตอบกลับเป็น JSON ที่ถูกต้องเพียงก้อนเดียวตามรูปแบบที่คำขอกำหนด ห้ามมีข้อความอื่นนอก JSON และห้ามใส่ ``` ครอบ';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon',
};

function send(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, { 'content-type': type });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

function readBody(req, limit = 30 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(Object.assign(new Error('too large'), { code: 'prompt_too_large' })); req.destroy(); }
      else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// ดึง JSON ออกจากคำตอบ แม้ AI จะเผลอใส่ข้อความหรือ ``` มาด้วย
function parseJson(text) {
  const t = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  try { return JSON.parse(t); } catch { /* ลองตัดเฉพาะส่วนที่เป็นวัตถุ */ }
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch { /* ด้านล่าง */ } }
  return undefined;
}

// ถามรายชื่อโมเดลที่ key นี้ใช้ได้จริง (เก็บไว้ 1 ชั่วโมง) เพื่อไม่ให้ล้มเพราะชื่อโมเดลถูกเลิกใช้
let modelCache = { at: 0, list: null };
async function getModels() {
  if (modelCache.list && Date.now() - modelCache.at < 3600e3) return modelCache.list;
  let avail = [];
  try {
    const r = await fetch(`${API}/models?pageSize=1000`, { headers: { 'x-goog-api-key': KEY } });
    const out = await r.json().catch(() => ({}));
    avail = (out.models || [])
      .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
      .map((m) => String(m.name).replace(/^models\//, ''))
      .filter((n) => /flash/i.test(n) && !/(tts|image|live|audio|embed|vision|thinking-exp|native|computer)/i.test(n));
  } catch (e) { console.error('ดึงรายชื่อโมเดลไม่ได้:', e.message); }
  let list;
  if (avail.length) {
    const ver = (n) => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || 0);
    const rest = avail.filter((n) => !PREFERRED.includes(n))
      .sort((a, b) => (/preview|exp/.test(a) - /preview|exp/.test(b)) || (/lite/.test(a) - /lite/.test(b)) || ver(b) - ver(a));
    list = [...PREFERRED.filter((n) => avail.includes(n)), ...rest].slice(0, 6);
    if (process.env.GEMINI_MODEL && !list.includes(MODEL)) list.unshift(MODEL);
    modelCache = { at: Date.now(), list };
  } else list = PREFERRED; // ถามไม่ได้ ใช้รายชื่อที่ตั้งไว้
  return list;
}

// แปลข้อผิดพลาดจาก Gemini เป็นภาษาไทยที่อ่านเข้าใจ
function thaiError(r) {
  const m = String(r.message || ''), s = r.status;
  if (r.network) return 'เซิร์ฟเวอร์ติดต่อ Google Gemini ไม่ได้ (' + m + ')';
  if (s === 429) return /per ?day|PerDay|daily/i.test(m) ? 'โควตาฟรีของ Gemini วันนี้หมดแล้ว ลองใหม่พรุ่งนี้' : 'ใช้งาน Gemini ถี่เกินไป รอประมาณ 1 นาทีแล้วลองใหม่';
  if (s === 503 || s === 500) return 'Gemini มีผู้ใช้เยอะ ระบบไม่ว่างชั่วคราว รอสักครู่แล้วลองใหม่';
  if (s === 404) return 'ไม่พบโมเดล Gemini ที่ใช้ได้ (' + m + ')';
  if (s === 504 || r.timeout) return 'Gemini ใช้เวลานานเกินไป ลองแนบภาพให้น้อยลงหรือกดใหม่';
  if (/location|region|country/i.test(m)) return 'Gemini แบบฟรียังไม่เปิดให้ใช้ในพื้นที่ของเซิร์ฟเวอร์นี้ (' + m + ')';
  return 'Gemini ตอบกลับว่า: ' + (m || ('รหัส ' + s));
}
const isKeyError = (r) => r.status === 401 || r.status === 403 || (r.status === 400 && /api key/i.test(r.message || ''));
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

// เรียก Gemini หนึ่งโมเดล คืนค่า { text } หรือ { status, message }
async function callGemini(model, body, signal) {
  let r;
  try {
    r = await fetch(`${API}/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', signal: AbortSignal.any ? AbortSignal.any([signal, AbortSignal.timeout(170e3)]) : signal,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY },
      body: JSON.stringify(body),
    });
  } catch (e) {
    if (signal.aborted) throw e;
    return e.name === 'TimeoutError' ? { status: 504, timeout: true, message: 'timeout' } : { network: true, status: 502, message: String(e.cause?.code || e.message || e) };
  }
  const out = await r.json().catch(() => ({}));
  if (!r.ok) return { status: r.status, message: out.error?.message || r.statusText };
  if (out.promptFeedback?.blockReason) return { refused: true };
  const cand = out.candidates?.[0];
  if (cand?.finishReason === 'SAFETY' || cand?.finishReason === 'PROHIBITED_CONTENT') return { refused: true };
  const text = (cand?.content?.parts || []).filter((p) => p.text && !p.thought).map((p) => p.text).join('');
  return { text, finish: cand?.finishReason };
}

// ลองทีละโมเดล: ระบบไม่ว่าง (503) ลองซ้ำ 1 ครั้ง, โควตาหมด/ไม่พบโมเดล ข้ามไปโมเดลถัดไป
// จำโมเดลที่ใช้ได้ล่าสุดไว้ลองก่อน และพักโมเดลที่โควตาหมด/ใช้ไม่ได้ไว้ 30 นาที จะได้ตอบเร็วขึ้น
let goodModel = null;
const benched = new Map();
async function askGemini(body, signal) {
  const all = await getModels(), now = Date.now();
  const ok = all.filter((m) => !(benched.get(m) > now)), rest = all.filter((m) => benched.get(m) > now);
  const models = [...new Set([goodModel, ...ok, ...rest].filter((m) => m && all.includes(m)))];
  let last = { status: 502, message: 'no model' };
  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const r = await callGemini(model, body, signal);
      if (r.refused || r.text !== undefined) {
        if (r.text !== undefined && !r.text.trim()) { last = { empty: true, status: 200 }; break; }
        goodModel = model; benched.delete(model);
        return { ...r, model };
      }
      last = r;
      console.error(`Gemini ${model} (ครั้งที่ ${attempt + 1}): ${r.status} ${r.message}`);
      if (isKeyError(r)) return r;
      // ค่า maxOutputTokens สูงเกินสำหรับโมเดลนี้ ลองใหม่โดยไม่กำหนด
      if (r.status === 400 && /max.?output|token/i.test(r.message) && body.generationConfig.maxOutputTokens) {
        body = { ...body, generationConfig: { ...body.generationConfig } }; delete body.generationConfig.maxOutputTokens; continue;
      }
      if ((r.status === 503 || r.status === 500 || r.network) && attempt === 0) { await wait(1500); continue; }
      if (r.status === 429 || r.status === 404 || r.status === 400) { benched.set(model, Date.now() + 30 * 60e3); if (goodModel === model) goodModel = null; }
      break;
    }
  }
  return last;
}

async function handleAi(req, res) {
  if (!AI_ON) return send(res, 503, { error: { code: 'not_granted' } });
  let input;
  try { input = JSON.parse(await readBody(req)); } catch (e) {
    return send(res, 400, { error: { code: e.code || 'bad_request' } });
  }
  const prompt = String(input.prompt || '');
  if (!prompt) return send(res, 400, { error: { code: 'bad_request' } });
  const parts = [];
  for (const f of (input.images || []).slice(0, 4)) {
    if (!FILE_TYPES.includes(f.media_type)) return send(res, 400, { error: { code: 'image_rejected' } });
    parts.push({ inline_data: { mime_type: f.media_type, data: f.data } });
  }
  parts.push({ text: prompt });
  const body = {
    system_instruction: { parts: [{ text: SYSTEM }] },
    contents: [{ role: 'user', parts }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.4, maxOutputTokens: 32768 },
  };

  // ผู้ใช้กด "หยุด" หรือปิดหน้า ให้ยกเลิกคำขอไปด้วย
  const ctl = new AbortController();
  res.on('close', () => { if (!res.writableEnded) ctl.abort(); });

  let r;
  try { r = await askGemini(body, ctl.signal); } catch (e) {
    if (ctl.signal.aborted) return;
    console.error(e);
    return send(res, 502, { error: { code: 'gemini_error', message: 'เซิร์ฟเวอร์ขัดข้อง: ' + (e.message || e) } });
  }
  if (r.refused) return send(res, 200, { error: { code: 'refused' } });
  if (r.empty) return send(res, 200, { error: { code: 'empty_completion' } });
  if (r.text !== undefined) {
    const json = parseJson(r.text);
    if (json === undefined) {
      console.error(`Gemini ${r.model}: อ่าน JSON ไม่ได้ (finish=${r.finish}) ${r.text.slice(0, 300)}`);
      return send(res, 200, { error: { code: r.finish === 'MAX_TOKENS' ? 'gemini_error' : 'invalid_json', message: 'คำตอบยาวเกินไปจนถูกตัด ลองแบ่งระบบให้เล็กลง' } });
    }
    return send(res, 200, { json });
  }
  if (isKeyError(r)) return send(res, 401, { error: { code: 'auth' } });
  return send(res, r.status === 429 ? 429 : 502, { error: { code: 'gemini_error', message: thaiError(r) } });
}

// เปิด /api/check ในเบราว์เซอร์เพื่อทดสอบว่า key และโมเดลใช้ได้หรือไม่
async function handleCheck(res) {
  const lines = [];
  if (!AI_ON) return send(res, 200, 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Environment ของ Render', 'text/plain; charset=utf-8');
  lines.push('GEMINI_API_KEY: ตั้งค่าแล้ว (ขึ้นต้นด้วย ' + KEY.slice(0, 4) + '…, ยาว ' + KEY.length + ' ตัวอักษร)');
  modelCache = { at: 0, list: null };
  const models = await getModels();
  lines.push('โมเดลที่จะใช้ตามลำดับ: ' + models.join(', '));
  const r = await askGemini({ contents: [{ role: 'user', parts: [{ text: 'ตอบเป็น JSON {"ok":true}' }] }],
    generationConfig: { responseMimeType: 'application/json' } }, new AbortController().signal);
  if (r.text !== undefined) lines.push('ผลทดสอบ: ใช้งานได้ ✓ (โมเดล ' + r.model + ')');
  else if (isKeyError(r)) lines.push('ผลทดสอบ: key ไม่ถูกต้อง ลองสร้าง key ใหม่ที่ aistudio.google.com/apikey แล้ววางใหม่ใน Render (ระวังช่องว่างหน้า/หลัง)');
  else lines.push('ผลทดสอบ: ไม่ผ่าน · ' + thaiError(r) + '\nรายละเอียด: ' + r.status + ' ' + (r.message || ''));
  send(res, 200, lines.join('\n'), 'text/plain; charset=utf-8');
}

async function handleStatic(req, res) {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(PUBLIC, p));
  if (!file.startsWith(PUBLIC + path.sep)) return send(res, 403, 'Forbidden', 'text/plain');
  try {
    const data = await fs.readFile(file);
    send(res, 200, data, TYPES[path.extname(file)] || 'application/octet-stream');
  } catch {
    send(res, 404, 'Not found', 'text/plain');
  }
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/status') return send(res, 200, { ai: AI_ON, model: MODEL, provider: 'gemini', fileTypes: FILE_TYPES });
  if (url.pathname === '/api/ai' && req.method === 'POST') return handleAi(req, res);
  if (url.pathname === '/api/check') return handleCheck(res).catch((e) => send(res, 500, String(e), 'text/plain; charset=utf-8'));
  if (req.method === 'GET' || req.method === 'HEAD') return handleStatic(req, res);
  send(res, 405, 'Method not allowed', 'text/plain');
}).listen(PORT, () => {
  console.log(`สตูดิโอไดอะแกรม พร้อมใช้งานที่ http://localhost:${PORT}`);
  console.log(AI_ON ? `AI: เปิด (Gemini, โมเดลหลัก ${MODEL}) ทดสอบได้ที่ /api/check` : 'AI: ปิด (ยังไม่ได้ตั้งค่า GEMINI_API_KEY) วาดเองได้ตามปกติ');
});
