/**
 * Public environment configuration.
 *
 * NEXT_PUBLIC_* values are inlined at build time, so they are read with
 * literal `process.env.X` expressions (dynamic access is not inlined).
 * Validation is a few lines of plain code rather than a schema library:
 * this module is imported by browser code (the chat widget), and a
 * validation library here previously shipped ~64 KB of JavaScript to
 * every public page.
 */

function requireUrl(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing ${name} — check client/.env.local`);
  }
  try {
    new URL(value);
  } catch {
    throw new Error(`${name} must be an absolute URL — check client/.env.local`);
  }
  return value;
}

// Optional: a value that isn't a plain address is ignored rather than
// rendered into a mailto: link. No "?", "&", "%" or ",": they would add
// recipients or headers to the link.
export function optionalEmail(value: string | undefined): string | undefined {
  const email = value?.trim();
  return email && /^[A-Za-z0-9._+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(email) ? email : undefined;
}

export const clientEnv = {
  NEXT_PUBLIC_API_URL: requireUrl('NEXT_PUBLIC_API_URL', process.env.NEXT_PUBLIC_API_URL),
  NEXT_PUBLIC_SITE_URL: requireUrl('NEXT_PUBLIC_SITE_URL', process.env.NEXT_PUBLIC_SITE_URL),
  /** The public contact address; the footer shows "Email" only when it is set. */
  NEXT_PUBLIC_CONTACT_EMAIL: optionalEmail(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
} as const;
