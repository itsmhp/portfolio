import type { APIRoute } from 'astro';
import { saveRequest } from '../../lib/gate/core';
import { clientIp, fail, json, sameOrigin } from '../../lib/gate/http';

export const prerender = false;

const clip = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n);

export const POST: APIRoute = async (ctx) => {
  if (!sameOrigin(ctx)) return json({ error: 'forbidden', message: 'Cross-site request refused.' }, 403);
  try {
    const b = (await ctx.request.json().catch(() => ({}))) as Record<string, unknown>;
    // Honeypot: real people never see or fill this field. Pretend success.
    if (clip(b.website, 200)) return json({ ok: true });
    const name = clip(b.name, 80);
    const company = clip(b.company, 120);
    const linkedin = clip(b.linkedin, 200);
    const message = clip(b.message, 1000);
    const errors: Record<string, string> = {};
    if (name.length < 2) errors.name = 'Enter your name.';
    if (!/^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\//i.test(linkedin)) errors.linkedin = 'Enter your LinkedIn profile URL, starting with https://linkedin.com/';
    if (message.length < 10) errors.message = 'Tell me in a sentence why you would like to reach me.';
    if (Object.keys(errors).length) return json({ error: 'invalid', message: 'Check the highlighted fields.', fields: errors }, 400);
    const r = await saveRequest({ name, company, linkedin, message }, clientIp(ctx));
    return json({ ok: true, emailed: r.emailed });
  } catch (e) {
    return fail(e);
  }
};
