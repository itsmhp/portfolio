// Logika kunci kode 6 angka. Dipakai oleh API (src/pages/api) dan skrip (scripts/).
// Rancangan lengkap: docs/03-data-sensitif.md
import crypto from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import { env, getStore, type Store } from './store';

export type Scope = 'contact' | 'cv';
export type CodeRecord = {
  id: string; // HMAC dari kode, tidak bisa dibalik ke kode asli
  label: string;
  hint: string; // 2 digit terakhir, untuk daftar
  scopes: Scope[];
  maxUses: number;
  uses: number;
  createdAt: string;
  expiresAt: string;
  lastUsedAt?: string;
};
export type PrivateProfile = { phone?: string; whatsapp?: string; personalEmail?: string };

export const LIMITS = {
  perIpTries: 5,
  perIpWindow: 15 * 60,
  globalFailsPerDay: 100,
  lockdownSeconds: 24 * 60 * 60,
  sessionHours: 24,
};

const K = {
  code: (id: string) => `gate:code:${id}`,
  codes: 'gate:codes',
  ipFails: (ip: string) => `gate:rl:${ip}`,
  globalFails: 'gate:fails:day',
  lockdown: 'gate:lockdown',
  log: 'gate:log',
  requests: 'gate:requests',
  reqRate: (ip: string) => `gate:req:${ip}`,
  profile: 'gate:private:profile',
  cv: 'gate:private:cv',
};

export class GateError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public retryAfter?: number,
  ) {
    super(message);
  }
}

function secret(name: 'GATE_PEPPER' | 'SESSION_SECRET'): string {
  const v = env(name);
  if (!v || v.length < 32) {
    throw new GateError(503, 'not_configured', `${name} is missing or shorter than 32 characters.`);
  }
  return v;
}

export function requireStore(): Store {
  const s = getStore();
  if (!s) throw new GateError(503, 'not_configured', 'The access-code service is not configured yet.');
  return s;
}

/** Throws 503 early when secrets or the store are missing, so the UI can say so before anyone types. */
export function assertConfigured() {
  secret('GATE_PEPPER');
  secret('SESSION_SECRET');
  requireStore();
}

export const hashCode = (code: string) => crypto.createHmac('sha256', secret('GATE_PEPPER')).update(code).digest('hex');
const hashIp = (ip: string) => crypto.createHmac('sha256', secret('GATE_PEPPER')).update(`ip:${ip}`).digest('hex').slice(0, 24);

export function newCodeDigits(): string {
  // 100000 to 999999, uniform, so a code never starts with 0 when read aloud
  return String(crypto.randomInt(100000, 1000000));
}

export async function createCode(opts: { label: string; days: number; maxUses: number; scopes: Scope[] }) {
  const store = requireStore();
  for (let i = 0; i < 20; i++) {
    const code = newCodeDigits();
    const id = hashCode(code);
    if (await store.get(K.code(id))) continue;
    const now = new Date();
    const rec: CodeRecord = {
      id,
      label: opts.label,
      hint: code.slice(-2),
      scopes: opts.scopes,
      maxUses: opts.maxUses,
      uses: 0,
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + opts.days * 86400_000).toISOString(),
    };
    await store.set(K.code(id), rec, opts.days * 86400 + 86400);
    await store.sadd(K.codes, id);
    return { code, record: rec };
  }
  throw new Error('Could not find a free code. Try again.');
}

export async function listCodes() {
  const store = requireStore();
  const ids = await store.smembers(K.codes);
  const out: CodeRecord[] = [];
  for (const id of ids) {
    const rec = await store.get<CodeRecord>(K.code(id));
    if (rec) out.push(rec);
    else await store.srem(K.codes, id);
  }
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function revokeCode(codeOrHint: string) {
  const store = requireStore();
  const ids: string[] = [];
  if (/^\d{6}$/.test(codeOrHint)) ids.push(hashCode(codeOrHint));
  else {
    for (const rec of await listCodes()) if (rec.label.toLowerCase() === codeOrHint.toLowerCase()) ids.push(rec.id);
  }
  let n = 0;
  for (const id of ids) {
    if (await store.get(K.code(id))) n++;
    await store.del(K.code(id));
    await store.srem(K.codes, id);
  }
  return n;
}

export async function resetLimits() {
  const store = requireStore();
  await store.del(K.lockdown);
  await store.del(K.globalFails);
}

async function notify(subject: string, text: string) {
  const key = env('RESEND_API_KEY');
  const to = env('NOTIFY_EMAIL');
  if (!key || !to) return false;
  const from = env('NOTIFY_FROM') || 'Hanif Workspace <onboarding@resend.dev>';
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });
    return r.ok;
  } catch {
    return false;
  }
}

/** Verifies a 6-digit code with per-IP and site-wide limits. Returns the code record on success. */
export async function verifyCode(code: string, ip: string): Promise<CodeRecord> {
  const store = requireStore();
  if (await store.get(K.lockdown)) {
    const ttl = await store.ttl(K.lockdown);
    throw new GateError(429, 'lockdown', 'Code entry is paused for today after too many wrong tries.', ttl);
  }
  const ipKey = K.ipFails(hashIp(ip));
  const tries = (await store.get<number>(ipKey)) ?? 0;
  if (tries >= LIMITS.perIpTries) {
    throw new GateError(429, 'rate_limited', 'Too many tries. Wait a few minutes.', await store.ttl(ipKey));
  }

  const fail = async (status: number, errCode: string, msg: string) => {
    const n = await store.incr(ipKey, LIMITS.perIpWindow);
    const g = await store.incr(K.globalFails, 86400);
    if (g === LIMITS.globalFailsPerDay) {
      await store.set(K.lockdown, true, LIMITS.lockdownSeconds);
      await notify('Hanif Workspace: code entry paused', `More than ${LIMITS.globalFailsPerDay} wrong codes today. Code entry is paused for 24 hours. Run npm run gate:reset to reopen it.`);
    }
    const left = Math.max(0, LIMITS.perIpTries - n);
    throw new GateError(status, errCode, msg, left === 0 ? LIMITS.perIpWindow : undefined);
  };

  if (!/^\d{6}$/.test(code)) return fail(400, 'invalid', 'Enter all 6 digits.');

  const id = hashCode(code);
  const rec = await store.get<CodeRecord>(K.code(id));
  if (!rec) return fail(401, 'wrong_code', 'That code does not work.');
  if (new Date(rec.expiresAt).getTime() < Date.now()) return fail(401, 'expired', 'That code has expired.');
  if (rec.uses >= rec.maxUses) return fail(401, 'used_up', 'That code has been used up.');

  rec.uses += 1;
  rec.lastUsedAt = new Date().toISOString();
  const ttl = Math.max(60, Math.ceil((new Date(rec.expiresAt).getTime() - Date.now()) / 1000) + 86400);
  await store.set(K.code(id), rec, ttl);
  await store.del(ipKey);
  await store.lpush(K.log, { at: rec.lastUsedAt, label: rec.label, uses: rec.uses }, 200);
  await notify(`Hanif Workspace: ${rec.label} opened your details`, `${rec.label} used their code (${rec.uses} of ${rec.maxUses}) at ${rec.lastUsedAt}.`);
  return rec;
}

const key = () => new TextEncoder().encode(secret('SESSION_SECRET'));

export async function createSession(rec: CodeRecord) {
  return new SignJWT({ scopes: rec.scopes, cid: rec.id })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${LIMITS.sessionHours}h`)
    .sign(key());
}

/** Reads the session and re-checks that its code still exists, so revoking a code also ends its sessions. */
export async function readSession(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ['HS256'] });
    const store = requireStore();
    const rec = await store.get<CodeRecord>(K.code(String(payload.cid)));
    if (!rec || new Date(rec.expiresAt).getTime() < Date.now()) return null;
    return { scopes: (payload.scopes as Scope[]) ?? [], label: rec.label, exp: (payload.exp ?? 0) * 1000 };
  } catch (e) {
    if (e instanceof GateError) throw e;
    return null;
  }
}

export async function getPrivateProfile() {
  return requireStore().get<PrivateProfile>(K.profile);
}
export async function setPrivateProfile(p: PrivateProfile) {
  await requireStore().set(K.profile, p);
}
export async function getCv() {
  return requireStore().get<{ name: string; base64: string }>(K.cv);
}
export async function setCv(name: string, base64: string) {
  await requireStore().set(K.cv, { name, base64 });
}

export type AccessRequest = { name: string; company: string; linkedin: string; message: string; at: string };

export async function saveRequest(req: Omit<AccessRequest, 'at'>, ip: string) {
  const store = requireStore();
  const n = await store.incr(K.reqRate(hashIp(ip)), 3600);
  if (n > 3) throw new GateError(429, 'rate_limited', 'You have sent 3 requests this hour. Try again later.', await store.ttl(K.reqRate(hashIp(ip))));
  const full = { ...req, at: new Date().toISOString() };
  await store.lpush(K.requests, full, 200);
  const sent = await notify(
    `Hanif Workspace: access request from ${req.name}`,
    `${req.name}${req.company ? `, ${req.company}` : ''}\n${req.linkedin}\n\n${req.message}\n\nCreate a code with: npm run code:new "${req.name}" 14`,
  );
  return { emailed: sent };
}

export async function listRequests(count = 20) {
  return requireStore().lrange<AccessRequest>(K.requests, count);
}
export async function listLog(count = 20) {
  return requireStore().lrange<{ at: string; label: string; uses: number }>(K.log, count);
}
