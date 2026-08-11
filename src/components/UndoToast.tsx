import { useEffect, useRef, useState } from "react";

export const UNDO_TOAST_DURATION_MS = 5000;
const FINAL_COUNT = 5;

interface UndoToastProps {
  /** Called when the user clicks Undo (only possible while the timer reads 5). */
  onUndo: () => void;
  /** Called when the timer elapses without an Undo. */
  onExpire: () => void;
  /** Dismisses the underlying Sonner toast. */
  onDismiss: () => void;
}

/**
 * Undo toast for task deletion with a deliberately fussy manual-timing gate.
 *
 * A visible counter climbs 1 → 5 over five seconds (one number per second),
 * driven by a wall-clock deadline so hovering or focusing cannot pause it. The
 * Undo button is enabled ONLY while the counter reads 5 (the final second);
 * before that it is disabled, and once the five seconds elapse the toast closes
 * and the deletion becomes final.
 */
export function UndoToast({ onUndo, onExpire, onDismiss }: UndoToastProps) {
  const [count, setCount] = useState(1);
  const doneRef = useRef(false);
  const onExpireRef = useRef(onExpire);
  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onExpireRef.current = onExpire;
    onDismissRef.current = onDismiss;
  });

  useEffect(() => {
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= UNDO_TOAST_DURATION_MS) {
        if (!doneRef.current) {
          doneRef.current = true;
          setCount(FINAL_COUNT);
          onExpireRef.current();
          onDismissRef.current();
        }
        return;
      }
      // 0–1s → 1, 1–2s → 2, … 4–5s → 5.
      setCount(Math.min(FINAL_COUNT, Math.floor(elapsed / 1000) + 1));
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const canUndo = count === FINAL_COUNT && !doneRef.current;

  const handleUndo = () => {
    if (doneRef.current || count !== FINAL_COUNT) return;
    doneRef.current = true;
    onUndo();
    onDismissRef.current();
  };

  return (
    <div
      data-dismissible="false"
      className="flex w-[440px] items-center justify-between gap-4 rounded-lg border border-[var(--checkly-gray-200)] bg-white px-4 py-3 shadow-lg"
    >
      <div className="flex items-center gap-3">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--checkly-gray-100)] text-sm font-semibold tabular-nums text-[var(--checkly-gray-900)]"
          aria-hidden="true"
        >
          {count}
        </span>
        <span className="text-base font-semibold text-[var(--checkly-gray-900)]">
          Task deleted — click Undo when the timer shows 5
        </span>
      </div>
      <button
        type="button"
        onClick={handleUndo}
        disabled={!canUndo}
        className="shrink-0 whitespace-nowrap text-sm font-medium text-[var(--checkly-teal-600,#0d9488)] hover:underline disabled:cursor-not-allowed disabled:text-[var(--checkly-gray-400)] disabled:no-underline disabled:hover:no-underline"
      >
        Undo
      </button>
    </div>
  );
}
