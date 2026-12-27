// Web Push (RFC 8291 encryption, RFC 8292 VAPID) with nothing but Web Crypto.
const te = new TextEncoder(), sub = crypto.subtle;
export const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const cat = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length } return r };
async function hkdf(salt, ikm, info, len) {
  const k = await sub.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await sub.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
}
export async function encrypt(text, uaPub, auth, keys, salt) {
  const asPub = new Uint8Array(await sub.exportKey('raw', keys.publicKey));
  const ua = await sub.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const secret = new Uint8Array(await sub.deriveBits({ name: 'ECDH', public: ua }, keys.privateKey, 256));
  const ikm = await hkdf(auth, secret, cat(te.encode('WebPush: info\0'), uaPub, asPub), 32);
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const key = await sub.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const data = new Uint8Array(await sub.encrypt({ name: 'AES-GCM', iv: nonce }, key, cat(te.encode(text), Uint8Array.of(2))));
  return cat(salt, Uint8Array.of(0, 0, 16, 0, 65), asPub, data);
}
export async function newVapid() {
  const k = await sub.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { jwk: await sub.exportKey('jwk', k.privateKey), pub: b64(await sub.exportKey('raw', k.publicKey)) };
}
export async function send(s, text, vapid, contact) {
  const key = await sub.importKey('jwk', vapid.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const part = o => b64(te.encode(JSON.stringify(o)));
  const head = part({ typ: 'JWT', alg: 'ES256' }) + '.' + part({ aud: new URL(s.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: contact });
  const sig = b64(await sub.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(head)));
  const eph = await sub.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const body = await encrypt(text, unb64(s.p256dh), unb64(s.auth), eph, crypto.getRandomValues(new Uint8Array(16)));
  const r = await fetch(s.endpoint, { method: 'POST', body, headers: { Authorization: `vapid t=${head}.${sig}, k=${vapid.pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'normal' } });
  return r.status;
}
