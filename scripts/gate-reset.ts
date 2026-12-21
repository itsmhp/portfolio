// npm run gate:reset   Reopens code entry after the daily lockdown.
import './_env';
import { resetLimits } from '../src/lib/gate/core';

await resetLimits();
console.log('\n  Code entry is open again. Per-visitor limits clear on their own after 15 minutes.\n');
