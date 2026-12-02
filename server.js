// เซิร์ฟเวอร์ของสตูดิโอไดอะแกรม
// - เสิร์ฟไฟล์หน้าเว็บในโฟลเดอร์ public/
// - รับคำขอ AI ที่ /api/ai แล้วส่งต่อให้ Claude ด้วย API key ที่เก็บไว้ฝั่งเซิร์ฟเวอร์ (ผู้ใช้มองไม่เห็น key)
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';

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
const MODEL = process.env.CLAUDE_MODEL || 'claude-opus-5-5';
const EFFORT = process.env.CLAUDE_EFFORT || 'medium';
const AI_ON = Boolean(process.env.ANTHROPIC_API_KEY);
const client = AI_ON ? new Anthropic() : null;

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

async function handleAi(req, res) {
  if (!AI_ON) return send(res, 503, { error: { code: 'not_granted' } });
  let input;
  try { input = JSON.parse(await readBody(req)); } catch (e) {
    return send(res, 400, { error: { code: e.code || 'bad_request' } });
  }
  const prompt = String(input.prompt || '');
  if (!prompt) return send(res, 400, { error: { code: 'bad_request' } });
  const content = [];
  for (const img of (input.images || []).slice(0, 4)) {
    content.push({ type: 'image', source: { type: 'base64', media_type: img.media_type, data: img.data } });
  }
  content.push({ type: 'text', text: prompt });

  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 32000,
    output_config: { effort: EFFORT },
    // ถ้าโมเดลหลักปฏิเสธคำขอ ให้ระบบส่งต่อไปโมเดลสำรองให้อัตโนมัติ
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: SYSTEM,
    messages: [{ role: 'user', content }],
  });
  // ผู้ใช้กด "หยุด" หรือปิดหน้า ให้ยกเลิกคำขอไปด้วย
  res.on('close', () => { if (!res.writableEnded) stream.abort(); });

  try {
    const msg = await stream.finalMessage();
    if (msg.stop_reason === 'refusal') return send(res, 200, { error: { code: 'refused' } });
    const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
    if (!text.trim()) return send(res, 200, { error: { code: 'empty_completion' } });
    const json = parseJson(text);
    if (json === undefined) return send(res, 200, { error: { code: 'invalid_json' } });
    return send(res, 200, { json });
  } catch (e) {
    if (e instanceof Anthropic.APIUserAbortError) return;
    if (e instanceof Anthropic.AuthenticationError) return send(res, 401, { error: { code: 'auth' } });
    if (e instanceof Anthropic.RateLimitError) return send(res, 429, { error: { code: 'rate_limited' } });
    if (e instanceof Anthropic.BadRequestError) return send(res, 400, { error: { code: 'bad_request', message: e.message } });
    if (e instanceof Anthropic.APIError) return send(res, 502, { error: { code: 'server', message: e.message } });
    console.error(e);
    return send(res, 500, { error: { code: 'server' } });
  }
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
  if (url.pathname === '/api/status') return send(res, 200, { ai: AI_ON, model: MODEL });
  if (url.pathname === '/api/ai' && req.method === 'POST') return handleAi(req, res);
  if (req.method === 'GET' || req.method === 'HEAD') return handleStatic(req, res);
  send(res, 405, 'Method not allowed', 'text/plain');
}).listen(PORT, () => {
  console.log(`สตูดิโอไดอะแกรม พร้อมใช้งานที่ http://localhost:${PORT}`);
  console.log(AI_ON ? `AI: เปิด (โมเดล ${MODEL})` : 'AI: ปิด (ยังไม่ได้ตั้งค่า ANTHROPIC_API_KEY ในไฟล์ .env) วาดเองได้ตามปกติ');
});
