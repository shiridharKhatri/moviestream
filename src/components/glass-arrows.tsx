/**
 * One frosted disc holding both arrows. Each half is its own button, and the
 * arrow you point at stretches while the other shortens.
 */
export function GlassArrows({
  onStep,
  noun,
  lead = "next",
  className = "",
}: {
  onStep: (by: -1 | 1) => void;
  noun: string;
  /** Which arrow is the longer one at rest */
  lead?: "prev" | "next";
  className?: string;
}) {
  return (
    <div data-lead={lead} className={`glass size-18 sm:size-21 ${className}`}>
      <span className="glass-arrows" aria-hidden>
        <i className="arrow arrow-prev" />
        <i className="arrow arrow-next" />
      </span>
      <button type="button" className="prev" aria-label={`Previous ${noun}`} onClick={() => onStep(-1)} />
      <button type="button" className="next" aria-label={`Next ${noun}`} onClick={() => onStep(1)} />
    </div>
  );
}
