import { useEffect, useState } from "react";
import SectionHeading from "./SectionHeading";

const STORAGE_KEY = "calm-before:checklist";
const VISIBLE_TOPICS = 3;       // hazard topics shown before "Show more"

/** Checked item keys saved in this browser, or an empty set. */
function loadChecked() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
        return new Set(Array.isArray(saved) ? saved : []);
    } catch {
        return new Set();     // storage blocked or corrupted: start fresh
    }
}

/** A stable key for one item, e.g. "kit-0" for the first item of the kit topic. */
function keyFor(topic, index) {
    return `${topic.id}-${index}`;
}

/** How many of these topics' items are checked, out of how many. */
function countProgress(topics, checked) {
    let done = 0;
    let total = 0;
    for (const topic of topics) {
        topic.items.forEach((_, index) => {
            total += 1;
            if (checked.has(keyFor(topic, index))) done += 1;
        });
    }
    return { done, total };
}

/**
 * One collapsible card. `topics` is a list so the basics card can hold
 * several topics (kit, plan, alerts); hazard cards hold just one.
 */
function TopicCard({ title, subtitle, topics, checked, onToggle }) {
    const { done, total } = countProgress(topics, checked);
    const isComplete = done === total;
    const showGroupTitles = topics.length > 1;

    return (
        <details className="group rounded-lg border border-line-strong bg-card px-4 py-3">
            <summary className="flex cursor-pointer list-none items-start gap-2 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-forest [&::-webkit-details-marker]:hidden">
                <span aria-hidden="true" className="mt-0.5 text-ink-muted transition-transform group-open:rotate-90">
                    ▸
                </span>
                <span className="flex-1">
                    <span className="font-semibold text-forest">{title}</span>
                    <span className="mt-0.5 block text-sm text-ink-muted">{subtitle}</span>
                </span>
                <span className={`text-sm font-semibold ${isComplete ? "text-forest" : "text-ink-muted"}`}>
                    {isComplete ? "✓ " : ""}{done}/{total}
                </span>
            </summary>

            <div className="mt-3 space-y-4 pl-5">
                {topics.map((topic) => (
                    <div key={topic.id}>
                        {showGroupTitles && (
                            <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                                {topic.title}
                            </h3>
                        )}
                        <ul className="mt-2 space-y-2">
                            {topic.items.map((item, index) => {
                                const key = keyFor(topic, index);
                                const isChecked = checked.has(key);
                                return (
                                    <li key={key}>
                                        <label className="flex cursor-pointer items-start gap-3">
                                            <input
                                                type="checkbox"
                                                checked={isChecked}
                                                onChange={() => onToggle(key)}
                                                className="mt-1 h-4 w-4 shrink-0 accent-forest"
                                            />
                                            <span className={isChecked ? "text-ink-muted line-through" : "text-ink"}>
                                                {item}
                                            </span>
                                        </label>
                                    </li>
                                );
                            })}
                        </ul>
                        <a
                            href={topic.url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 inline-block text-sm font-semibold text-rust-link underline hover:no-underline"
                        >
                            More on Ready.gov
                            <span className="sr-only"> about {topic.title.toLowerCase()} (opens in a new tab)</span>
                        </a>
                    </div>
                ))}
            </div>
        </details>
    );
}

function Checklist({ checklist }) {
    // Hooks go first: before any early return
    const [checked, setChecked] = useState(loadChecked);
    const [showAll, setShowAll] = useState(false);

    // Save progress whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify([...checked]));
        } catch {
            // Storage unavailable (e.g. some private browsing modes): progress just isn't saved
        }
    }, [checked]);

    // No county for this ZIP (e.g. Connecticut): LocationSummary already explains
    if (!checklist.data && !checklist.error) return null;

    if (checklist.error) {
        return (
            <section aria-labelledby="checklist-heading" className="mt-12">
                <SectionHeading id="checklist-heading" number={5}>One step at a time</SectionHeading>
                <p className="mt-3 rounded-lg border border-line-strong bg-card px-4 py-3 text-ink">
                    The checklist is unavailable right now. Ready.gov has general guidance in the meantime.
                </p>
            </section>
        );
    }

    const topics = checklist.data.topics;
    const basics = topics.filter((topic) => topic.universal);
    const hazardTopics = topics.filter((topic) => !topic.universal);
    const visibleTopics = showAll ? hazardTopics : hazardTopics.slice(0, VISIBLE_TOPICS);
    const hiddenCount = hazardTopics.length - VISIBLE_TOPICS;
    const { done, total } = countProgress(topics, checked);

    function toggle(key) {
        setChecked((previous) => {
            const next = new Set(previous);
            if (next.has(key)) {
                next.delete(key);
            } else {
                next.add(key);
            }
            return next;
        });
    }

    return (
        <section
            aria-labelledby="checklist-heading"
            className="mt-12 border-y-2 border-forest bg-sand/40 px-5 py-6 sm:px-8"
        >
            <SectionHeading
                id="checklist-heading"
                number={5}
                aside={
                    <p className="text-sm text-ink-muted">
                        <span className="font-semibold text-ink">{done} of {total}</span> steps done
                    </p>
                }
            >
                One step at a time
            </SectionHeading>

            <p className="mt-3 text-ink-muted">
                Small steps, a little more peace of mind. Start with the basics, then your area's biggest
                risks. Your progress is saved in this browser.
            </p>

            <div
                role="progressbar"
                aria-label="Checklist progress"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={done}
                className="mt-3 h-2 rounded-full bg-line"
            >
                <div
                    className="h-2 rounded-full bg-forest transition-all"
                    style={{ width: `${total ? (done / total) * 100 : 0}%` }}
                />
            </div>

            <div className="mt-4 grid items-start gap-3 md:grid-cols-2">
                <TopicCard
                    title="Start with the basics"
                    subtitle="For everyone: kit, plan and alerts"
                    topics={basics}
                    checked={checked}
                    onToggle={toggle}
                />
                {visibleTopics.map((topic) => (
                    <TopicCard
                        key={topic.id}
                        title={topic.title}
                        subtitle={`For: ${topic.because_of.join(", ")}`}
                        topics={[topic]}
                        checked={checked}
                        onToggle={toggle}
                    />
                ))}
            </div>

            {hiddenCount > 0 && (
                <button
                    type="button"
                    aria-expanded={showAll}
                    onClick={() => setShowAll((current) => !current)}
                    className="mt-3 rounded text-sm font-semibold text-rust-link underline hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                >
                    {showAll
                        ? "Show fewer topics"
                        : `Show ${hiddenCount} more topic${hiddenCount === 1 ? "" : "s"}`}
                </button>
            )}

            <p className="mt-4 text-xs text-ink-muted">
                Source: Ready.gov (FEMA). Topics are chosen from this county's FEMA National Risk Index ratings.
            </p>
        </section>
    );
}

export default Checklist;