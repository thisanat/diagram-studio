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
const MODELS = [...new Set([process.env.GEMINI_MODEL, 'gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.5-flash-lite']
  .filter(Boolean).map((m) => m.trim()))];
const MODEL = MODELS[0];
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

// เรียก Gemini หนึ่งโมเดล คืนค่า { text } หรือ { status, message }
async function callGemini(model, body, signal) {
  const r = await fetch(`${API}/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST', signal,
    headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY },
    body: JSON.stringify(body),
  });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) return { status: r.status, message: out.error?.message || r.statusText };
  if (out.promptFeedback?.blockReason) return { refused: true };
  const cand = out.candidates?.[0];
  if (cand?.finishReason === 'SAFETY' || cand?.finishReason === 'PROHIBITED_CONTENT') return { refused: true };
  const text = (cand?.content?.parts || []).filter((p) => p.text && !p.thought).map((p) => p.text).join('');
  return { text };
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

  let last = { status: 502, message: '' };
  for (const model of MODELS) {
    let r;
    try { r = await callGemini(model, body, ctl.signal); } catch (e) {
      if (ctl.signal.aborted) return;
      console.error(e);
      last = { status: 502, message: String(e.message || e) };
      continue;
    }
    if (r.refused) return send(res, 200, { error: { code: 'refused' } });
    if (r.text !== undefined) {
      if (!r.text.trim()) { last = { status: 200, empty: true }; continue; }
      const json = parseJson(r.text);
      if (json === undefined) return send(res, 200, { error: { code: 'invalid_json' } });
      return send(res, 200, { json });
    }
    last = r;
    console.error(`Gemini ${model}: ${r.status} ${r.message}`);
    // key ผิด หรือคำขอผิด ไม่ต้องลองโมเดลอื่น
    if (r.status === 400 && /api key/i.test(r.message)) break;
    if (r.status === 401 || r.status === 403) break;
    if (r.status === 400) break;
  }
  if (last.empty) return send(res, 200, { error: { code: 'empty_completion' } });
  const s = last.status;
  if (s === 401 || s === 403 || (s === 400 && /api key/i.test(last.message))) return send(res, 401, { error: { code: 'auth' } });
  if (s === 429) return send(res, 429, { error: { code: 'rate_limited' } });
  if (s === 400) return send(res, 400, { error: { code: 'bad_request', message: last.message } });
  return send(res, 502, { error: { code: 'server', message: last.message } });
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
  if (req.method === 'GET' || req.method === 'HEAD') return handleStatic(req, res);
  send(res, 405, 'Method not allowed', 'text/plain');
}).listen(PORT, () => {
  console.log(`สตูดิโอไดอะแกรม พร้อมใช้งานที่ http://localhost:${PORT}`);
  console.log(AI_ON ? `AI: เปิด (Gemini ${MODELS.join(' > ')})` : 'AI: ปิด (ยังไม่ได้ตั้งค่า GEMINI_API_KEY) วาดเองได้ตามปกติ');
});
