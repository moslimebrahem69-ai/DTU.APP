import handler from '../api/chat.js';

function mockRes() {
  return {
    statusCode: 0, headers: {}, body: null,
    setHeader(k, v) { this.headers[k] = v; },
    status(c) { this.statusCode = c; return this; },
    json(o) { this.body = o; return this; },
    end() { return this; },
  };
}

const calls = [];
function stubFetch(kind) {
  global.fetch = async (url, opts) => {
    calls.push({ url: String(url), body: opts?.body ? JSON.parse(opts.body) : null, headers: opts?.headers });
    if (kind === 'first404') {
      if (String(url).includes('gemini-3.8-flash')) return { ok: false, status: 404, json: async () => ({ error: { message: 'models/gemini-3.8-flash is not found' } }) };
      return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: 'إجابة من الموديل البديل' }] } }] }) };
    }
    if (kind === 'badkey') return { ok: false, status: 400, json: async () => ({ error: { message: 'API key not valid. Please pass a valid API key.' } }) };
    return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ thought: true, text: 'تفكير داخلي' }, { text: 'أهلاً، إجابة تجريبية' }] } }] }) };
  };
}

const req = (over = {}) => ({ method: 'POST', headers: { 'x-forwarded-for': '1.2.3.4' }, body: { message: 'إيه البرامج في الجامعة؟', history: [{ role: 'user', content: 'سؤال قديم' }, { role: 'assistant', content: 'رد قديم' }], mode: 'chat', subject: 'عام', lang: 'ar' }, socket: {}, ...over });

let pass = 0, fail = 0;
const check = (name, cond, extra) => { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra ?? ''); } };

// 1. no key
delete process.env.GEMINI_API_KEY; delete process.env.GROQ_API_KEY;
let res = mockRes(); await handler(req(), res);
check('no key -> 503', res.statusCode === 503 && res.body.code === 'no_key', JSON.stringify(res.body));

// 2. happy path
process.env.GEMINI_API_KEY = 'test-key';
stubFetch('ok'); calls.length = 0;
res = mockRes(); await handler(req(), res);
check('happy -> 200', res.statusCode === 200 && res.body.ok === true, JSON.stringify(res.body));
check('thought parts dropped', res.body.text === 'أهلاً، إجابة تجريبية', res.body.text);
check('history mapped', calls[0].body.contents.length === 3 && calls[0].body.contents[1].role === 'model', JSON.stringify(calls[0].body.contents));
check('system prompt present', calls[0].body.systemInstruction.parts[0].text.includes('جامعة الدلتا'), 'no uni facts');
check('key in header not url', calls[0].headers['x-goog-api-key'] === 'test-key' && !calls[0].url.includes('test-key'));
check('model used', res.body.model === 'gemini-3.8-flash');

// 3. fallback on 404
stubFetch('first404'); calls.length = 0;
res = mockRes(); await handler(req(), res);
check('404 falls back to next model', res.statusCode === 200 && calls.length === 2 && res.body.model === 'gemini-3.7-flash', JSON.stringify({ calls: calls.map(c => c.url.split('/models/')[1]), body: res.body }));

// 4. bad key
stubFetch('badkey');
res = mockRes(); await handler(req(), res);
check('bad key -> 502 with arabic msg', res.statusCode === 502 && res.body.code === 'bad_key' && /مفتاح/.test(res.body.message), JSON.stringify(res.body));

// 5. method
res = mockRes(); await handler(req({ method: 'GET' }), res);
check('GET -> 405', res.statusCode === 405);

// 6. empty message
res = mockRes(); await handler(req({ body: { message: '   ' } }), res);
check('empty message -> 400', res.statusCode === 400);

// 7. too long
res = mockRes(); await handler(req({ body: { message: 'x'.repeat(4001) } }), res);
check('long message -> 400 too_long', res.statusCode === 400 && res.body.code === 'too_long');

// 8. rate limit
stubFetch('ok');
let last;
for (let i = 0; i < 33; i++) { last = mockRes(); await handler(req({ headers: { 'x-forwarded-for': '9.9.9.9' } }), last); }
check('rate limit 429', last.statusCode === 429, String(last.statusCode));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
