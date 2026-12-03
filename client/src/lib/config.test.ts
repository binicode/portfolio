import { test } from 'node:test';
import assert from 'node:assert/strict';

// config.ts checks the required public URLs when it loads.
process.env.NEXT_PUBLIC_API_URL ??= 'http://localhost:4000/api';
process.env.NEXT_PUBLIC_SITE_URL ??= 'http://localhost:3000';
const { optionalEmail } = await import('./config.ts');

test('a plain contact address is kept, trimmed', () => {
  assert.equal(optionalEmail(' hello@example.com '), 'hello@example.com');
  assert.equal(optionalEmail('first.last+site@mail.example.co'), 'first.last+site@mail.example.co');
});

test('no address, or anything that is not a plain address, gives no Email link', () => {
  for (const value of [undefined, '', '   ', 'not-an-email', 'a@b', 'a b@example.com', '"a"@example.com']) {
    assert.equal(optionalEmail(value), undefined, String(value));
  }
});

test('an address that would add recipients or headers to the mailto: link is refused', () => {
  for (const value of ['a?cc=x@example.com', 'a@example.com?bcc=x@example.com', 'a&b@example.com', 'a%40b@example.com', 'a,b@example.com']) {
    assert.equal(optionalEmail(value), undefined, value);
  }
});
