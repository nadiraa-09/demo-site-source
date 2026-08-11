import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";

/**
 * Imperative handle exposed by <CaptchaCanvas />.
 *
 * The correct answer is intentionally never returned directly and never
 * rendered into the DOM/attributes — callers can only *check* a candidate
 * answer against it or force a brand-new challenge.
 */
export interface CaptchaCanvasHandle {
  /** Returns true if `answer` matches the current challenge's result. */
  verify: (answer: string) => boolean;
  /** Discards the current challenge and draws a fresh one. */
  regenerate: () => void;
}

interface CaptchaCanvasProps {
  /** Canvas width in CSS pixels. Defaults to 180. */
  width?: number;
  /** Canvas height in CSS pixels. Defaults to 64. */
  height?: number;
  /** Optional extra class names for the canvas element. */
  className?: string;
  /** Accessible label for the canvas. Never contains the challenge/answer. */
  ariaLabel?: string;
}

interface Challenge {
  left: number;
  right: number;
  operator: "+" | "−"; // display glyph (+ or minus sign)
  result: number;
}

const randInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

/**
 * Builds an arithmetic challenge: two operands 1-9, operator + or -, and a
 * result that is always >= 0 (for subtraction the larger operand is placed
 * on the left).
 */
const createChallenge = (): Challenge => {
  const a = randInt(1, 9);
  const b = randInt(1, 9);
  const isAdd = Math.random() < 0.5;

  if (isAdd) {
    return { left: a, right: b, operator: "+", result: a + b };
  }

  const left = Math.max(a, b);
  const right = Math.min(a, b);
  return { left, right, operator: "−", result: left - right };
};

const NOISE_DOTS = 45;

/**
 * Draws the challenge onto the canvas with light, human-readable visual noise:
 * scattered dots, 1-2 faint strike-through lines, and a slight per-character
 * rotation. Digits stay large and high-contrast so they remain easy to read.
 */
const drawChallenge = (
  canvas: HTMLCanvasElement,
  challenge: Challenge,
): void => {
  const dpr =
    typeof window !== "undefined" && window.devicePixelRatio
      ? window.devicePixelRatio
      : 1;

  const cssWidth = canvas.clientWidth || canvas.width;
  const cssHeight = canvas.clientHeight || canvas.height;

  // Render at device resolution for crisp text, then work in CSS px.
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssWidth, cssHeight);

  // Background.
  ctx.fillStyle = "#f3f4f6";
  ctx.fillRect(0, 0, cssWidth, cssHeight);

  // Scattered dot noise (light gray, kept subtle so digits stay readable).
  for (let i = 0; i < NOISE_DOTS; i++) {
    ctx.beginPath();
    ctx.arc(
      Math.random() * cssWidth,
      Math.random() * cssHeight,
      Math.random() * 1.4 + 0.4,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = `rgba(120, 120, 120, ${0.15 + Math.random() * 0.25})`;
    ctx.fill();
  }

  // Characters: left operand, operator, right operand, "=", "?".
  const chars = [
    String(challenge.left),
    challenge.operator,
    String(challenge.right),
    "=",
    "?",
  ];

  const fontSize = Math.round(cssHeight * 0.5);
  ctx.font = `bold ${fontSize}px "Segoe UI", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const slotWidth = cssWidth / (chars.length + 1);
  const centerY = cssHeight / 2;

  chars.forEach((char, index) => {
    const x = slotWidth * (index + 1);
    const jitterY = randInt(-3, 3);
    const angle = (randInt(-10, 10) * Math.PI) / 180; // slight rotation

    ctx.save();
    ctx.translate(x, centerY + jitterY);
    ctx.rotate(angle);
    ctx.fillStyle = "#1f2937";
    ctx.fillText(char, 0, 0);
    ctx.restore();
  });

  // 1-2 faint strike-through lines across the whole challenge.
  const lineCount = randInt(1, 2);
  for (let i = 0; i < lineCount; i++) {
    ctx.beginPath();
    ctx.moveTo(0, Math.random() * cssHeight);
    ctx.lineTo(cssWidth, Math.random() * cssHeight);
    ctx.strokeStyle = `rgba(90, 90, 90, ${0.25 + Math.random() * 0.2})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
};

/**
 * Arithmetic CAPTCHA rendered exclusively on a <canvas>. The correct answer is
 * held in a ref only — it is never written to the DOM, element attributes, or
 * aria-* values, so it cannot be scraped without OCR.
 */
export const CaptchaCanvas = forwardRef<
  CaptchaCanvasHandle,
  CaptchaCanvasProps
>(function CaptchaCanvas(
  { width = 180, height = 64, className, ariaLabel = "Solve the puzzle shown" },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const challengeRef = useRef<Challenge | null>(null);

  const render = useCallback((challenge: Challenge) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    challengeRef.current = challenge;
    drawChallenge(canvas, challenge);
  }, []);

  const regenerate = useCallback(() => {
    render(createChallenge());
  }, [render]);

  useImperativeHandle(
    ref,
    () => ({
      regenerate,
      verify: (answer: string) => {
        const challenge = challengeRef.current;
        if (!challenge) return false;
        const trimmed = answer.trim();
        if (trimmed === "" || !/^-?\d+$/.test(trimmed)) return false;
        return Number(trimmed) === challenge.result;
      },
    }),
    [regenerate],
  );

  // Draw an initial challenge on mount.
  useEffect(() => {
    regenerate();
  }, [regenerate]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel}
      className={className}
      style={{ width, height }}
    />
  );
});
