/**
 * The colour theme. The site follows the device (prefers-color-scheme,
 * in globals.css); the header switch (components/site/ThemeSwitch.tsx)
 * stores an override on this device, and THEME_SCRIPT applies it as
 * <html data-theme> before the first paint (app/layout.tsx).
 */
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'theme';

export const isTheme = (value: unknown): value is Theme => value === 'light' || value === 'dark';

/**
 * Runs synchronously in <head>, before the body is parsed: reads the stored
 * override, accepts only the two known values, and never throws (storage
 * can be blocked). The CSP allows inline scripts (lib/security-headers.ts).
 */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
