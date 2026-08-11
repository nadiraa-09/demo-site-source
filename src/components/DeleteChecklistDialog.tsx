import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import { Input } from "./ui/input";
import { CaptchaCanvas, CaptchaCanvasHandle } from "./CaptchaCanvas";
import { isAssessmentMode } from "../utils/assessmentMode";

interface DeleteChecklistDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  checklistTitle: string;
}

const FAILS_STORAGE_KEY = "checkly-captcha-fails";
const MAX_FAILS = 3;
const COOLDOWN_MS = 30_000;

interface FailState {
  fails: number;
  /** Epoch ms until which the confirm button stays disabled, or null. */
  cooldownUntil: number | null;
}

const EMPTY_FAIL_STATE: FailState = { fails: 0, cooldownUntil: null };

function readFailState(): FailState {
  if (typeof window === "undefined") return { ...EMPTY_FAIL_STATE };
  try {
    const raw = window.sessionStorage.getItem(FAILS_STORAGE_KEY);
    if (!raw) return { ...EMPTY_FAIL_STATE };
    const parsed = JSON.parse(raw) as Partial<FailState>;
    const fails =
      typeof parsed.fails === "number" && Number.isFinite(parsed.fails)
        ? parsed.fails
        : 0;
    const cooldownUntil =
      typeof parsed.cooldownUntil === "number" &&
      Number.isFinite(parsed.cooldownUntil)
        ? parsed.cooldownUntil
        : null;
    return { fails, cooldownUntil };
  } catch {
    return { ...EMPTY_FAIL_STATE };
  }
}

function writeFailState(state: FailState): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(FAILS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* sessionStorage unavailable — counter simply won't persist. */
  }
}

/**
 * Normal-mode delete confirmation. Kept byte-identical to the pre-assessment
 * dialog so that without `?mode=assessment` behavior matches `main`.
 */
function NormalDeleteDialog({
  isOpen,
  onClose,
  onConfirm,
  checklistTitle,
}: DeleteChecklistDialogProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Checklist?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete "{checklistTitle}"? This action
            cannot be undone and all tasks will be permanently removed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel aria-label="Cancel">Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white"
            aria-label="Delete"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * Assessment-mode delete confirmation: a canvas CAPTCHA must be solved before
 * a checklist can be deleted. Failed attempts accumulate in sessionStorage and
 * trigger a 30s cooldown after three consecutive misses.
 */
function AssessmentDeleteDialog({
  isOpen,
  onClose,
  onConfirm,
  checklistTitle,
}: DeleteChecklistDialogProps) {
  const captchaRef = useRef<CaptchaCanvasHandle | null>(null);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [failState, setFailState] = useState<FailState>(readFailState);
  // Drives the cooldown countdown re-render; the real deadline lives in
  // failState.cooldownUntil so it survives refresh.
  const [now, setNow] = useState(() => Date.now());

  const cooldownRemainingMs =
    failState.cooldownUntil !== null
      ? Math.max(0, failState.cooldownUntil - now)
      : 0;
  const inCooldown = cooldownRemainingMs > 0;

  // Reset the transient input/error each time the dialog opens; the persisted
  // fail counter and any active cooldown are intentionally preserved.
  useEffect(() => {
    if (!isOpen) return;
    setAnswer("");
    setError(null);
    setFailState(readFailState());
    setNow(Date.now());
  }, [isOpen]);

  // Tick once a second while a cooldown is active so the countdown updates and
  // clears itself when it elapses.
  useEffect(() => {
    if (!isOpen || failState.cooldownUntil === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [isOpen, failState.cooldownUntil]);

  // Once a cooldown has fully elapsed, drop the deadline so the button re-enables.
  useEffect(() => {
    if (failState.cooldownUntil !== null && now >= failState.cooldownUntil) {
      setFailState((prev) => {
        if (prev.cooldownUntil === null) return prev;
        const next = { ...prev, cooldownUntil: null };
        writeFailState(next);
        return next;
      });
    }
  }, [now, failState.cooldownUntil]);

  const persist = useCallback((next: FailState) => {
    writeFailState(next);
    setFailState(next);
  }, []);

  const handleConfirm = useCallback(() => {
    if (inCooldown) return;

    const isCorrect = captchaRef.current?.verify(answer) ?? false;

    if (isCorrect) {
      // Success: clear the counter, then run the real delete path.
      persist({ ...EMPTY_FAIL_STATE });
      onConfirm();
      return;
    }

    // Wrong answer: inline error, fresh challenge, bump the counter.
    const nextFails = failState.fails + 1;
    const cooldownUntil =
      nextFails >= MAX_FAILS ? Date.now() + COOLDOWN_MS : null;
    persist({ fails: nextFails, cooldownUntil });
    setNow(Date.now());
    setAnswer("");
    setError("Incorrect answer. Please try the new puzzle.");
    captchaRef.current?.regenerate();
  }, [answer, failState.fails, inCooldown, onConfirm, persist]);

  const cooldownSeconds = Math.ceil(cooldownRemainingMs / 1000);

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Checklist?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete "{checklistTitle}"? This action
            cannot be undone and all tasks will be permanently removed.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">
            Solve the puzzle to confirm deletion:
          </p>
          <CaptchaCanvas
            ref={captchaRef}
            className="rounded-md border border-input"
            ariaLabel="Solve the puzzle shown to confirm deletion"
          />
          <Input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleConfirm();
              }
            }}
            disabled={inCooldown}
            aria-label="Your answer to the puzzle"
            aria-invalid={error !== null}
            placeholder="Your answer"
          />
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          {inCooldown && (
            <p role="status" className="text-sm text-red-600">
              Too many failed attempts. Please wait {cooldownSeconds} second
              {cooldownSeconds === 1 ? "" : "s"} before trying again.
            </p>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel aria-label="Cancel">Cancel</AlertDialogCancel>
          {/* Plain button (not AlertDialogAction) so a wrong answer keeps the
              dialog open instead of auto-closing. */}
          <button
            type="button"
            onClick={handleConfirm}
            disabled={inCooldown}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium bg-red-600 hover:bg-red-700 text-white transition-colors disabled:pointer-events-none disabled:opacity-50"
            aria-label="Delete"
          >
            Delete
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function DeleteChecklistDialog(props: DeleteChecklistDialogProps) {
  if (isAssessmentMode()) {
    return <AssessmentDeleteDialog {...props} />;
  }
  return <NormalDeleteDialog {...props} />;
}
