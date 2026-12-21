import type { APIContext } from 'astro';
import { GateError, LIMITS, readSession } from './core';

export const COOKIE = 'mhp_session';

export function json(body: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
  });
}

export function clientIp(ctx: APIContext) {
  const fwd = ctx.request.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  try {
    return ctx.clientAddress;
  } catch {
    return 'unknown';
  }
}

/** Blocks cross-site form posts. Browsers always send Origin on POST. */
export function sameOrigin(ctx: APIContext) {
  const origin = ctx.request.headers.get('origin');
  return !origin || origin === ctx.url.origin;
}

export function fail(e: unknown) {
  if (e instanceof GateError) {
    const headers: Record<string, string> = {};
    if (e.retryAfter && e.retryAfter > 0) headers['Retry-After'] = String(e.retryAfter);
    return json({ error: e.code, message: e.message, retryAfter: e.retryAfter ?? null }, e.status, headers);
  }
  console.error('[gate]', e);
  return json({ error: 'server_error', message: 'Something went wrong on the server. Try again in a minute.' }, 500);
}

export async function sessionFrom(ctx: APIContext) {
  return readSession(ctx.cookies.get(COOKIE)?.value);
}

export function setSessionCookie(ctx: APIContext, token: string) {
  ctx.cookies.set(COOKIE, token, {
    httpOnly: true,
    secure: ctx.url.protocol === 'https:',
    sameSite: 'strict',
    path: '/',
    maxAge: LIMITS.sessionHours * 3600,
  });
}
