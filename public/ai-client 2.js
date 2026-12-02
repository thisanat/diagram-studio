/* ตัวเชื่อม AI และการดาวน์โหลด
   แอปเรียก window.claude.use('sample') และ window.claude.use('downloads') ไฟล์นี้ทำให้ทำงานได้ 2 แบบ
   1) แบบมีเซิร์ฟเวอร์: ถ้าเว็บมี /api/status ตอบว่า AI พร้อม (server.js หรือฟังก์ชัน Netlify) จะส่งคำขอไปที่ /api/ai
      API key อยู่ที่เซิร์ฟเวอร์ ผู้ใช้ไม่ต้องใส่อะไร
   2) แบบใส่ key ในแอป: ใช้ได้กับโฮสต์ไฟล์ธรรมดา เช่น Netlify Drop ผู้ใช้แตะป้าย AI มุมขวาบน
      แล้วใส่ API key ของตัวเอง key เก็บไว้ในเครื่องนั้นเท่านั้น (localStorage) แล้วแอปคุยกับ Claude โดยตรง */
(function () {
  const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
  let fileTypes = IMAGE_TYPES; // เซิร์ฟเวอร์ Gemini รับ PDF ได้ด้วย (ได้รายการจาก /api/status)
  let provider = '';
  const KEY = 'diagram-studio-api-key', MODEL_KEY = 'diagram-studio-model';
  const DEFAULT_MODEL = 'claude-opus-5-5';
  const SYSTEM = 'คุณคือผู้ช่วยวาดไดอะแกรมระบบ (Context Diagram, DFD, ER, Flowchart) ' +
    'ตอบกลับเป็น JSON ที่ถูกต้องเพียงก้อนเดียวตามรูปแบบที่คำขอกำหนด ห้ามมีข้อความอื่นนอก JSON และห้ามใส่ ``` ครอบ';

  const store = {
    get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } },
    set(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) { /* ไม่มีที่เก็บ */ } },
  };
  const fail = (code, message) => Object.assign(new Error(message || code), { code });
  // key ที่เซิร์ฟเวอร์ผิด: ถ้าเป็น Gemini บอกชื่อค่าให้ถูก (รหัสที่แอปไม่รู้จักจะแสดงข้อความนี้แทน)
  const serverAuth = () => (provider === 'gemini'
    ? fail('gemini_auth', 'GEMINI_API_KEY ที่เซิร์ฟเวอร์ไม่ถูกต้อง ตรวจค่าในหน้า Environment ของ Render')
    : fail('server_auth'));
  const toBase64 = (blob) => new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
  function parseJson(text) {
    const t = String(text).trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
    try { return JSON.parse(t); } catch (e) { /* ลองตัดเฉพาะส่วนที่เป็นวัตถุ */ }
    const a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { /* ด้านล่าง */ } }
    throw fail('invalid_json');
  }
  async function imagesOf(opts) {
    const out = [];
    for (const b of opts.images || []) {
      if (!fileTypes.includes(b.type)) throw fail('image_rejected');
      out.push({ media_type: b.type, data: await toBase64(b) });
    }
    return out;
  }

  let mode = 'none';
  async function detect() {
    try {
      const r = await fetch('api/status', { cache: 'no-store' });
      if (r.ok && (r.headers.get('content-type') || '').includes('json')) {
        const st = await r.json();
        if (st.ai) {
          provider = st.provider || '';
          if (Array.isArray(st.fileTypes) && st.fileTypes.length) fileTypes = st.fileTypes;
          return 'server';
        }
      }
    } catch (e) { /* ไม่มีเซิร์ฟเวอร์ */ }
    fileTypes = IMAGE_TYPES;
    return store.get(KEY) ? 'browser' : 'none';
  }

  // แบบมีเซิร์ฟเวอร์: server.js ตอบเป็น JSON ส่วนฟังก์ชัน Netlify ส่งข้อความทยอยมา (กันหมดเวลา)
  async function viaServer(prompt, opts) {
    let res;
    try {
      res = await fetch('api/ai', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ prompt, images: await imagesOf(opts) }), signal: opts.signal,
      });
    } catch (e) { throw fail(e && e.name === 'AbortError' ? 'cancelled' : 'network'); }
    const type = res.headers.get('content-type') || '';
    if (type.startsWith('text/plain')) {
      let text;
      try { text = await res.text(); } catch (e) { throw fail(e && e.name === 'AbortError' ? 'cancelled' : 'network'); }
      const m = text.match(/\u0000ERROR:(\w+)/);
      if (m) throw (m[1] === 'auth' ? serverAuth() : fail(m[1]));
      if (!text.trim()) throw fail('empty_completion');
      return parseJson(text);
    }
    const out = await res.json().catch(() => ({ error: { code: res.status === 504 ? 'timeout' : 'server' } }));
    if (out.error) throw (out.error.code === 'auth' ? serverAuth() : fail(out.error.code, out.error.message));
    return out.json;
  }

  // แบบใส่ key ในแอป: คุยกับ Claude โดยตรงจากเบราว์เซอร์
  let sdk = null;
  async function viaBrowser(prompt, opts) {
    if (!sdk) sdk = (await import('./vendor/anthropic-sdk.mjs')).default;
    const client = new sdk({ apiKey: store.get(KEY), dangerouslyAllowBrowser: true });
    const content = (await imagesOf(opts)).map((i) => ({ type: 'image', source: { type: 'base64', ...i } }));
    content.push({ type: 'text', text: prompt });
    try {
      const msg = await client.beta.messages.stream({
        model: store.get(MODEL_KEY) || DEFAULT_MODEL,
        max_tokens: 32000,
        output_config: { effort: 'medium' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: SYSTEM,
        messages: [{ role: 'user', content }],
      }, { signal: opts.signal }).finalMessage();
      if (msg.stop_reason === 'refusal') throw fail('refused');
      const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
      if (!text.trim()) throw fail('empty_completion');
      return parseJson(text);
    } catch (e) {
      if (e.code && !(e instanceof sdk.APIError)) throw e;
      if (e instanceof sdk.APIUserAbortError) throw fail('cancelled');
      if (e instanceof sdk.AuthenticationError) throw fail('auth');
      if (e instanceof sdk.RateLimitError) throw fail('rate_limited');
      if (e instanceof sdk.BadRequestError) throw fail('bad_request', e.message);
      if (e instanceof sdk.APIConnectionError) throw fail('network');
      if (e instanceof sdk.APIError) throw fail('server', e.message);
      throw e;
    }
  }

  // หน้าต่างใส่ API key (แตะป้าย AI มุมขวาบน)
  function keyDialog() {
    if (mode === 'server') return;
    let dlg = document.getElementById('aiKeyDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'aiKeyDlg';
      dlg.innerHTML = `<form method="dialog" class="keyf">
        <h3>ตั้งค่า AI</h3>
        <p>ใส่ API key ของ Claude (ขึ้นต้นด้วย sk-ant-) สร้างได้ที่ platform.claude.com<br>
        key จะเก็บไว้ในอุปกรณ์นี้เท่านั้น ไม่ถูกส่งไปที่อื่นนอกจาก Claude</p>
        <label>API key<input id="akKey" type="password" autocomplete="off" spellcheck="false" placeholder="sk-ant-..."></label>
        <label>โมเดล<select id="akModel">
          <option value="claude-opus-5-5">Claude Opus 5.5 (แนะนำ)</option>
          <option value="claude-sonnet-5-5">Claude Sonnet 5.5 (ถูกกว่า)</option>
        </select></label>
        <div class="row"><button value="clear" class="btn">ลบ key</button><span style="flex:1"></span>
        <button value="cancel" class="btn">ยกเลิก</button><button value="save" class="btn pri">บันทึก</button></div>
      </form>`;
      document.body.appendChild(dlg);
      dlg.addEventListener('close', () => {
        if (dlg.returnValue === 'save') store.set(KEY, dlg.querySelector('#akKey').value.trim());
        else if (dlg.returnValue === 'clear') store.set(KEY, '');
        else return;
        store.set(MODEL_KEY, dlg.querySelector('#akModel').value);
        location.reload();
      });
    }
    dlg.querySelector('#akKey').value = store.get(KEY);
    dlg.querySelector('#akModel').value = store.get(MODEL_KEY) || DEFAULT_MODEL;
    dlg.showModal();
  }
  document.addEventListener('DOMContentLoaded', () => {
    const pill = document.getElementById('aiState');
    if (!pill) return;
    pill.setAttribute('role', 'button'); pill.tabIndex = 0; pill.title = 'แตะเพื่อตั้งค่า AI';
    pill.addEventListener('click', keyDialog);
    pill.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); keyDialog(); } });
  });

  const downloadsApi = {
    async save({ filename, data }) {
      const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data]));
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    },
  };

  window.claude = {
    async use(name) {
      if (name === 'downloads') return downloadsApi;
      if (name !== 'sample') throw fail('unknown_capability');
      mode = await detect();
      if (mode === 'none') throw fail('not_granted');
      return {
        async limits() { return { images: { mediaTypes: fileTypes, maxCount: 4 } }; },
        json: (prompt, opts = {}) => (mode === 'server' ? viaServer : viaBrowser)(prompt, opts),
      };
    },
  };
})();
