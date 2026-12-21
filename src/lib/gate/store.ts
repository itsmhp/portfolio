// Penyimpanan untuk kode, batas percobaan, dan data rahasia.
// Online: Upstash Redis (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).
// Lokal: file .data/dev-store.json (masuk .gitignore). File lokal DITOLAK saat berjalan di Vercel.
import { Redis } from '@upstash/redis';
import fs from 'node:fs';
import path from 'node:path';

export function env(name: string): string | undefined {
  const fromVite = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.[name];
  return fromVite || process.env[name] || undefined;
}

export interface Store {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  incr(key: string, ttlSeconds: number): Promise<number>;
  ttl(key: string): Promise<number>;
  sadd(key: string, member: string): Promise<void>;
  srem(key: string, member: string): Promise<void>;
  smembers(key: string): Promise<string[]>;
  lpush(key: string, value: unknown, keep: number): Promise<void>;
  lrange<T>(key: string, count: number): Promise<T[]>;
}

class RedisStore implements Store {
  constructor(private r: Redis) {}
  async get<T>(key: string) {
    return (await this.r.get<T>(key)) ?? null;
  }
  async set(key: string, value: unknown, ttl?: number) {
    if (ttl) await this.r.set(key, value, { ex: ttl });
    else await this.r.set(key, value);
  }
  async del(key: string) {
    await this.r.del(key);
  }
  async incr(key: string, ttl: number) {
    const n = await this.r.incr(key);
    if (n === 1) await this.r.expire(key, ttl);
    return n;
  }
  async ttl(key: string) {
    return this.r.ttl(key);
  }
  async sadd(key: string, m: string) {
    await this.r.sadd(key, m);
  }
  async srem(key: string, m: string) {
    await this.r.srem(key, m);
  }
  async smembers(key: string) {
    return this.r.smembers(key);
  }
  async lpush(key: string, v: unknown, keep: number) {
    await this.r.lpush(key, v);
    await this.r.ltrim(key, 0, keep - 1);
  }
  async lrange<T>(key: string, count: number) {
    return this.r.lrange<T>(key, 0, count - 1);
  }
}

type Entry = { v: unknown; exp?: number };

class FileStore implements Store {
  // astro.config.mjs keeps this file out of the Vercel bundle
  private file = path.resolve(process.cwd(), '.data', 'dev-store.json');
  private read(): Record<string, Entry> {
    try {
      const data = JSON.parse(fs.readFileSync(this.file, 'utf8')) as Record<string, Entry>;
      const now = Date.now();
      for (const k of Object.keys(data)) if (data[k].exp && data[k].exp! < now) delete data[k];
      return data;
    } catch {
      return {};
    }
  }
  private write(d: Record<string, Entry>) {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    fs.writeFileSync(this.file, JSON.stringify(d, null, 1));
  }
  async get<T>(key: string) {
    return (this.read()[key]?.v as T) ?? null;
  }
  async set(key: string, value: unknown, ttl?: number) {
    const d = this.read();
    d[key] = { v: value, exp: ttl ? Date.now() + ttl * 1000 : undefined };
    this.write(d);
  }
  async del(key: string) {
    const d = this.read();
    delete d[key];
    this.write(d);
  }
  async incr(key: string, ttl: number) {
    const d = this.read();
    const cur = (d[key]?.v as number) ?? 0;
    d[key] = { v: cur + 1, exp: d[key]?.exp ?? Date.now() + ttl * 1000 };
    this.write(d);
    return cur + 1;
  }
  async ttl(key: string) {
    const e = this.read()[key];
    if (!e) return -2;
    return e.exp ? Math.ceil((e.exp - Date.now()) / 1000) : -1;
  }
  async sadd(key: string, m: string) {
    const d = this.read();
    const s = new Set((d[key]?.v as string[]) ?? []);
    s.add(m);
    d[key] = { v: [...s] };
    this.write(d);
  }
  async srem(key: string, m: string) {
    const d = this.read();
    d[key] = { v: ((d[key]?.v as string[]) ?? []).filter((x) => x !== m) };
    this.write(d);
  }
  async smembers(key: string) {
    return (this.read()[key]?.v as string[]) ?? [];
  }
  async lpush(key: string, v: unknown, keep: number) {
    const d = this.read();
    d[key] = { v: [v, ...((d[key]?.v as unknown[]) ?? [])].slice(0, keep) };
    this.write(d);
  }
  async lrange<T>(key: string, count: number) {
    return ((this.read()[key]?.v as T[]) ?? []).slice(0, count);
  }
}

let cached: Store | null = null;

/** Returns null when nothing is configured in production, so the API can answer 503 instead of crashing. */
export function getStore(): Store | null {
  if (cached) return cached;
  const url = env('UPSTASH_REDIS_REST_URL');
  const token = env('UPSTASH_REDIS_REST_TOKEN');
  if (url && token) {
    cached = new RedisStore(new Redis({ url, token }));
  } else if (!process.env.VERCEL) {
    cached = new FileStore();
  } else {
    return null;
  }
  return cached;
}
