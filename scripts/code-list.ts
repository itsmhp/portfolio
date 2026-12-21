// npm run code:list
import { where } from './_env';
import { listCodes, listRequests, listLog } from '../src/lib/gate/core';

const fmt = (d: string) => new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
const codes = await listCodes();
console.log(`\n  Store: ${where()}\n`);
if (!codes.length) console.log('  No codes yet. Create one with: npm run code:new -- "Who it is for" 14\n');
for (const c of codes) {
  const expired = new Date(c.expiresAt).getTime() < Date.now();
  const state = expired ? 'expired' : c.uses >= c.maxUses ? 'used up' : 'active';
  console.log(`  ****${c.hint}  ${c.label}`);
  console.log(`          ${state}, used ${c.uses} of ${c.maxUses}, opens ${c.scopes.join('+')}, expires ${fmt(c.expiresAt)}${c.lastUsedAt ? `, last used ${fmt(c.lastUsedAt)}` : ''}`);
}
const reqs = await listRequests(10);
if (reqs.length) {
  console.log('\n  Latest access requests:');
  for (const r of reqs) console.log(`  ${fmt(r.at)}  ${r.name}${r.company ? `, ${r.company}` : ''}  ${r.linkedin}\n          ${r.message.replace(/\s+/g, ' ').slice(0, 140)}`);
}
const log = await listLog(10);
if (log.length) {
  console.log('\n  Latest unlocks:');
  for (const l of log) console.log(`  ${fmt(l.at)}  ${l.label} (use ${l.uses})`);
}
console.log('');
