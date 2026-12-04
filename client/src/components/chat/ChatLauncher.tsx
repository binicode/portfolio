'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { buttonClasses } from '@/components/ui/button-styles';
import { ASSISTANT_ENTRY_ID, OPEN_CHAT_EVENT, type AssistantMode, type OpenChatDetail } from './chat-events';
import { loadedPanel, loadPanel, type PanelModule } from './load-panel';
import { PANEL_CLOSE, PANEL_ENTRANCE, PANEL_FRAME, trapFocus } from './panel-frame';

type Panel = PanelModule['default'];

/**
 * Hosts the assistant panel on every public page. Any OpenChatButton opens
 * it (requestOpenChat); the header's "Talk to my AI" is always on screen,
 * so there is no floating button of its own.
 *
 * The panel's code loads on intent (OpenChatButton). If it is not in yet
 * when the visitor opens it, as on a touch screen where the tap is the
 * first sign, a shell takes its place at once, so the tap always answers.
 */
export default function ChatLauncher() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [Panel, setPanel] = useState<Panel | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // The shell already played the entrance in this opening: the panel that
  // replaces it appears without it, so the swap does not flicker.
  const [shellShown, setShellShown] = useState(false);
  const [mode, setMode] = useState<AssistantMode>('chat');
  // A project type to preselect in discovery; the nonce makes a repeat
  // request from another button count as new.
  const [seed, setSeed] = useState<{ build: string; nonce: number } | null>(null);
  // A question to place in the chat box, same nonce idea.
  const [prompt, setPrompt] = useState<{ text: string; nonce: number } | null>(null);
  /** The button that opened the panel; focus returns there on close. */
  const openerRef = useRef<HTMLElement | null>(null);

  const open = useCallback(() => {
    // Already loaded (hover, focus or press on a button): render it in the same update.
    const loaded = loadedPanel();
    if (loaded) setPanel(() => loaded.default);
    setHasOpened(true);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    setShellShown(false);
    // A failed load is tried again on the next opening.
    setLoadFailed(false);
    const opener = openerRef.current;
    openerRef.current = null;
    opener?.focus();
    // The opener may be gone or hidden (a closed mobile menu): use the header's entry.
    if (!opener || document.activeElement !== opener) document.getElementById(ASSISTANT_ENTRY_ID)?.focus();
  }, []);

  useEffect(() => {
    const onRequest = (event: Event) => {
      const detail = (event as CustomEvent<OpenChatDetail | null>).detail;
      if (detail?.mode) setMode(detail.mode);
      if (detail?.build) setSeed((prev) => ({ build: detail.build!, nonce: (prev?.nonce ?? 0) + 1 }));
      if (detail?.question) setPrompt((prev) => ({ text: detail.question!, nonce: (prev?.nonce ?? 0) + 1 }));
      if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
        openerRef.current = document.activeElement;
      }
      open();
    };
    window.addEventListener(OPEN_CHAT_EVENT, onRequest);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onRequest);
  }, [open]);

  // Open before the code is in: fetch it (again after "Try again", or on
  // the next opening after a failure).
  useEffect(() => {
    if (!isOpen || Panel) return;
    let cancelled = false;
    loadPanel().then(
      (module) => {
        if (!cancelled) setPanel(() => module.default);
      },
      () => {
        if (!cancelled) setLoadFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [isOpen, Panel, attempt]);

  if (!hasOpened) return null;

  if (!Panel) {
    if (!isOpen) return null;
    // State that follows the render, React's pattern for it: no extra effect.
    if (!shellShown) setShellShown(true);
    return (
      <PanelShell
        failed={loadFailed}
        onClose={close}
        onRetry={() => {
          setLoadFailed(false);
          setAttempt((n) => n + 1);
        }}
      />
    );
  }

  return (
    <Panel
      isOpen={isOpen}
      onClose={close}
      mode={mode}
      onModeChange={setMode}
      seed={seed}
      prompt={prompt}
      animate={!shellShown}
    />
  );
}

interface PanelShellProps {
  failed: boolean;
  onClose: () => void;
  onRetry: () => void;
}

/** The panel's frame and title while its code loads, or a way to retry if it could not. */
function PanelShell({ failed, onClose, onRetry }: PanelShellProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Focus moves into the dialog at once; the panel then focuses its message box.
  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-shell-title"
      aria-busy={!failed}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
        if (e.key === 'Tab') trapFocus(e, ref.current);
      }}
      className={`${PANEL_FRAME} ${PANEL_ENTRANCE} outline-none`}
    >
      <div className="border-b border-border px-5">
        <div className="flex h-14 items-center justify-between">
          <h2 id="assistant-shell-title" className="flex items-center gap-2 text-body-sm font-semibold">
            <Sparkles aria-hidden="true" className="size-4 text-primary" strokeWidth={1.75} />
            Portfolio assistant
          </h2>
          <button type="button" onClick={onClose} aria-label="Close assistant" className={PANEL_CLOSE}>
            <X aria-hidden="true" className="size-4.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
      <div className="grid flex-1 place-items-center px-6 py-10 text-center">
        {failed ? (
          <div role="alert" className="max-w-[18rem]">
            <p className="text-body-sm text-foreground/80">The assistant did not load. Check your connection, then try again.</p>
            <button type="button" onClick={onRetry} className={buttonClasses('secondary', 'sm', 'mt-5')}>
              Try again
            </button>
          </div>
        ) : (
          <p role="status" className="text-body-sm text-muted-foreground">
            Opening the assistant…
          </p>
        )}
      </div>
    </div>
  );
}
