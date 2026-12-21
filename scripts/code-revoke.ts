// npm run code:revoke -- 123456     or     npm run code:revoke -- "Label exactly as listed"
import { args, die } from './_env';
import { revokeCode } from '../src/lib/gate/core';

const target = args().pos[0];
if (!target) die('Usage: npm run code:revoke -- 123456   or   npm run code:revoke -- "Label"');
const n = await revokeCode(target);
console.log(n ? `\n  Revoked ${n} code(s). Anyone unlocked with it is locked out on their next page load.\n` : '\n  No matching code found. Check npm run code:list.\n');
