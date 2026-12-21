// npm run check:public   Fails if anything that looks private is in content, source or the built site.
import fs from 'node:fs';
import path from 'node:path';

const roots = ['src', 'public', 'keystatic.config.ts', 'dist', '.vercel/output/static'];
const rules: [RegExp, string][] = [
  [/(\+62|\b62|\b0)[\s-]?8\d{2}[\s-]?\d{3,4}[\s-]?\d{3,5}\b/, 'Indonesian mobile number'],
  [/@corp\.bri\.co\.id/i, 'BRI corporate email'],
  [/[a-z0-9._%+-]+@gmail\.com/i, 'personal Gmail address'],
  [/ZFI|CJI3|\\\\[a-z0-9-]+\\[a-z]/i, 'SAP report or internal file path'],
];
// Allowed: the obviously fake phone used under blur, and a library author's address from a licence banner
// in the bundled chart code (not ours, and the licence asks us to keep the notice).
const allow = ['+62 812 0000 0000', 'luke.edwards05@gmail.com'];
const exts = new Set(['.ts', '.tsx', '.astro', '.mdx', '.md', '.yaml', '.yml', '.json', '.html', '.js', '.mjs', '.css', '.txt', '.xml']);
const hits: string[] = [];
function walk(p: string) {
  if (!fs.existsSync(p)) return;
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    if (/node_modules|\.astro$/.test(p)) return;
    for (const f of fs.readdirSync(p)) walk(path.join(p, f));
    return;
  }
  if (!exts.has(path.extname(p))) return;
  let text = fs.readFileSync(p, 'utf8');
  for (const a of allow) text = text.split(a).join('');
  text.split('\n').forEach((line, i) => {
    for (const [re, what] of rules) if (re.test(line)) hits.push(`${p}:${i + 1}  ${what}`);
  });
}
roots.forEach(walk);
// Local dev data and private files must never be inside the deploy output
for (const dir of ['.vercel/output', 'dist']) {
  const stack = [dir];
  while (stack.length) {
    const p = stack.pop()!;
    if (!fs.existsSync(p)) continue;
    if (fs.statSync(p).isDirectory()) {
      if (p.endsWith('node_modules')) continue;
      for (const f of fs.readdirSync(p)) stack.push(path.join(p, f));
    } else if (/[\\/]\.data[\\/]|[\\/]private[\\/](profile\.json|cv\.pdf)$|[\\/]\.env$/.test(p)) hits.push(`${p}  local-only file inside the build output`);
  }
}
if (hits.length) {
  console.error('\n  Possible private data found. Move it to private/ and run npm run private:push.\n');
  for (const h of hits) console.error(`  ${h}`);
  console.error('');
  process.exit(1);
}
console.log('  check:public passed. No phone numbers, private emails or internal paths found.');
