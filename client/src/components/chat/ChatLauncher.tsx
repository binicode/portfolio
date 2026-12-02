'use client';

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { OPEN_CHAT_EVENT, type AssistantMode, type OpenChatDetail } from './chat-events';
import { ASSISTANT_ENTRY_ID, loadPanel } from './load-panel';

const ChatPanel = lazy(loadPanel);

/**
 * Hosts the assistant panel on every public page. Any OpenChatButton opens
 * it (requestOpenChat); the header's "Talk to my AI" is always on screen,
 * so there is no floating button of its own.
 */
export default function ChatLauncher() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [mode, setMode] = useState<AssistantMode>('chat');
  // A project type to preselect in discovery; the nonce makes a repeat
  // request from another button count as new.
  const [seed, setSeed] = useState<{ build: string; nonce: number } | null>(null);
  // A question to place in the chat box, same nonce idea.
  const [prompt, setPrompt] = useState<{ text: string; nonce: number } | null>(null);
  /** The button that opened the panel; focus returns there on close. */
  const openerRef = useRef<HTMLElement | null>(null);

  const open = useCallback(() => {
    setHasOpened(true);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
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

  if (!hasOpened) return null;
  return (
    <Suspense fallback={null}>
      <ChatPanel isOpen={isOpen} onClose={close} mode={mode} onModeChange={setMode} seed={seed} prompt={prompt} />
    </Suspense>
  );
}
