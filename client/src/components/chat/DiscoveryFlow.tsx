'use client';

import { Fragment, useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy, Pencil } from 'lucide-react';
import { streamDiscovery } from '@/lib/ai-chat-client';
import { copyText } from '@/lib/copy-text';
import { CONTACT_MAX, NAME_MAX, contactKind, validateInquiry, type ContactKind, type InquiryErrors } from '@/lib/inquiry';
import { sendInquiry } from '@/lib/inquiry-client';
import { buttonClasses } from '@/components/ui/button-styles';
import { fieldControlClasses, fieldErrorClasses, fieldLabelClasses } from '@/components/ui/field-styles';
import BriefText from './BriefText';
import {
  NOT_SURE,
  OTHER,
  SKIPPED,
  activeQuestions,
  answer,
  describe,
  fallbackBrief,
  fallbackInsight,
  isBuildType,
  nextQuestion,
  progress,
  recall,
  rewind,
  transcript,
  type Answers,
  type OtherText,
  type Question,
} from '@/lib/discovery/flow';
import { contactHref, PLANNER_NOTE } from '@/lib/site';

const STORAGE_KEY = 'assistant-discovery-v1';
/** No first word from the AI within this long: the built-in text shows instead. */
const FIRST_TOKEN_MS = { insight: 4000, brief: 6000 } as const;
const TOTAL_MS = { insight: 12000, brief: 30000 } as const;
/** Choices that stand alone in a multiple-choice answer. */
const EXCLUSIVE = new Set([NOT_SURE, 'none']);
const OTHER_MAX = 120;

type Kind = 'insight' | 'brief';

interface Saved {
  answers: Answers;
  other: OtherText;
  insights: Record<string, string>;
  brief: string;
  /** Set once this brief was sent: how I'll reply. The name and address aren't kept here. */
  sentVia: ContactKind | null;
}

const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === 'string');

function load(): Saved {
  const saved: Saved = { answers: {}, other: {}, insights: {}, brief: '', sentVia: null };
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, unknown>;
    for (const [id, values] of Object.entries((raw.answers ?? {}) as Record<string, unknown>)) {
      if (strings(values)) saved.answers[id] = values;
    }
    for (const key of ['other', 'insights'] as const) {
      for (const [id, text] of Object.entries((raw[key] ?? {}) as Record<string, unknown>)) {
        if (typeof text === 'string') saved[key][id] = text;
      }
    }
    if (typeof raw.brief === 'string') saved.brief = raw.brief;
    if (saved.brief && (raw.sentVia === 'email' || raw.sentVia === 'linkedin')) saved.sentVia = raw.sentVia;
  } catch {
    // Storage blocked or unreadable: start fresh.
  }
  // A recommendation still on its way when the panel closed: use the built-in one.
  for (const question of activeQuestions(saved.answers)) {
    const values = saved.answers[question.id];
    if (question.insight && values && !values.includes(SKIPPED) && !saved.insights[question.id]) {
      saved.insights[question.id] = fallbackInsight(question.id, saved.answers);
    }
  }
  return saved;
}

/** Keeps entries for questions that are still answered (minus `except`). */
function keep(record: Record<string, string>, answers: Answers, except?: string): Record<string, string> {
  return Object.fromEntries(Object.entries(record).filter(([id]) => id in answers && id !== except));
}

/**
 * Project discovery inside the assistant panel: one question at a time,
 * answered by picking options. The questions come from lib/discovery/flow
 * (instant, always valid); the AI adds a short recommendation at two
 * checkpoints and writes the brief at the end. When the AI is slow or down,
 * built-in text takes its place, so the flow never stalls.
 *
 * Progress stays in this browser's localStorage. Besides the AI requests,
 * nothing leaves the browser until the visitor presses Send brief, which
 * posts the brief, answers, name and reply address (POST /inquiries). If
 * that fails, "Copy brief and message me" (LinkedIn) takes its place.
 */
interface DiscoveryFlowProps {
  /** A project type to preselect, from "Plan a similar project". Used only with nothing in progress. */
  seed?: string;
  /** Switches the panel to chat, for a question before (or instead of) sending the brief. */
  onAsk?: () => void;
}

export default function DiscoveryFlow({ seed, onAsk }: DiscoveryFlowProps) {
  const [initial] = useState(load);
  const [answers, setAnswers] = useState(initial.answers);
  const [other, setOther] = useState(initial.other);
  const [insights, setInsights] = useState(initial.insights);
  const [brief, setBrief] = useState(initial.brief);
  const [streaming, setStreaming] = useState<{ kind: Kind; id: string; text: string } | null>(null);
  // Preselected, not answered: the visitor confirms it with one tap.
  const [draft, setDraft] = useState<string[]>(() =>
    Object.keys(initial.answers).length === 0 && isBuildType(seed) ? [seed] : [],
  );
  const [otherDraft, setOtherDraft] = useState('');
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');
  const [sentVia, setSentVia] = useState(initial.sentVia);
  /** Sending the brief: 'failed' and 'limited' swap the form for the LinkedIn route. */
  const [sendState, setSendState] = useState<'idle' | 'sending' | 'failed' | 'limited'>('idle');
  // Kept in memory only, and across Start over, for a second project.
  const [fields, setFields] = useState({ name: '', contact: '' });
  const [errors, setErrors] = useState<InquiryErrors>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const trapRef = useRef<HTMLInputElement>(null);
  const sendRun = useRef(0);
  /** Answers from before an edit, offered again as each later question returns. */
  const [remembered, setRemembered] = useState<{ answers: Answers; other: OtherText }>({ answers: {}, other: {} });
  const requestRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  /** Set by every step; the next render moves focus to the new question. */
  const wantFocus = useRef(true);

  const question = streaming ? null : nextQuestion(answers);
  const { step, total, done } = progress(answers);
  const answered = activeQuestions(answers).filter((item) => item.id in answers);
  const briefText = streaming?.kind === 'brief' ? streaming.text : brief;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ answers, other, insights, brief, sentVia }));
    } catch {
      // Private mode or storage full: the flow still works for this visit.
    }
  }, [answers, other, insights, brief, sentVia]);

  // Closing discovery (switching to chat) stops any answer still streaming;
  // clearing the ref keeps its handlers from starting anything after.
  useEffect(
    () => () => {
      requestRef.current?.abort();
      requestRef.current = null;
    },
    [],
  );

  // Each step scrolls the latest answer (or the brief) to the top, so the
  // recommendation and next question below it are read together rather
  // than scrolled past. Picking options doesn't move anything.
  const scrollKey = `${answered.map((item) => item.id).join()}|${streaming?.kind ?? ''}|${done && !streaming}`;
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const anchor = el.querySelector<HTMLElement>('[data-anchor]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ top: anchor ? anchor.offsetTop - 12 : 0, behavior: reduce ? 'auto' : 'smooth' });
  }, [scrollKey]);

  // After each step, focus the next thing to act on. While the assistant is
  // writing there's nothing to act on yet, so focus waits on the scroll area
  // instead of falling out of the dialog.
  useEffect(() => {
    if (!wantFocus.current || !scrollRef.current) return;
    const target = scrollRef.current.querySelector<HTMLElement>('[data-autofocus]');
    if (target) {
      target.focus({ preventScroll: true });
      wantFocus.current = false;
    } else if (!scrollRef.current.contains(document.activeElement)) {
      scrollRef.current.focus({ preventScroll: true });
    }
  });

  function cancel() {
    requestRef.current?.abort();
    requestRef.current = null;
    setStreaming(null);
  }

  /** A changed or new brief hasn't been sent: back to the form. */
  function resetSend() {
    // A send still in flight belongs to the old brief: its result is ignored.
    sendRun.current += 1;
    setCopied('idle');
    setSentVia(null);
    setSendState('idle');
    setErrors({});
  }

  /** Streams an insight or the brief; built-in text replaces it on silence, error or timeout. */
  function stream(kind: Kind, id: string, nextAnswers: Answers, nextOther: OtherText) {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    let text = '';
    let settled = false;
    setStreaming({ kind, id, text: '' });

    function settle(useFallback = false) {
      if (settled || requestRef.current !== controller) return;
      settled = true;
      clearTimeout(firstTimer);
      clearTimeout(totalTimer);
      controller.abort();
      requestRef.current = null;
      const value = (!useFallback && text.trim()) || (kind === 'brief' ? fallbackBrief(nextAnswers, nextOther) : fallbackInsight(id, nextAnswers));
      setStreaming(null);
      if (kind === 'brief') {
        setBrief(value);
        return;
      }
      if (value) setInsights((prev) => ({ ...prev, [id]: value }));
      if (!nextQuestion(nextAnswers)) stream('brief', 'brief', nextAnswers, nextOther);
    }

    const firstTimer = setTimeout(() => !text && settle(true), FIRST_TOKEN_MS[kind]);
    // A half-written answer reads worse than the built-in one.
    const totalTimer = setTimeout(() => settle(true), TOTAL_MS[kind]);

    streamDiscovery(
      kind,
      transcript(nextAnswers, nextOther),
      (event) => {
        if (settled) return;
        if (event.type === 'token') {
          text += event.content;
          setStreaming({ kind, id, text });
        } else {
          settle(event.type === 'error');
        }
      },
      controller.signal,
    ).catch(() => settle(true));
  }

  function commit(current: Question, values: string[], otherText = '') {
    const nextAnswers = answer(answers, current.id, values);
    const nextOther = keep(other, nextAnswers, current.id);
    if (values.includes(OTHER) && otherText.trim()) nextOther[current.id] = otherText.trim();
    const upcoming = nextQuestion(nextAnswers);
    const recalled = upcoming ? recall(upcoming, nextAnswers, remembered.answers) : [];
    setAnswers(nextAnswers);
    setOther(nextOther);
    setInsights(keep(insights, nextAnswers, current.id));
    setBrief('');
    setDraft(recalled);
    setOtherDraft(upcoming && recalled.includes(OTHER) ? (remembered.other[upcoming.id] ?? '') : '');
    resetSend();
    wantFocus.current = true;
    if (current.insight && !values.includes(SKIPPED)) stream('insight', current.id, nextAnswers, nextOther);
    else if (!nextQuestion(nextAnswers)) stream('brief', 'brief', nextAnswers, nextOther);
    else cancel();
  }

  /** Reopens an answered question with its answer preselected; later answers are asked again. */
  function edit(target: Question) {
    cancel();
    const nextAnswers = rewind(answers, target.id);
    setRemembered((prev) => ({ answers: { ...prev.answers, ...answers }, other: { ...prev.other, ...other } }));
    setDraft((answers[target.id] ?? []).filter((value) => value !== SKIPPED));
    setOtherDraft(other[target.id] ?? '');
    setAnswers(nextAnswers);
    setOther(keep(other, nextAnswers));
    setInsights(keep(insights, nextAnswers));
    setBrief('');
    resetSend();
    wantFocus.current = true;
  }

  function startOver() {
    cancel();
    setAnswers({});
    setOther({});
    setInsights({});
    setBrief('');
    setDraft([]);
    setOtherDraft('');
    resetSend();
    setRemembered({ answers: {}, other: {} });
    wantFocus.current = true;
  }

  function toggle(current: Question, id: string) {
    setDraft((prev) => {
      if (prev.includes(id)) return prev.filter((value) => value !== id);
      if (!current.multiple || EXCLUSIVE.has(id)) return [id];
      const rest = prev.filter((value) => !EXCLUSIVE.has(value));
      if (current.max && rest.length >= current.max) return prev;
      return [...rest, id];
    });
  }

  // Called from the click itself (see lib/copy-text): the LinkedIn link
  // opens its tab only after this returns.
  async function copyBrief() {
    setCopied((await copyText(`Project brief\n\n${brief}`)) ? 'done' : 'failed');
  }

  function editField(field: 'name' | 'contact', value: string) {
    setFields((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function showErrors(next: InquiryErrors) {
    setErrors(next);
    (next.name ? nameRef : contactRef).current?.focus();
  }

  async function sendBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendState === 'sending') return;
    const invalid = validateInquiry(fields);
    if (invalid.name || invalid.contact) {
      showErrors(invalid);
      return;
    }
    setErrors({});
    setSendState('sending');
    const run = sendRun.current;
    const result = await sendInquiry({
      name: fields.name.trim(),
      contact: fields.contact.trim(),
      brief,
      transcript: transcript(answers, other),
      website: trapRef.current?.value ?? '',
    });
    if (run !== sendRun.current) return;
    if (result.status === 'invalid') {
      setSendState('idle');
      showErrors(result.errors);
      return;
    }
    wantFocus.current = true;
    if (result.status === 'sent') {
      setSendState('idle');
      setSentVia(contactKind(fields.contact) ?? 'email');
    } else {
      setSendState(result.status);
    }
  }

  function retrySend() {
    setSendState('idle');
    wantFocus.current = true;
  }

  const last = answered[answered.length - 1];
  const pct = done ? 1 : (step - 1) / total;

  return (
    <>
      <div ref={scrollRef} tabIndex={-1} className="relative flex-1 scroll-py-3 overflow-y-auto overscroll-contain px-5 py-5 outline-none">
        <div role="log" aria-live="polite" aria-busy={streaming?.kind === 'insight'} className="space-y-4">
          <Said>
            {PLANNER_NOTE} Tap any answer to change it. Keep details general: no confidential client information.
          </Said>

          {answered.map((item) => (
            <Fragment key={item.id}>
              <Said>{item.prompt(answers)}</Said>
              {/* The visitor's answer: the chat's sunken bubble, a button that reopens the question. */}
              <div className="flex justify-end pl-10" data-anchor={item === last && !done ? true : undefined}>
                <button
                  type="button"
                  onClick={() => edit(item)}
                  className="group flex items-start gap-2.5 rounded-panel border border-border bg-subtle px-4 py-2.5 text-left text-body-sm text-foreground transition-colors duration-150 hover:border-primary/55"
                >
                  <span className="sr-only">You answered: </span>
                  <span>{describe(item, answers[item.id], answers, other).join(', ')}</span>
                  <span className="sr-only">. Change this answer</span>
                  <Pencil aria-hidden="true" className="mt-[0.3125rem] size-3.5 shrink-0 text-muted-foreground transition-colors duration-150 group-hover:text-primary" strokeWidth={1.75} />
                </button>
              </div>
              {insights[item.id] && <Insight>{insights[item.id]}</Insight>}
            </Fragment>
          ))}

          {streaming?.kind === 'insight' && (
            <Insight>{streaming.text || <span className="text-muted-foreground">Thinking…</span>}</Insight>
          )}
        </div>

        {question && (
          <QuestionCard
            key={question.id}
            question={question}
            answers={answers}
            draft={draft}
            otherDraft={otherDraft}
            onToggle={(id) => toggle(question, id)}
            onPick={(id) => commit(question, [id])}
            onOtherChange={setOtherDraft}
            onContinue={() => commit(question, draft, otherDraft)}
          />
        )}

        {done && (
          // The result, and the one place the planner asks for an action: glass.
          <section aria-labelledby="discovery-brief" data-anchor className="glass mt-6 rounded-panel p-5 motion-safe:animate-fade-in">
            <h3 id="discovery-brief" className="text-h3 font-light">
              Your project brief
            </h3>
            <p role="status" className="sr-only">
              {streaming?.kind === 'brief' ? 'Writing your brief.' : brief ? 'Your brief is ready.' : ''}
            </p>
            {streaming?.kind === 'brief' && !streaming.text && <p className="mt-3 text-body-sm text-muted-foreground">Writing your brief…</p>}
            <BriefText text={briefText} />

            {!streaming && !brief && (
              <button
                type="button"
                data-autofocus
                onClick={() => stream('brief', 'brief', answers, other)}
                className={buttonClasses('primary', 'sm', 'mt-4')}
              >
                Write my brief
              </button>
            )}

            {!streaming && brief && (
              <div className="mt-5 border-t border-border pt-5">
                {sentVia ? (
                  <>
                    <h4 tabIndex={-1} data-autofocus className="flex items-center gap-2 text-body-sm font-semibold outline-none">
                      <Check aria-hidden="true" className="size-4 shrink-0 text-success" strokeWidth={2.25} />
                      Brief sent
                    </h4>
                    <p className="mt-1 text-body-sm text-muted-foreground">
                      Thanks. I’ll read it and reply {sentVia === 'email' ? 'by email' : 'on LinkedIn'}.
                    </p>
                  </>
                ) : sendState === 'failed' || sendState === 'limited' ? (
                  <>
                    <h4 className="text-body-sm font-semibold">Send it to me</h4>
                    <p role="alert" className="mt-1 text-caption text-muted-foreground">
                      {sendState === 'limited' ? 'You’ve sent a few briefs already, so this one can’t go through here.' : 'Your brief couldn’t be sent just now.'}{' '}
                      The button copies it and opens my LinkedIn. Press Message there, then paste.
                    </p>
                    {/* One click: the copy finishes inside the click (lib/copy-text), then the link opens. */}
                    <a
                      href={contactHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-autofocus
                      onClick={() => void copyBrief()}
                      className={buttonClasses('primary', 'md', 'mt-4 w-full')}
                    >
                      Copy brief and message me
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      <span className="sr-only"> (opens LinkedIn in a new tab)</span>
                    </a>
                  </>
                ) : (
                  <form onSubmit={sendBrief} noValidate aria-labelledby="discovery-send">
                    <h4 id="discovery-send" tabIndex={-1} data-autofocus className="text-body-sm font-semibold outline-none">
                      Send it to me
                    </h4>
                    <p className="mt-1 text-caption text-muted-foreground">
                      Your brief and answers come straight to me. Tell me where to reply.
                    </p>
                    <div className="mt-4 space-y-4">
                      <Field
                        ref={nameRef}
                        id="inquiry-name"
                        label="Your name"
                        error={errors.name}
                        value={fields.name}
                        onChange={(e) => editField('name', e.target.value)}
                        readOnly={sendState === 'sending'}
                        autoComplete="name"
                        maxLength={NAME_MAX}
                      />
                      <Field
                        ref={contactRef}
                        id="inquiry-contact"
                        label="Email or LinkedIn profile"
                        error={errors.contact}
                        value={fields.contact}
                        onChange={(e) => editField('contact', e.target.value)}
                        readOnly={sendState === 'sending'}
                        autoComplete="email"
                        autoCapitalize="none"
                        spellCheck={false}
                        maxLength={CONTACT_MAX}
                        placeholder="you@example.com or linkedin.com/in/you"
                      />
                    </div>
                    {/* Honeypot: never shown or announced (display: none, so never autofilled
                        either). Bots that fill every field fill it; the server then drops the send. */}
                    <div hidden>
                      <label htmlFor="inquiry-website">Website</label>
                      <input ref={trapRef} id="inquiry-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
                    </div>
                    <button
                      type="submit"
                      aria-busy={sendState === 'sending' || undefined}
                      disabled={sendState === 'sending'}
                      className={buttonClasses('primary', 'md', 'mt-5 w-full')}
                    >
                      {sendState === 'sending' ? 'Sending…' : 'Send brief'}
                      {sendState !== 'sending' && <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={1.75} />}
                    </button>
                    <p className="mt-2.5 text-caption text-muted-foreground">
                      Only I see this, and only to reply to you. Deleted after 12 months.
                    </p>
                  </form>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-x-4">
                  {!sentVia && sendState !== 'failed' && sendState !== 'limited' && (
                    <a
                      href={contactHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => void copyBrief()}
                      className="inline-flex h-10 items-center gap-1 text-caption font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      Copy brief and message me on LinkedIn
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                      <span className="sr-only"> (opens LinkedIn in a new tab)</span>
                    </a>
                  )}
                  {sendState === 'failed' && !sentVia && (
                    <button
                      type="button"
                      onClick={retrySend}
                      className="inline-flex h-10 items-center text-caption font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      Try sending again
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void copyBrief()}
                    className="inline-flex h-10 items-center gap-1.5 text-caption font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
                  >
                    {copied === 'done' ? (
                      <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
                    ) : (
                      <Copy aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.75} />
                    )}
                    {copied === 'done' ? 'Copied' : sentVia ? 'Copy for yourself' : 'Copy only'}
                  </button>
                  {onAsk && (
                    <button
                      type="button"
                      onClick={onAsk}
                      className="inline-flex h-10 items-center text-caption font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
                    >
                      {sentVia ? 'Ask a question' : 'Ask a question first'}
                    </button>
                  )}
                </div>
                <p role="status" className="text-caption text-muted-foreground">
                  {copied === 'done' ? (sentVia ? 'Brief copied.' : 'Brief copied. Paste it into your message.') : ''}
                </p>
                {copied === 'failed' && (
                  <p role="alert" className="text-caption text-muted-foreground">
                    Couldn’t copy. Select the brief above and copy it.
                  </p>
                )}
              </div>
            )}
          </section>
        )}
      </div>

      <div className="flex items-center gap-3 border-t border-border px-3 py-2.5">
        <button
          type="button"
          onClick={() => last && edit(last)}
          disabled={!last}
          className={FOOT_BUTTON}
        >
          <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.75} />
          Back
        </button>

        <div className="min-w-0 flex-1">
          <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-border">
            <div
              className="h-full origin-left rounded-full bg-path transition-transform duration-200 ease-out motion-reduce:transition-none"
              style={{ transform: `scaleX(${pct})` }}
            />
          </div>
          <p className="mt-1.5 text-center text-caption tabular-nums text-muted-foreground">
            {done ? (
              'Brief'
            ) : (
              <>
                <span className="sr-only">Question </span>
                {step} of {total}
              </>
            )}
          </p>
        </div>

        {done ? (
          <button
            type="button"
            onClick={startOver}
            className={FOOT_BUTTON}
          >
            Start over
          </button>
        ) : (
          <button
            type="button"
            onClick={() => question && commit(question, [SKIPPED])}
            disabled={!question}
            className={FOOT_BUTTON}
          >
            Skip
          </button>
        )}
      </div>
    </>
  );
}

/** Back, Skip and Start over: quiet text buttons in the planner's footer. */
const FOOT_BUTTON =
  'inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-caption font-medium text-muted-foreground transition-colors duration-150 hover:bg-subtle hover:text-foreground disabled:opacity-40 disabled:hover:bg-transparent';

/** The assistant's words: plain text, as in the chat, with no bubble. */
function Said({ children }: { children: ReactNode }) {
  return <p className="text-body-sm leading-relaxed text-foreground/75">{children}</p>;
}

/** A recommendation: an assistant message with an aqua rule, so advice reads apart from questions. */
function Insight({ children }: { children: ReactNode }) {
  return (
    <p className="border-l-2 border-path py-0.5 pl-3.5 text-body-sm leading-relaxed text-foreground">
      <span className="sr-only">Recommendation: </span>
      {children}
    </p>
  );
}

interface QuestionCardProps {
  question: Question;
  answers: Answers;
  draft: string[];
  otherDraft: string;
  onToggle: (id: string) => void;
  onPick: (id: string) => void;
  onOtherChange: (text: string) => void;
  onContinue: () => void;
}

/**
 * The current question. Single choice answers on click; multiple choice
 * collects picks and continues. "Other" opens a short text box, and
 * "Not sure" sits apart from the real options.
 */
function QuestionCard({ question, answers, draft, otherDraft, onToggle, onPick, onOtherChange, onContinue }: QuestionCardProps) {
  const options = question.options(answers);
  const promptId = `discovery-q-${question.id}`;
  const otherOn = draft.includes(OTHER);
  const atMax = question.max !== undefined && draft.length >= question.max;
  const canContinue = question.multiple
    ? draft.length > 0 && (!otherOn || otherDraft.trim().length > 0)
    : otherOn && otherDraft.trim().length > 0;
  // Reopened with "Other" chosen, its text box takes focus instead.
  const focusId = otherOn ? null : (draft.find((value) => options.some((option) => option.id === value)) ?? options[0]?.id);

  const choose = (id: string) => (question.multiple || id === OTHER ? onToggle(id) : onPick(id));

  return (
    <div role="group" aria-labelledby={promptId} className="@container mt-5 motion-safe:animate-fade-in">
      {/* The question being asked now: the one line in full ivory. */}
      <p id={promptId} className="font-medium leading-snug text-foreground">
        {question.prompt(answers)}
        {question.multiple && (
          <span className="mt-1 block text-caption font-normal text-muted-foreground">
            {question.max ? `Pick up to ${question.max}.` : 'Pick any that apply.'}
          </span>
        )}
      </p>

      {/* Two columns once the panel has room (18rem), one on the narrowest phones. */}
      <div className="mt-3.5 grid gap-2 @2xs:grid-cols-2">
        {options.map((option) => {
          const on = draft.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={on}
              disabled={question.multiple && !on && atMax}
              data-autofocus={option.id === focusId ? true : undefined}
              onClick={() => choose(option.id)}
              className={`flex min-h-12 items-center gap-2.5 rounded-control border px-3 py-2 text-left text-body-sm leading-snug transition-colors duration-150 disabled:opacity-40 ${
                on ? 'border-primary bg-primary/10' : 'border-input bg-subtle hover:border-foreground/60'
              }`}
            >
              {question.multiple && <Tick on={on} />}
              <span className="min-w-0">{option.label}</span>
            </button>
          );
        })}
      </div>

      {(question.other || question.notSure) && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {question.other && (
            <Chip on={otherOn} disabled={question.multiple && !otherOn && atMax} onClick={() => choose(OTHER)}>
              Other
            </Chip>
          )}
          {question.notSure && (
            <Chip on={draft.includes(NOT_SURE)} onClick={() => choose(NOT_SURE)}>
              Not sure
            </Chip>
          )}
        </div>
      )}

      {otherOn && (
        <div className="mt-3">
          <label htmlFor="discovery-other" className="sr-only">
            Describe it
          </label>
          <input
            id="discovery-other"
            // Opening "Other" is a request to type: focus follows.
            autoFocus
            data-autofocus
            value={otherDraft}
            maxLength={OTHER_MAX}
            onChange={(e) => onOtherChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && canContinue) {
                e.preventDefault();
                onContinue();
              }
            }}
            placeholder="Describe it in a few words"
            className={fieldControlClasses}
          />
        </div>
      )}

      {(question.multiple || otherOn) && (
        <button
          type="button"
          onClick={onContinue}
          disabled={!canContinue}
          className={buttonClasses('primary', 'sm', 'mt-4')}
        >
          Continue
        </button>
      )}
    </div>
  );
}

function Tick({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-4 shrink-0 place-items-center rounded-[4px] border transition-colors duration-150 ${
        on ? 'border-primary bg-primary text-primary-foreground' : 'border-input'
      }`}
    >
      {on && <Check className="size-3" strokeWidth={3} />}
    </span>
  );
}

function Chip({ on, disabled, onClick, children }: { on: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-10 items-center rounded-full border px-4 text-caption font-medium transition-colors duration-150 disabled:opacity-40 ${
        on ? 'border-primary bg-primary/10 text-foreground' : 'border-dashed border-input text-muted-foreground hover:border-foreground/60 hover:text-foreground'
      }`}
    >
      {children}
    </button>
  );
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

/** A labelled input with its error tied to it. 16px text on touch screens, so iOS doesn't zoom on focus. */
function Field({ id, label, error, ref, ...input }: FieldProps) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className={fieldLabelClasses}>
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        type="text"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`mt-2 ${fieldControlClasses}`}
        {...input}
      />
      {error && (
        <p id={errorId} className={fieldErrorClasses}>
          {error}
        </p>
      )}
    </div>
  );
}
