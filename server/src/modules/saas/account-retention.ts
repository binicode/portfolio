import type { Types } from 'mongoose';
import { inBackground } from '../../core/background.js';
import { isDatabaseReady } from '../../core/config/db.js';
import { log } from '../../core/logger.js';
import { deleteAccountTokens } from './account-tokens.js';
import { SaasUserModel } from './saas-user.model.js';
import { deleteStripeCustomer } from './stripe.service.js';

/**
 * Creator Dashboard accounts are kept only while they are used, as the
 * privacy page says:
 * - an account whose address was never confirmed is deleted 7 days after
 *   the last sign-up with it (its link lasts 24 hours, so by then it can't
 *   be confirmed any more; signing up again starts over);
 * - a confirmed account nobody signs in to for 6 months is deleted, with
 *   its Stripe customer (test mode: that ends the test subscription).
 * Deleting an account in Settings removes it at once.
 */
export const UNCONFIRMED_ACCOUNT_DAYS = 7;
export const INACTIVE_ACCOUNT_DAYS = 182;

const DAY_MS = 24 * 60 * 60 * 1000;
const SWEEP_EVERY_MS = 6 * 60 * 60 * 1000;
// A sweep stops after this many; the next one takes the rest.
const SWEEP_BATCH = 200;

/**
 * Deletes an account everywhere. Stripe first: deleting the customer there
 * cancels any subscription at once. If Stripe can't be reached this throws
 * and the account stays, so nothing is left behind at Stripe.
 */
export async function removeAccount(user: { _id: Types.ObjectId; stripeCustomerId?: string }): Promise<void> {
  if (user.stripeCustomerId) await deleteStripeCustomer(user.stripeCustomerId);
  await deleteAccountTokens(user._id);
  await SaasUserModel.deleteOne({ _id: user._id });
}

/** Deletes the accounts past their retention time. Logs and returns counts only, never an address. */
export async function deleteExpiredAccounts(now = new Date()): Promise<{ deleted: number; failed: number }> {
  // Accounts confirmed before sign-ins were recorded start counting now,
  // so none is deleted for an inactivity it had no way to show.
  await SaasUserModel.updateMany(
    { emailVerifiedAt: { $exists: true }, lastSignInAt: { $exists: false } },
    { $set: { lastSignInAt: now } },
    { timestamps: false },
  );

  const unconfirmedBefore = new Date(now.getTime() - UNCONFIRMED_ACCOUNT_DAYS * DAY_MS);
  const inactiveBefore = new Date(now.getTime() - INACTIVE_ACCOUNT_DAYS * DAY_MS);
  const expired = await SaasUserModel.find(
    {
      $or: [
        { emailVerifiedAt: { $exists: false }, updatedAt: { $lt: unconfirmedBefore } },
        { lastSignInAt: { $lt: inactiveBefore } },
      ],
    },
    { _id: 1, stripeCustomerId: 1 },
  )
    .limit(SWEEP_BATCH)
    .lean();

  let deleted = 0;
  let failed = 0;
  for (const user of expired) {
    try {
      await removeAccount(user);
      deleted += 1;
    } catch {
      // Logged by stripe.service.ts; the account is tried again next sweep.
      failed += 1;
    }
  }
  if (deleted > 0 || failed > 0) log.info('Expired Creator Dashboard accounts deleted', { deleted, failed });
  return { deleted, failed };
}

/**
 * Sweeps at start (a free Render instance sleeps when idle and starts again
 * on the next request) and every 6 hours while running. Skipped while the
 * database is unavailable.
 */
export function startAccountRetention(): () => void {
  const sweep = () => {
    if (isDatabaseReady()) inBackground('Deleting expired accounts', () => deleteExpiredAccounts());
  };
  sweep();
  const timer = setInterval(sweep, SWEEP_EVERY_MS);
  timer.unref();
  return () => clearInterval(timer);
}
