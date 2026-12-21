// npm run private:push   Uploads private/profile.json and private/cv.pdf to the store. The folder is gitignored.
import fs from 'node:fs';
import { where, die } from './_env';
import { setPrivateProfile, setCv, type PrivateProfile } from '../src/lib/gate/core';

const pj = 'private/profile.json';
const cv = 'private/cv.pdf';
if (!fs.existsSync(pj) && !fs.existsSync(cv)) die(`Nothing to upload. Create ${pj} (see private.example/profile.json) and/or ${cv}.`);

if (fs.existsSync(pj)) {
  const data = JSON.parse(fs.readFileSync(pj, 'utf8')) as PrivateProfile;
  const allowed: (keyof PrivateProfile)[] = ['phone', 'whatsapp', 'personalEmail'];
  const clean: PrivateProfile = {};
  for (const k of allowed) if (typeof data[k] === 'string' && data[k]!.trim()) clean[k] = data[k]!.trim();
  await setPrivateProfile(clean);
  console.log(`  Uploaded contact details: ${Object.keys(clean).join(', ') || 'none'}`);
}
if (fs.existsSync(cv)) {
  const buf = fs.readFileSync(cv);
  if (buf.subarray(0, 4).toString() !== '%PDF') die(`${cv} is not a PDF.`);
  if (buf.length > 700_000) die(`${cv} is ${(buf.length / 1e6).toFixed(1)} MB. Keep it under 0.7 MB (Upstash free tier stores up to 1 MB per value).`);
  await setCv('Hanif-Pratama-CV.pdf', buf.toString('base64'));
  console.log(`  Uploaded CV, ${(buf.length / 1024).toFixed(0)} KB`);
}
console.log(`  Store: ${where()}\n`);
