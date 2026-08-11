/**
 * Assessment mode gate.
 *
 * Assessment mode is enabled only when the current URL contains the
 * `?mode=assessment` query parameter. This single utility is the only gate for
 * every assessment-mode behavior; without the parameter the app behaves exactly
 * as it does normally.
 */
export function isAssessmentMode(): boolean {
  if (typeof window === "undefined") return false;

  const params = new URLSearchParams(window.location.search);
  return params.get("mode") === "assessment";
}
