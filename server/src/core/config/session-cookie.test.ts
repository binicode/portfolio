import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearSessionCookieOptions, parseCookieDomain, SESSION_MAX_AGE_MS, sessionCookieOptions } from './session-cookie.js';

test('session cookies are httpOnly, Secure in production, for 7 days', () => {
  for (const kind of ['admin', 'customer'] as const) {
    const options = sessionCookieOptions({ kind, production: true });
    assert.equal(options.httpOnly, true, kind);
    assert.equal(options.secure, true, kind);
    assert.equal(options.path, '/', kind);
    assert.equal(options.maxAge, SESSION_MAX_AGE_MS, kind);
    assert.equal(sessionCookieOptions({ kind, production: false }).secure, false, kind);
  }
});

test('the admin cookie is SameSite=Strict; the customer cookie Lax, so Stripe’s return keeps them signed in', () => {
  assert.equal(sessionCookieOptions({ kind: 'admin', production: true }).sameSite, 'strict');
  assert.equal(sessionCookieOptions({ kind: 'customer', production: true }).sameSite, 'lax');
});

test('a cookie domain shares the session between the site and the API host', () => {
  assert.equal(sessionCookieOptions({ kind: 'customer', production: true, domain: 'example.com' }).domain, 'example.com');
  assert.equal(sessionCookieOptions({ kind: 'customer', production: true }).domain, undefined, 'host-only without one');
});

test('clearing uses the same attributes as setting, without an expiry', () => {
  for (const kind of ['admin', 'customer'] as const) {
    const settings = { kind, production: true, domain: 'example.com' };
    const { maxAge, ...set } = sessionCookieOptions(settings);
    assert.ok(maxAge);
    assert.deepEqual(clearSessionCookieOptions(settings), set, kind);
  }
});

test('COOKIE_DOMAIN accepts a bare domain only', () => {
  assert.equal(parseCookieDomain(undefined), undefined);
  assert.equal(parseCookieDomain('  '), undefined);
  assert.equal(parseCookieDomain('.Example.com'), 'example.com');
  assert.equal(parseCookieDomain('api.example.co.uk'), 'api.example.co.uk');
  assert.throws(() => parseCookieDomain('https://example.com'));
  assert.throws(() => parseCookieDomain('example.com/path'));
  assert.throws(() => parseCookieDomain('localhost'));
});
