// Runs the worker in plain Node with a tiny stand-in for Durable Objects.
import assert from 'node:assert/strict';
import http from 'node:http';
import worker, { Crew } from './worker.js';
import { encrypt, unb64, b64 } from './push.js';
export function fakeEnv() {
  const all = new Map(), env = {};
  env.CREW = { idFromName: n => n, get: n => {
    if (!all.has(n)) { const m = new Map(), wait = []; all.set(n, new Crew({ wait, waitUntil: p => wait.push(p), storage: { get: async k => structuredClone(m.get(k)), put: async (k, v) => void m.set(k, structuredClone(v)), delete: async k => void m.delete(k), deleteAll: async () => m.clear() } }, env)) }
    return { fetch: (u, i) => all.get(n).fetch(new Request(u, i)) } } };
  env.all = all; return env;
}
if (process.argv[2] === 'serve') {
  const env = fakeEnv();
  http.createServer(async (q, s) => { const c = []; for await (const x of q) c.push(x); const h = new Headers(q.headers); 
    const r = await worker.fetch(new Request('http://x' + q.url, { method: q.method, headers: h, body: ['GET', 'OPTIONS'].includes(q.method) ? undefined : Buffer.concat(c) }), env);
    const o = Object.fromEntries(r.headers); o['access-control-allow-origin'] = q.headers.origin || '*'; s.writeHead(r.status, o); s.end(Buffer.from(await r.arrayBuffer())) }).listen(8140);
} else {
  // RFC 8291, appendix A
  const P = { name: 'ECDH', namedCurve: 'P-256' }, pub = 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8', raw = unb64(pub);
  const jwk = { kty: 'EC', crv: 'P-256', d: 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw', x: b64(raw.slice(1, 33)), y: b64(raw.slice(33)) };
  const keys = { privateKey: await crypto.subtle.importKey('jwk', jwk, P, true, ['deriveBits']), publicKey: await crypto.subtle.importKey('raw', raw, P, true, []) };
  const enc = b64(await encrypt('When I grow up, I want to be a watermelon', unb64('BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4'), unb64('BTBZMqHH6r4Tts7J_aSIgg'), keys, unb64('DGv6ra1nlYgDCS1FRnbzlw')));
  assert.equal(enc, 'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN');
  const env = fakeEnv(), call = async (p, b, m = 'POST') => { const r = await worker.fetch(new Request('https://x' + p, { method: m, body: m === 'GET' ? undefined : typeof b === 'string' ? b : JSON.stringify(b) }), env); return { s: r.status, ...(await r.json()) } };
  const real = globalThis.fetch, pushed = []; globalThis.fetch = async (u, i) => { pushed.push([u, i]); return new Response('', { status: u.includes('gone') ? 410 : 201 }) };
  for (const [o, want] of [['https://almondboy666.github.io', 'https://almondboy666.github.io'], ['https://appassets.androidplatform.net', 'https://appassets.androidplatform.net'], ['https://evil.example', 'https://almondboy666.github.io']]) { const r = await worker.fetch(new Request('https://x/sync', { method: 'OPTIONS', headers: { Origin: o } }), env); assert.equal(r.status, 204); assert.equal(r.headers.get('access-control-allow-origin'), want) }
  const a = await call('/create', { name: 'Armand' }); assert.equal(a.s, 200); assert.match(a.code, /^[A-Z2-9]{8}$/); assert.equal(a.players.length, 1);
  assert.equal((await call('/join', { code: 'AAAAAAAA', name: 'X' })).s, 404);
  const t = await call('/join', { code: a.code.toLowerCase(), name: 'armand' }); assert.equal(t.s, 409); assert.equal(t.taken, 'Armand');
  const a2 = await call('/join', { code: a.code, name: 'Armand', mine: true }); assert.equal(a2.s, 200); assert.equal(a2.players.length, 1);
  const c = await call('/join', { code: a.code, name: ' Ci<b>ndy\n ' }); assert.equal(c.players.length, 2); assert.equal(c.players.find(p => p.me).name, 'Cibndy');
  assert.match((await call('/news', { code: a.code, token: a.token })).news.map(n => n.msg).join(), /another device.*joined/);
  const A = { code: a.code, token: a.token }, C = { code: a.code, token: c.token };
  let r = await call('/sync', { ...C, score: { points: 100, words: 20 } }); assert.equal(r.players[0].points, 100); assert.equal(r.players[0].week, 0, 'known before joining');
  const kp = await crypto.subtle.generateKey(P, true, ['deriveBits']), p256dh = b64(await crypto.subtle.exportKey('raw', kp.publicKey));
  assert.equal((await call('/push', { ...C, sub: { endpoint: 'https://evil.example/x', p256dh, auth: 'BTBZMqHH6r4Tts7J_aSIgg' } })).s, 400);
  for (const e of ['ok', 'gone']) assert.equal((await call('/push', { ...C, sub: { endpoint: 'https://web.push.apple.com/' + e, p256dh, auth: 'BTBZMqHH6r4Tts7J_aSIgg' } })).s, 200);
  await call('/sync', { ...A, score: { points: 50 }, did: 'Selamat pagi!' });
  r = await call('/sync', { ...A, score: { points: 150, lessons: 2 } }); assert.equal(r.players[0].name, 'Armand'); assert.equal(r.players[0].week, 100);
  await Promise.all(env.all.get(a.code).ctx.wait);
  const news = (await call('/news', C)).news.map(n => n.msg); assert.match(news[0], /finished "Selamat pagi!"/); assert.match(news[1], /sailed past you/);
  assert.equal(pushed.length, 4); assert.match(pushed[0][1].headers.Authorization, /^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=[\w-]{87}$/);
  const [h, pl, sg] = pushed[0][1].headers.Authorization.match(/t=([^,]+)/)[1].split('.'), key = (await call('/key', null, 'GET')).key;
  assert.ok(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await crypto.subtle.importKey('raw', unb64(key), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']), unb64(sg), new TextEncoder().encode(h + '.' + pl)));
  r = await call('/sync', { ...A, score: { points: 10 } }); assert.equal(r.players[0].points, 150, 'never goes down');
  for (let i = 0; i < 6; i++) { await call('/sync', { ...A, score: { points: 200 + i }, did: 'x' }) } assert.equal((await call('/news', C)).news.length, 3, 'three a day');
  assert.equal((await call('/sync', { ...A, token: 'nope' })).s, 403); assert.equal((await call('/sync', 'x{')).s, 400); assert.equal((await call('/sync', 'null')).s, 400);
  // progress: versions, only your own, gone after leaving
  assert.deepEqual(await call('/progress', { ...A, v: 0 }), { s: 200, v: 0 });
  assert.equal((await call('/progress', { ...A, v: 0, data: { done: { su1: 90 } } })).v, 1);
  r = await call('/progress', { code: a.code, token: a2.token, v: 0, data: { done: { su2: 80 } } }); assert.equal(r.v, 1); assert.equal(r.data.done.su1, 90, 'the second device gets the first copy, nothing overwritten');
  assert.equal((await call('/progress', { code: a.code, token: a2.token, v: 1, data: { done: { su1: 90, su2: 80 } } })).v, 2);
  assert.equal((await call('/progress', { ...C, v: 5 })).data, null, 'Cindy never sees it'); assert.equal((await call('/progress', { ...C, token: 'x', v: 0 })).s, 403);
  assert.equal((await call('/progress', { ...A, v: 2, data: [] })).s, 400); assert.equal((await call('/progress', { ...A, v: 2, data: { x: 'y'.repeat(170000) } })).s, 413);
  await call('/progress', { ...C, v: 0, data: { done: {} } });
  await call('/leave', C); r = await call('/sync', A); assert.equal(r.players.length, 1); await call('/leave', A); assert.equal((await call('/sync', A)).s, 404);
  let last; for (let i = 0; i < 25; i++) last = await call('/create', { name: 'z' }); assert.equal(last.s, 429, 'daily limit');
  globalThis.fetch = real; console.log('server tests passed');
}
