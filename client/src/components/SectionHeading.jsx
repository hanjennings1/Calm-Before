/**
 * A numbered "field guide" chapter heading with a rule underneath.
 * `aside` is optional content shown on the right (a toggle, a summary, progress).
 */
function SectionHeading({ id, number, children, aside }) {
    return (
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b-2 border-forest pb-2">
            <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-ink-muted">
                    Field guide / {String(number).padStart(2, "0")}
                </p>
                <h2 id={id} className="mt-1 font-display text-3xl font-bold uppercase tracking-wide text-forest">
                    {children}
                </h2>
            </div>
            {aside}
        </div>
    );
}

export default SectionHeading;