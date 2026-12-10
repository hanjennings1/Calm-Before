import { useEffect, useState } from "react";

const STORAGE_KEY = "calm-before:checklist";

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

function SectionHeading() {
    return (
        <h2 id="checklist-heading" className="font-display text-2xl font-bold tracking-wide text-forest">
            Get prepared
        </h2>
    );
}

function Checklist({ checklist }) {
    // Hooks go first: before any early return
    const [checked, setChecked] = useState(loadChecked);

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
            <section aria-labelledby="checklist-heading" className="mt-8">
                <SectionHeading />
                <p className="mt-2 rounded-lg border border-line-strong bg-card px-4 py-3 text-ink">
                    The checklist is unavailable right now. Ready.gov has general guidance in the meantime.
                </p>
            </section>
        );
    }

    const topics = checklist.data.topics;
    const countDone = (topic) => topic.items.filter((_, index) => checked.has(keyFor(topic, index))).length;
    const total = topics.reduce((sum, topic) => sum + topic.items.length, 0);
    const done = topics.reduce((sum, topic) => sum + countDone(topic), 0);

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
        <section aria-labelledby="checklist-heading" className="mt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <SectionHeading />
                <p className="text-sm text-ink-muted">
                    <span className="font-semibold text-ink">{done} of {total}</span> steps done
                </p>
            </div>
            <p className="mt-1 text-ink-muted">
                Start with the basics, then the steps for your area's biggest risks. Your progress is saved in this browser.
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

            <ul className="mt-4 space-y-2">
                {topics.map((topic) => {
                    const topicDone = countDone(topic);
                    const isComplete = topicDone === topic.items.length;

                    return (
                        <li key={topic.id}>
                            <details className="group rounded-lg border border-line-strong bg-card px-4 py-3">
                                <summary className="flex cursor-pointer list-none items-start gap-2 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-forest [&::-webkit-details-marker]:hidden">
                                    <span
                                        aria-hidden="true"
                                        className="mt-0.5 text-ink-muted transition-transform group-open:rotate-90"
                                    >
                                        ▸
                                    </span>
                                    <span className="flex-1">
                                        <span className="font-semibold text-forest">{topic.title}</span>
                                        <span className="mt-0.5 block text-sm text-ink-muted">
                                            {topic.because_of.length > 0
                                                ? `For: ${topic.because_of.join(", ")}`
                                                : "For everyone"}
                                        </span>
                                    </span>
                                    <span className={`text-sm font-semibold ${isComplete ? "text-forest" : "text-ink-muted"}`}>
                                        {isComplete ? "✓ " : ""}{topicDone}/{topic.items.length}
                                    </span>
                                </summary>

                                <ul className="mt-3 space-y-2 pl-5">
                                    {topic.items.map((item, index) => {
                                        const key = keyFor(topic, index);
                                        const isChecked = checked.has(key);
                                        return (
                                            <li key={key}>
                                                <label className="flex cursor-pointer items-start gap-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() => toggle(key)}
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
                                    className="mt-3 ml-5 inline-block text-sm font-semibold text-rust-link underline hover:no-underline"
                                >
                                    More on Ready.gov
                                    <span className="sr-only"> (opens in a new tab)</span>
                                </a>
                            </details>
                        </li>
                    );
                })}
            </ul>

            <p className="mt-2 text-xs text-ink-muted">
                Source: Ready.gov (FEMA). Topics are chosen from this county's FEMA National Risk Index ratings.
            </p>
        </section>
    );
}

export default Checklist;