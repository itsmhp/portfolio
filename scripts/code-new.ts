// npm run code:new -- "PT Contoh, Rina (HR)" 14 [--uses 5] [--scope contact,cv]
import { where, args, die } from './_env';
import { createCode, type Scope } from '../src/lib/gate/core';

const { pos, opt } = args();
const label = pos[0];
const days = Number(pos[1] ?? 14);
if (!label) die('Usage: npm run code:new -- "Who it is for" 14 [--uses 5] [--scope contact,cv]');
if (!Number.isFinite(days) || days < 1 || days > 90) die('Days must be between 1 and 90.');
const maxUses = Number(opt.uses ?? 5);
if (!Number.isInteger(maxUses) || maxUses < 1 || maxUses > 50) die('--uses must be a whole number from 1 to 50.');
const scopes = (opt.scope ?? 'contact,cv').split(',').map((s) => s.trim()) as Scope[];
if (scopes.some((s) => s !== 'contact' && s !== 'cv')) die('--scope accepts contact, cv or contact,cv.');

const { code, record } = await createCode({ label, days, maxUses, scopes });
console.log(`
  Code for ${record.label}:

      ${code.slice(0, 3)} ${code.slice(3)}

  Opens: ${record.scopes.join(' and ')}
  Uses: up to ${record.maxUses}
  Expires: ${new Date(record.expiresAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
  Stored in: ${where()}

  The code itself is not saved anywhere, only its fingerprint. Copy it now.
`);
