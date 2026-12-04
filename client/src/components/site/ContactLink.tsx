import { clientEnv } from '@/lib/config';
import { contactHref } from '@/lib/site';

/**
 * How to reach me, for the end of a sentence on the legal pages ("To ask,
 * <ContactLink />."): "email <address>" when the public contact address is
 * set (NEXT_PUBLIC_CONTACT_EMAIL, also the footer's Email link), else
 * "message me on LinkedIn". The address lives in the environment, not here.
 */
export default function ContactLink() {
  const email = clientEnv.NEXT_PUBLIC_CONTACT_EMAIL;
  if (email) {
    return (
      <>
        email{' '}
        <a href={`mailto:${email}`} className="link text-foreground">
          {email}
        </a>
      </>
    );
  }
  return (
    <a href={contactHref} target="_blank" rel="noopener noreferrer" className="link text-foreground">
      message me on LinkedIn
    </a>
  );
}
