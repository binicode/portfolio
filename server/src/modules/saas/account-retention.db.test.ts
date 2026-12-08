// Run with `npm test` in server/. How long Creator Dashboard accounts are
// kept (account-retention.ts), against a real MongoDB (in memory). Times are
// moved by writing to the collection directly. The tests share one database
// and run in order.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { linkToken, startDatabaseApp, type DatabaseApp } from '../../test-support/database-app.js';

let app: DatabaseApp;
let retention: typeof import('./account-retention.js');
let Users: (typeof import('./saas-user.model.js'))['SaasUserModel'];

before(async () => {
  app = await startDatabaseApp();
  // Imported after the test environment is set (the API reads it at import).
  retention = await import('./account-retention.js');
  ({ SaasUserModel: Users } = await import('./saas-user.model.js'));
});

after(async () => {
  await app?.stop();
});

const PASSWORD = 'retention-password-1';
const DAY_MS = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS);

async function signUp(address: string) {
  const sent = app.outbox.length;
  assert.equal((await app.post('/api/saas/auth/register', { email: address, password: PASSWORD })).status, 202);
  return app.nextEmail((m) => m.to === address, sent);
}

async function confirmedAccount(address: string) {
  const email = await signUp(address);
  assert.equal((await app.post('/api/saas/auth/verify-email', { token: linkToken(email), password: PASSWORD })).status, 200);
}

/** Writes straight to the collection, so Mongoose's timestamps don't overwrite the times set. */
const backdate = (address: string, update: Record<string, unknown>) => Users.collection.updateOne({ email: address }, update);
const account = (address: string) => Users.findOne({ email: address }).lean();
const tokensOf = async (address: string) => {
  const user = await account(address);
  return Users.db.collection('account_tokens').countDocuments({ userId: user?._id });
};

test('an unconfirmed account is deleted 7 days after its last sign-up, with its link; a newer one stays', async () => {
  await signUp('old@example.com');
  await signUp('new@example.com');
  assert.equal(await tokensOf('old@example.com'), 1);
  const oldId = (await account('old@example.com'))?._id;
  await backdate('old@example.com', { $set: { updatedAt: daysAgo(retention.UNCONFIRMED_ACCOUNT_DAYS + 1) } });

  assert.deepEqual(await retention.deleteExpiredAccounts(), { deleted: 1, failed: 0 });
  assert.equal(await account('old@example.com'), null);
  assert.equal(await Users.db.collection('account_tokens').countDocuments({ userId: oldId }), 0, 'its link goes too');
  assert.ok(await account('new@example.com'), 'a recent sign-up stays');
});

test('every sign-in is recorded: confirming the address and logging in', async () => {
  await confirmedAccount('ana@example.com');
  const confirmed = await account('ana@example.com');
  assert.ok(confirmed?.lastSignInAt && confirmed.lastSignInAt > daysAgo(1));

  await backdate('ana@example.com', { $set: { lastSignInAt: daysAgo(100) } });
  assert.equal((await app.post('/api/saas/auth/login', { email: 'ana@example.com', password: PASSWORD })).status, 200);
  const loggedIn = await account('ana@example.com');
  assert.ok(loggedIn?.lastSignInAt && loggedIn.lastSignInAt > daysAgo(1));
});

test('a confirmed account is deleted after 6 months without a sign-in; older accounts start counting now', async () => {
  await confirmedAccount('idle@example.com');
  await confirmedAccount('legacy@example.com');
  await backdate('idle@example.com', { $set: { lastSignInAt: daysAgo(retention.INACTIVE_ACCOUNT_DAYS + 1) } });
  // Confirmed a year ago, before sign-ins were recorded.
  await backdate('legacy@example.com', { $set: { emailVerifiedAt: daysAgo(365) }, $unset: { lastSignInAt: '' } });

  assert.deepEqual(await retention.deleteExpiredAccounts(), { deleted: 1, failed: 0 });
  assert.equal(await account('idle@example.com'), null);
  const legacy = await account('legacy@example.com');
  assert.ok(legacy?.lastSignInAt && legacy.lastSignInAt > daysAgo(1), 'an account without a recorded sign-in gets six months from now');
  assert.ok(await account('ana@example.com'), 'an account in use stays');
});

test('an account Stripe can’t remove stays, to be tried again on the next sweep', async () => {
  // This test API has no Stripe key, so deleting the Stripe customer fails.
  await confirmedAccount('paid@example.com');
  await backdate('paid@example.com', { $set: { stripeCustomerId: 'cus_test_1', lastSignInAt: daysAgo(retention.INACTIVE_ACCOUNT_DAYS + 1) } });

  assert.deepEqual(await retention.deleteExpiredAccounts(), { deleted: 0, failed: 1 });
  assert.ok(await account('paid@example.com'));
});
