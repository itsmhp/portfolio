import type { APIRoute } from 'astro';
import { createSession, verifyCode } from '../../lib/gate/core';
import { clientIp, fail, json, sameOrigin, setSessionCookie, COOKIE } from '../../lib/gate/http';

export const prerender = false;

export const POST: APIRoute = async (ctx) => {
  if (!sameOrigin(ctx)) return json({ error: 'forbidden', message: 'Cross-site request refused.' }, 403);
  try {
    const body = (await ctx.request.json().catch(() => ({}))) as { code?: unknown };
    const code = String(body.code ?? '').replace(/\D/g, '');
    const rec = await verifyCode(code, clientIp(ctx));
    setSessionCookie(ctx, await createSession(rec));
    return json({ ok: true, scopes: rec.scopes });
  } catch (e) {
    return fail(e);
  }
};

/** Lock again: clears the session cookie. */
export const DELETE: APIRoute = async (ctx) => {
  ctx.cookies.delete(COOKIE, { path: '/' });
  return json({ ok: true });
};
