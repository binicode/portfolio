'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface ChartFrameProps {
  /** Accessible name: what the chart shows and every value in it. */
  label: string;
  /** One spoken readout per data slot, in order, e.g. "4,210 views, Vector search on a budget". */
  readouts: string[];
  className?: string;
  /** Server-rendered plot. Each data point's hover target carries `data-slot`. */
  children: ReactNode;
}

/**
 * Makes a server-rendered chart keyboard-readable. Focus it, then use the
 * arrow keys (Home/End to jump, Escape to leave): the active point gets
 * `data-active`, which shows the same readout as hovering, and its value is
 * announced. On a touch screen a tap on a point does the same. The plot itself stays server-rendered; this island only moves
 * attributes and owns the live region.
 */
export default function ChartFrame({ label, readouts, className = '', children }: ChartFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    ref.current?.querySelectorAll<HTMLElement>('[data-slot]').forEach((slot, index) => {
      slot.toggleAttribute('data-active', index === active);
    });
  }, [active]);

  // A hovered point's readout covers the chart's heading, so Escape hides it
  // without moving the pointer (WCAG 1.4.13). It shows again on the next
  // point, or when the pointer leaves the chart and comes back. The key
  // listener exists only while the pointer is over the chart.
  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    let hovered: Element | null = null;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') frame.setAttribute('data-tips-hidden', '');
    };
    const onEnter = () => document.addEventListener('keydown', onKey);
    const onOver = (event: PointerEvent) => {
      const slot = (event.target as Element).closest('[data-slot]');
      if (slot === hovered) return;
      hovered = slot;
      frame.removeAttribute('data-tips-hidden');
    };
    const onLeave = () => {
      hovered = null;
      frame.removeAttribute('data-tips-hidden');
      document.removeEventListener('keydown', onKey);
    };
    // A touch screen has no hover: a tap on a point shows its readout, as the
    // arrow keys do, until another point is tapped or the tap lands elsewhere
    // (the frame loses focus).
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') return;
      const slot = (event.target as Element).closest('[data-slot]');
      const slots = [...frame.querySelectorAll('[data-slot]')];
      const index = slot ? slots.indexOf(slot) : -1;
      setActive(index < 0 ? null : index);
    };
    frame.addEventListener('pointerenter', onEnter);
    frame.addEventListener('pointerover', onOver);
    frame.addEventListener('pointerleave', onLeave);
    frame.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      frame.removeEventListener('pointerenter', onEnter);
      frame.removeEventListener('pointerover', onOver);
      frame.removeEventListener('pointerleave', onLeave);
      frame.removeEventListener('pointerdown', onDown);
    };
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = readouts.length - 1;
    if (last < 0) return;
    const from = active ?? -1;
    const next: Record<string, number | null> = {
      ArrowRight: Math.min(from + 1, last),
      ArrowDown: Math.min(from + 1, last),
      ArrowLeft: from < 0 ? last : Math.max(from - 1, 0),
      ArrowUp: from < 0 ? last : Math.max(from - 1, 0),
      Home: 0,
      End: last,
      Escape: null,
    };
    if (event.key in next) {
      event.preventDefault();
      setActive(next[event.key]);
    }
  };

  return (
    <div
      ref={ref}
      role="group"
      aria-roledescription="chart"
      aria-label={`${label} Use the arrow keys to read each value.`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onBlur={() => setActive(null)}
      className={`chart-frame ${className}`}
    >
      {children}
      <span aria-live="polite" className="sr-only">
        {active === null ? '' : readouts[active]}
      </span>
    </div>
  );
}
