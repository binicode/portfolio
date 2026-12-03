/**
 * The monogram: a "B" cut from one block, its two counters and a notch at
 * the foot drawn as negative space. Decorative wherever it appears next to
 * the name; the caller labels the link around it.
 */
export default function LogoMark({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      <path
        fillRule="evenodd"
        d="M3 2h10.2l4.6 4.4-3.4 4.3 4.6 5.1L13.8 22H9.2L3 15.6zM8 6.2v3.9h4.3l1.5-1.9-2-2zm0 7.6v4h5l1.7-2-1.8-2zM3 18.2 6.6 22H3z"
      />
    </svg>
  );
}
