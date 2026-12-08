import Stripe from 'stripe';
import { env } from '../../core/config/env.js';
import { AppError } from '../../core/middleware/errorHandler.js';
import { CHECKOUT_TEST_MODE_NOTE, STRIPE_API_VERSION, isLiveStripeKey, verifyStripeEvent } from './stripe-events.js';
import { errorFields, log } from '../../core/logger.js';

// What a visitor sees when Stripe fails. Stripe's own message (which can
// name prices, accounts or key fragments) is logged here, never returned.
const BILLING_UNAVAILABLE = 'Billing is unavailable right now. Try again in a minute.';

function billingError(context: string, error: unknown): AppError {
  log.error('Stripe request failed', { context, ...errorFields(error) });
  return new AppError(BILLING_UNAVAILABLE, 502);
}

// Created on first use, and only when a key is configured: the SDK throws
// when given no key, which used to stop the whole API from starting
// without billing set up.
let client: Stripe | null = null;
let testClient: Stripe | null = null;

/** Tests only: use this client (pointed at a local fake Stripe) instead of the real one; null restores it. */
export function setStripeClientForTests(stripeClient: Stripe | null): void {
  if (env.NODE_ENV !== 'test') throw new Error('setStripeClientForTests is for tests only');
  testClient = stripeClient;
}

function stripe(): Stripe {
  if (testClient) return testClient;
  if (!env.STRIPE_SECRET_KEY) {
    log.error('Stripe: STRIPE_SECRET_KEY is not set; billing is off');
    throw new AppError(BILLING_UNAVAILABLE, 503);
  }
  // No real payment is taken here (docs/deploy.md, "Launch"): a live key
  // turns billing off rather than charge anyone.
  if (isLiveStripeKey(env.STRIPE_SECRET_KEY)) {
    log.error('Stripe: STRIPE_SECRET_KEY is a live-mode key; billing runs in test mode only, so it is off');
    throw new AppError(BILLING_UNAVAILABLE, 503);
  }
  client ??= new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: STRIPE_API_VERSION });
  return client;
}

/**
 * Creates a new Stripe Customer. Does NOT persist the returned id
 * anywhere — this file only talks to the Stripe API, never to
 * MongoDB. The caller (billing.controller.ts) is responsible for
 * saving it onto the SaasUser document.
 *
 * Idempotent per account: the key is the account's id (opaque, no personal
 * data, as Stripe advises). If saving the id failed after Stripe created
 * the customer, or two checkouts race, a retry within Stripe's 24-hour
 * window gets the same customer back instead of a duplicate.
 */
export async function createStripeCustomer(email: string, accountId: string): Promise<string> {
  const stripeClient = stripe();
  try {
    const customer = await stripeClient.customers.create({ email }, { idempotencyKey: `customer-create/${accountId}` });
    return customer.id;
  } catch (error) {
    throw billingError('creating a customer', error);
  }
}

/**
 * Creates a test-mode Checkout Session in subscription mode for the
 * single Pro price this MVP sells. Hardcodes STRIPE_PRO_PRICE_ID
 * rather than accepting a priceId parameter — see file-level note on
 * why a single-tier MVP doesn't need that flexibility yet.
 */
export async function createSubscriptionCheckoutSession(
  stripeCustomerId: string,
  successUrl: string,
  cancelUrl: string,
): Promise<string> {
  if (!env.STRIPE_PRO_PRICE_ID) {
    log.error('Stripe: STRIPE_PRO_PRICE_ID is not set; checkout is off');
    throw new AppError(BILLING_UNAVAILABLE, 503);
  }

  const stripeClient = stripe();
  try {
    const session = await stripeClient.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: 'subscription',
      line_items: [{ price: env.STRIPE_PRO_PRICE_ID, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      custom_text: { submit: { message: CHECKOUT_TEST_MODE_NOTE } },
    });

    if (!session.url) {
      throw billingError('creating a Checkout Session', 'no checkout URL returned');
    }

    return session.url;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw billingError('creating a Checkout Session', error);
  }
}

/**
 * Verifies a webhook payload's signature and returns the parsed event.
 * Requires the RAW request body (a Buffer), not JSON-parsed — Stripe
 * signs the exact bytes it sent. If express.json() has already parsed
 * and re-serialized the body before this runs, verification fails even
 * for a genuine, unmodified request from Stripe. Ensuring this
 * function receives the untouched raw body is the webhook route's
 * responsibility, not this file's.
 */
export function verifyWebhookSignature(rawBody: Buffer, signature: string): Stripe.Event {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    // 503: Stripe retries the event later, once the secret is set.
    log.error('Stripe: STRIPE_WEBHOOK_SECRET is not set; webhooks are refused');
    throw new AppError(BILLING_UNAVAILABLE, 503);
  }

  const stripeClient = stripe();
  try {
    return verifyStripeEvent(stripeClient.webhooks, rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch {
    throw new AppError('Invalid webhook signature', 400);
  }
}
/**
 * A Stripe customer portal session for this customer: update the card,
 * see invoices, cancel. What the portal offers is set in the Stripe
 * Dashboard (Settings > Billing > Customer portal).
 */
export async function createBillingPortalSession(stripeCustomerId: string, returnUrl: string): Promise<string> {
  const stripeClient = stripe();
  try {
    const session = await stripeClient.billingPortal.sessions.create({ customer: stripeCustomerId, return_url: returnUrl });
    return session.url;
  } catch (error) {
    throw billingError('creating a portal session', error);
  }
}

/**
 * Deletes the customer at Stripe, which also cancels its subscriptions at
 * once (no further charges). A customer Stripe no longer has counts as
 * deleted. Stripe keeps its own records of past payments.
 */
export async function deleteStripeCustomer(stripeCustomerId: string): Promise<void> {
  const stripeClient = stripe();
  try {
    await stripeClient.customers.del(stripeCustomerId);
  } catch (error) {
    if ((error as { code?: unknown }).code === 'resource_missing') return;
    throw billingError('deleting a customer', error);
  }
}
