// The "counter" of Bahasa Drill: keeps the scores of a crew and tells the others when you overtake them.
// One Durable Object per crew, plus '#index' for the push key and the daily limit on new crews.
import { b64, newVapid, send } from './push.js';
const ORIGINS = ['https://almondboy666.github.io', 'https://appassets.androidplatform.net'];
const SITE = 'https://almondboy666.github.io/bahasa-drill/';
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', MAX_PLAYERS = 12, NEW_PER_DAY = 25, NEWS_PER_DAY = 3;
const FIELDS = { lessons: 500, words: 5000, sentences: 5000, grammar: 5000, points: 200000 };
const PUSH_HOSTS = /^(web\.push\.apple\.com|[\w-]+\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[\w.-]+\.notify\.windows\.com)$/;
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
const fail = (error, status = 400) => json({ error }, status);
const hash = async s => b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))];
const local = () => Date.now() / 864e5 + 1 / 24;              // days, Dutch winter time
const week = () => Math.floor((Math.floor(local()) + 3) / 7); // starts on Monday
const cleanName = s => String(s || '').normalize('NFC').replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16);

export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin') || '', cors = { 'Access-Control-Allow-Origin': ORIGINS.includes(o) ? o : ORIGINS[0], 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, GET', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
    const out = r => { const h = new Headers(r.headers); for (const k in cors) h.set(k, cors[k]); return new Response(r.body, { status: r.status, headers: h }) };
    if (req.method === 'OPTIONS') return out(new Response(null, { status: 204 }));
    const path = new URL(req.url).pathname, crew = n => env.CREW.get(env.CREW.idFromName(n));
    const ask = (n, p, b) => crew(n).fetch('https://crew' + p, { method: 'POST', body: JSON.stringify(b) });
    try {
      if (req.method === 'GET') return out(path === '/key' ? await ask('#index', '/key', {}) : json({ ok: true, app: 'Bahasa Drill' }));
      if (req.method !== 'POST') return out(fail('method', 405));
      const text = await req.text(); if (text.length > (path === '/progress' ? 160000 : 4000)) return out(fail('too big', 413));
      let b; try { b = JSON.parse(text) } catch { return out(fail('json')) }
      if (!b || typeof b !== 'object') return out(fail('json'));
      if (path === '/create') {
        if (!cleanName(b.name)) return out(fail('name'));
        const may = await ask('#index', '/count', {}); if (!may.ok) return out(may);
        const code = rnd(8).map(x => ABC[x % ABC.length]).join('');
        return out(await ask(code, '/create', { code, name: b.name }));
      }
      const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length !== 8 || !['/join', '/sync', '/news', '/push', '/leave', '/progress'].includes(path)) return out(fail('not found', 404));
      return out(await ask(code, path, b));
    } catch (e) { console.error(e); return out(fail('server', 500)) }
  }
};

export class Crew {
  constructor(ctx, env) { this.ctx = ctx; this.s = ctx.storage; this.env = env }
  async fetch(req) {
    const path = new URL(req.url).pathname, b = await req.json();
    if (path === '/key' || path === '/vapid') {
      // one shared promise, so two requests at once can never make two keys
      const v = await (this.key ??= (async () => { let k = await this.s.get('vapid'); if (!k) { k = await newVapid(); await this.s.put('vapid', k) } return k })());
      return json(path === '/key' ? { key: v.pub } : v);
    }
    if (path === '/count') {
      const d = Math.floor(local()), c = await this.s.get('new') || {}; if (c.d !== d) { c.d = d; c.n = 0 }
      if (c.n >= NEW_PER_DAY) return fail('Too many new crews today. Try again tomorrow.', 429);
      c.n++; await this.s.put('new', c); return json({});
    }
    let g = await this.s.get('g');
    if (path === '/create') { if (g) return fail('try again', 409); g = { code: b.code, players: {} }; return this.add(g, cleanName(b.name)) }
    if (!g) return fail('This crew code does not exist.', 404);
    if (path === '/join') {
      const name = cleanName(b.name); if (!name) return fail('name');
      const p = Object.values(g.players).find(x => x.name.toLowerCase() === name.toLowerCase());
      if (p && !b.mine) return json({ taken: p.name }, 409);
      if (!p && Object.keys(g.players).length >= MAX_PLAYERS) return fail('This crew is full.', 409);
      return this.add(g, name, p);
    }
    const h = await hash(String(b.token || '')), id = Object.keys(g.players).find(k => g.players[k].tokens.includes(h)), p = g.players[id];
    if (!p) return fail('You are no longer in this crew.', 403);
    if (path === '/progress') {
      // One saved journey per player. v counts the versions: whoever is behind gets the newest one first and merges.
      const key = 'progress:' + id, now = await this.s.get(key) || { v: 0, data: null };
      if (b.v !== now.v) return json(now);
      if (!b.data) return json({ v: now.v });
      if (typeof b.data !== 'object' || Array.isArray(b.data)) return fail('data');
      await this.s.put(key, { v: now.v + 1, data: b.data }); return json({ v: now.v + 1 });
    }
    if (path === '/leave') {
      await this.s.delete('progress:' + id);
      delete g.players[id]; if (Object.keys(g.players).length) await this.s.put('g', g); else await this.s.deleteAll();
      return json({ left: true });
    }
    if (path === '/push') {
      const s = b.sub; let host = ''; try { const u = new URL(s.endpoint); if (u.protocol === 'https:') host = u.hostname } catch { }
      if (!PUSH_HOSTS.test(host) || s.endpoint.length > 1000 || !/^[\w-]{80,100}$/.test(s.p256dh || '') || !/^[\w-]{16,40}$/.test(s.auth || '')) return fail('subscription');
      p.subs = [...p.subs.filter(x => x.endpoint !== s.endpoint), { endpoint: s.endpoint, p256dh: s.p256dh, auth: s.auth }].slice(-3);
      await this.s.put('g', g); return json({ ok: true });
    }
    if (path === '/news') { const after = Number(b.after) || 0; return json({ news: p.news.filter(n => n.t > after) }) }
    // sync: keep the best of every device, count this week, tell the others
    const old = p.score.points, w = week(), jobs = [];
    if (p.week !== w) { p.week = w; p.base = p.fresh ? 0 : old }
    for (const f in FIELDS) { const v = Math.floor(Number(b.score && b.score[f])); if (v > 0) p.score[f] = Math.max(p.score[f], Math.min(v, FIELDS[f])) }
    if (p.fresh) { p.fresh = false; p.base = p.score.points } // what you knew before joining does not count for this week
    p.seen = Date.now();
    for (const k in g.players) {
      const q = g.players[k]; if (k === id) continue;
      let msg = '';
      if (q.score.points > 0 && old <= q.score.points && p.score.points > q.score.points) msg = `${p.name} just sailed past you! Catch up?`;
      else if (typeof b.did === 'string' && b.did && p.score.points > old) msg = `${p.name} finished "${b.did.replace(/[^\p{L}\p{N} .,?!'-]/gu, '').slice(0, 40)}".`;
      if (msg) jobs.push(...this.tell(q, msg));
    }
    await this.s.put('g', g);
    if (jobs.length) this.ctx.waitUntil(this.deliver(jobs));
    return json(this.board(g, id));
  }
  async add(g, name, p) {
    const token = b64(new Uint8Array(rnd(24))), h = await hash(token);
    let id = p && Object.keys(g.players).find(k => g.players[k] === p);
    if (p) { p.tokens = [...p.tokens, h].slice(-5); const jobs = this.tell(p, 'Your name was just added on another device.'); if (jobs.length) this.ctx.waitUntil(this.deliver(jobs)) }
    else { id = b64(new Uint8Array(rnd(6))); g.players[id] = { name, tokens: [h], score: { lessons: 0, words: 0, sentences: 0, grammar: 0, points: 0 }, week: week(), base: 0, fresh: true, seen: Date.now(), news: [], subs: [], day: 0, sent: 0 };
      for (const k in g.players) if (k !== id) this.tell(g.players[k], `${name} joined your crew. Selamat datang!`) }
    await this.s.put('g', g);
    return json({ token, ...this.board(g, id) });
  }
  tell(q, msg) {
    const d = Math.floor(local()); if (q.day !== d) { q.day = d; q.sent = 0 }
    if (q.sent >= NEWS_PER_DAY) return [];
    q.sent++; q.news = [...q.news, { t: Math.max(Date.now(), (q.news.at(-1)?.t || 0) + 1), msg }].slice(-10);
    return q.subs.map(s => [s, msg]);
  }
  async deliver(jobs) {
    const v = await (await this.env.CREW.get(this.env.CREW.idFromName('#index')).fetch('https://crew/vapid', { method: 'POST', body: '{}' })).json(), gone = [];
    await Promise.all(jobs.map(async ([s, msg]) => { try { const c = await send(s, JSON.stringify({ msg }), v, SITE); if (c === 404 || c === 410) gone.push(s.endpoint); else if (c >= 300) console.log('push', c) } catch (e) { console.error('push', e.message) } }));
    if (gone.length) { const g = await this.s.get('g'); if (g) { for (const k in g.players) g.players[k].subs = g.players[k].subs.filter(s => !gone.includes(s.endpoint)); await this.s.put('g', g) } }
  }
  board(g, id) {
    const w = week();
    return { code: g.code, now: Date.now(), players: Object.entries(g.players).map(([k, p]) => ({ id: k, me: k === id, name: p.name, ...p.score, week: p.week === w ? Math.max(0, p.score.points - p.base) : 0, seen: p.seen })).sort((a, b) => b.points - a.points) };
  }
}
