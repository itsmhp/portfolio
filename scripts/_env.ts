// Memuat .env (bila ada) sebelum skrip memakai kunci rahasia.
import fs from 'node:fs';
if (fs.existsSync('.env')) process.loadEnvFile('.env');
export const where = () =>
  process.env.UPSTASH_REDIS_REST_URL ? 'Upstash Redis (online)' : 'local file .data/dev-store.json (only for npm run dev)';
export function args() {
  const pos: string[] = [];
  const opt: Record<string, string> = {};
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith('--')) opt[a[i].slice(2)] = a[i + 1] && !a[i + 1].startsWith('--') ? a[++i] : 'true';
    else pos.push(a[i]);
  }
  return { pos, opt };
}
export function die(msg: string): never {
  console.error(`\n  ${msg}\n`);
  process.exit(1);
}
