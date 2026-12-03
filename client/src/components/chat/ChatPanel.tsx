'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowRight, ArrowUp, Sparkles, X } from 'lucide-react';
import { getChatHistory, getOrCreateSessionId, streamChatMessage } from '@/lib/ai-chat-client';
import type { ChatMessage, RetrievedSource } from '@/types/chat';
import type { AssistantMode } from './chat-events';
import DiscoveryFlow from './DiscoveryFlow';
import { PLANNER_NOTE } from '@/lib/site';

interface DisplayMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: RetrievedSource[];
}

interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  mode: AssistantMode;
  onModeChange: (mode: AssistantMode) => void;
  /** Discovery's preselected project type; a new nonce restarts discovery with it. */
  seed?: { build: string; nonce: number } | null;
  /** A question to place in the chat box; a new nonce places it again. */
  prompt?: { text: string; nonce: number } | null;
}

const MODES: Array<{ id: AssistantMode; label: string }> = [
  { id: 'chat', label: 'Ask a question' },
  { id: 'discovery', label: 'Plan a project' },
];

// Each suggestion maps to a knowledge-base source (server/src/modules/ai-chat/
// knowledge-base.content.ts), so a first click always gets a grounded answer.
// Each one is answered by the seeded knowledge base
// (server/src/modules/ai-chat/knowledge-base.content.ts).
const FOCUSABLE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Wraps Tab and Shift+Tab at the panel's first and last focusable elements. */
function trapFocus(e: { shiftKey: boolean; preventDefault: () => void }, panel: HTMLElement | null) {
  if (!panel) return;
  const focusables = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  // Focus on a non-tabbable spot inside (the scrolling log) moves on naturally.
  const outside = !panel.contains(active);
  if (e.shiftKey && (active === first || outside)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (active === last || outside)) {
    e.preventDefault();
    first.focus();
  }
}

const SUGGESTIONS = ['What have you shipped?', 'How do you handle payments?', 'What is your background?'];

/**
 * Loaded on demand by ChatLauncher. Two modes: chat (per-visitor session id
 * in localStorage, history on first open, streamed answers with retrieved
 * sources) and project discovery (DiscoveryFlow).
 */
export default function ChatPanel({ isOpen, onClose, mode, onModeChange, seed, prompt }: ChatPanelProps) {
  // The panel is only ever mounted in the browser, after the visitor opens
  // it, so reading localStorage during the first render is safe.
  const [sessionId] = useState(getOrCreateSessionId);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // A prefilled question ("Ask how it was built") replaces the draft once
  // per request. Adjusted during render, React's pattern for state that
  // follows a prop, so no effect re-renders the panel.
  // Starts at 0 so a question that opened the panel for the first time is placed too.
  const [placedPrompt, setPlacedPrompt] = useState(0);
  if (prompt && prompt.nonce !== placedPrompt) {
    setPlacedPrompt(prompt.nonce);
    setInput(prompt.text);
  }

  // Load the visitor's previous thread once, when the panel first mounts.
  useEffect(() => {
    let cancelled = false;
    getChatHistory(sessionId)
      .then((history) => {
        if (cancelled) return;
        setMessages(
          history.messages.map((message: ChatMessage) => ({
            role: message.role,
            content: message.content,
          })),
        );
      })
      .catch(() => {
        // No history yet, or the API is unreachable: start with an empty thread.
      });
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  // On open, mode switch or a placed question, focus where the visitor acts
  // next: the message box (caret at the end, ready to send), or the current
  // discovery question (marked data-autofocus).
  const promptNonce = prompt?.nonce;
  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'chat') {
      const box = inputRef.current;
      box?.focus();
      box?.setSelectionRange(box.value.length, box.value.length);
    } else {
      panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
    }
  }, [isOpen, mode, promptNonce]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [messages]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || !sessionId || isStreaming) {
      return;
    }

    setMessages((prev) => [...prev, { role: 'user', content: trimmed }, { role: 'assistant', content: '' }]);
    setInput('');
    setIsStreaming(true);

    const updateLast = (fn: (last: DisplayMessage) => DisplayMessage) =>
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = fn(next[next.length - 1]);
        return next;
      });

    try {
      await streamChatMessage(sessionId, trimmed, (event) => {
        if (event.type === 'token') {
          updateLast((last) => ({ ...last, content: last.content + event.content }));
        } else if (event.type === 'done') {
          updateLast((last) => ({ ...last, sources: event.retrievedSources }));
          setIsStreaming(false);
        } else if (event.type === 'error') {
          updateLast((last) => ({
            ...last,
            content: last.content ? `${last.content}\n\n${event.message}` : event.message,
          }));
          setIsStreaming(false);
        }
      });
    } catch {
      updateLast((last) => ({
        ...last,
        content: last.content || 'The assistant is offline. Try again soon.',
      }));
      setIsStreaming(false);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void send(input);
    }
  }

  return (
    <div
      ref={panelRef}
      id="assistant-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assistant-title"
      hidden={!isOpen}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
        // Tab stays inside the panel while it is open: on phones it covers
        // the page, so focus behind it would be invisible. Escape or the
        // close button leave, and focus returns to the opener (ChatLauncher).
        if (e.key === 'Tab') trapFocus(e, panelRef.current);
      }}
      // Phones: from just under the header to 12px above Netlify's badge
      // (--badge-h), so the brief and its form have room. From 640px: a 26rem
      // panel at the bottom right, 24px in from the edge and above the badge.
      className="fixed bottom-[calc(max(var(--badge-h),env(safe-area-inset-bottom))+0.75rem)] right-3 top-[calc(var(--header-h)+0.5rem)] z-40 flex w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-panel bg-surface text-foreground shadow-pop motion-safe:animate-fade-in sm:bottom-[calc(var(--badge-h)+1.5rem)] sm:right-6 sm:top-auto sm:h-[min(36rem,calc(100dvh-var(--header-h)-var(--badge-h)-2.5rem))] sm:w-[26rem]"
    >
      {/* The title carries the header button's sparkle, so the panel reads as
          what that button opened; the modes are marked like the header's
          current page, with an aqua line. */}
      <div className="border-b border-border px-5">
        <div className="flex h-14 items-center justify-between">
          <h2 id="assistant-title" className="flex items-center gap-2 text-body-sm font-semibold">
            <Sparkles aria-hidden="true" className="size-4 text-primary" strokeWidth={1.75} />
            Portfolio assistant
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            className="-mr-3 grid size-11 place-items-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-subtle hover:text-foreground"
          >
            <X aria-hidden="true" className="size-4.5" strokeWidth={1.75} />
          </button>
        </div>
        <div role="group" aria-label="Assistant mode" className="-mb-px flex gap-6">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={mode === item.id}
              onClick={() => onModeChange(item.id)}
              className={`h-11 border-b-2 text-body-sm font-medium transition-colors duration-150 ${
                mode === item.id ? 'border-path text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'discovery' ? (
        // Keyed by the seed so "Plan a similar project" re-reads saved
        // progress and applies its preselection.
        <DiscoveryFlow key={seed?.nonce ?? 0} seed={seed?.build} onAsk={() => onModeChange('chat')} />
      ) : (
        <>
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-busy={isStreaming}
        className="flex-1 scroll-py-3 space-y-5 overflow-y-auto overscroll-contain px-5 py-5"
      >
        {messages.length === 0 && (
          <div>
            <p className="text-body-sm text-foreground/80">Ask about my work, stack or background. Answers cite my notes.</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onClick={() => void send(suggestion)}
                    disabled={!sessionId || isStreaming}
                    className="min-h-10 rounded-full border border-input px-4 py-2 text-left text-body-sm leading-snug text-foreground transition-colors duration-150 hover:border-primary/70 disabled:opacity-45 pointer-coarse:min-h-11"
                  >
                    {suggestion}
                  </button>
                </li>
              ))}
            </ul>
            {/* The way on to the planner: the one panel here that asks for an
                action, so it is glass, with the aqua disc of the site's
                calls to action. */}
            <button
              type="button"
              onClick={() => onModeChange('discovery')}
              className="glass group mt-6 flex w-full items-center gap-4 rounded-panel px-4 py-4 text-left transition-[border-color] duration-150 hover:border-primary/45"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-body-sm font-semibold">Planning a project?</span>
                <span className="mt-0.5 block text-caption text-muted-foreground">{PLANNER_NOTE}</span>
              </span>
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <ArrowRight className="size-4 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" strokeWidth={2} />
              </span>
            </button>
          </div>
        )}

        {/* The visitor's words sit in a sunken bubble on the right; the
            assistant's answers are plain text at full width, easier to read
            and to copy. Aqua stays for actions. */}
        {messages.map((message, index) => {
          const isUser = message.role === 'user';
          const isPending = isStreaming && index === messages.length - 1 && !message.content;
          return (
            <div key={index} className={isUser ? 'flex justify-end pl-10' : undefined}>
              <p className="sr-only">{isUser ? 'You said' : 'Assistant said'}</p>
              <div
                className={`whitespace-pre-wrap text-body-sm ${
                  isUser ? 'rounded-panel border border-border bg-subtle px-4 py-2.5' : 'leading-relaxed text-foreground/90'
                }`}
              >
                {isPending ? <span className="text-muted-foreground">Thinking…</span> : message.content}
              </div>
              {message.sources && message.sources.length > 0 && (
                <p className="mt-2 text-caption text-muted-foreground">
                  Sources: {message.sources.map((s) => s.sourceTitle).join(', ')}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* After an answer: from learning what I can do to planning the project. */}
      {!isStreaming && messages.some((message) => message.role === 'assistant' && message.content) && (
        <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-1">
          {/* The button says it alone where both don't fit on one line. */}
          <p className="text-caption text-muted-foreground max-[22.5rem]:hidden">Have a project in mind?</p>
          <button
            type="button"
            onClick={() => onModeChange('discovery')}
            className="group inline-flex h-10 items-center gap-1.5 whitespace-nowrap text-body-sm font-semibold text-foreground"
          >
            Plan it in 2 minutes
            <ArrowRight
              aria-hidden="true"
              className="size-4 text-primary transition-transform duration-150 motion-safe:group-hover:translate-x-0.5"
              strokeWidth={1.75}
            />
          </button>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
        className="flex items-end gap-2 border-t border-border p-3"
      >
        <label htmlFor="assistant-input" className="sr-only">
          Message
        </label>
        <textarea
          ref={inputRef}
          id="assistant-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Ask a question"
          disabled={isStreaming}
          className="max-h-32 min-h-11 flex-1 resize-none rounded-control border border-input bg-subtle px-3.5 py-2.5 text-body-sm leading-6 text-foreground transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground hover:border-foreground/60 focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/25 disabled:opacity-60 pointer-coarse:py-2 pointer-coarse:text-base"
        />
        {/* The send button is the site's aqua disc. */}
        <button
          type="submit"
          disabled={isStreaming || !input.trim()}
          aria-label="Send message"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-[background-color,opacity] duration-150 hover:bg-primary-hover disabled:opacity-40"
        >
          <ArrowUp aria-hidden="true" className="size-4.5" strokeWidth={2} />
        </button>
      </form>
        </>
      )}
    </div>
  );
}
