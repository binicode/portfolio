/** Lower-case ASCII words joined by hyphens: "Cookies and local storage" → "cookies-and-local-storage". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
