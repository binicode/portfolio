'use client';

import { useSyncExternalStore } from 'react';
import { THEME_STORAGE_KEY, isTheme, type Theme } from '@/lib/theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

const deviceTheme = (): Theme => (window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light');

// What the page shows: the stored override (set on <html> before the first
// paint by THEME_SCRIPT), or else the device's setting.
function shownTheme(): Theme {
  const override = document.documentElement.dataset.theme;
  return isTheme(override) ? override : deviceTheme();
}

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

// Picking the device's own setting clears the override, so the page follows
// the device again; picking the other one stores it on this device.
function applyTheme(theme: Theme) {
  const followsDevice = theme === deviceTheme();
  try {
    if (followsDevice) localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage blocked: the choice still holds for this page view.
  }
  if (followsDevice) delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const media = window.matchMedia(DARK_QUERY);
  // Another tab changed the choice: show the same here.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) return;
    if (isTheme(event.newValue)) document.documentElement.dataset.theme = event.newValue;
    else delete document.documentElement.dataset.theme;
    notify();
  };
  media.addEventListener('change', listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    media.removeEventListener('change', listener);
    window.removeEventListener('storage', onStorage);
  };
}

// A disc, half filled: the same mark in both themes.
function ThemeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" />
    </svg>
  );
}

/**
 * The theme switch: one toggle, "Dark theme", pressed while the page is
 * dark. `icon` is the header's round button (768px and up); `row` is the
 * phone menu's full-width row, with its state in words.
 *
 * The server cannot know the visitor's theme, so the button appears once
 * the page is interactive; its box is reserved from the start, so nothing
 * moves, and a page without JavaScript never shows a control that does
 * nothing (the device setting still applies through CSS).
 */
export default function ThemeSwitch({ variant = 'icon' }: { variant?: 'icon' | 'row' }) {
  const theme = useSyncExternalStore<Theme | null>(subscribe, shownTheme, () => null);
  const dark = theme === 'dark';
  const toggle = () => applyTheme(dark ? 'light' : 'dark');

  if (variant === 'row') {
    return (
      <div className="min-h-14">
        {theme && (
          <button
            type="button"
            aria-pressed={dark}
            onClick={toggle}
            className="flex min-h-14 w-full items-center justify-between gap-4 text-left font-semibold"
          >
            <span className="flex items-center gap-3">
              <ThemeIcon />
              Dark theme
            </span>
            <span aria-hidden="true" className="text-muted-foreground">
              {dark ? 'On' : 'Off'}
            </span>
          </button>
        )}
      </div>
    );
  }

  return (
    <span className="inline-flex h-10 w-10 shrink-0">
      {theme && (
        <button
          type="button"
          aria-pressed={dark}
          aria-label="Dark theme"
          onClick={toggle}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors duration-150 hover:border-input"
        >
          <ThemeIcon />
        </button>
      )}
    </span>
  );
}
