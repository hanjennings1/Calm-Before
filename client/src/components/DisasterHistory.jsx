import { useState } from "react";
import SectionHeading from "./SectionHeading";

const TYPE_LABELS = {
  DR: "Major disaster",
  EM: "Emergency",
  FM: "Fire management",
};
const MAX_ROWS = 8;          // more types than this get folded into "All other types"
const RECENT_COUNT = 5;
const RECENT_YEARS = 10;

const RANGES = [
  { value: "recent", label: `Last ${RECENT_YEARS} years` },
  { value: "all", label: "All time" },
];

const SMALL_WORDS = new Set(["and", "or", "of", "the", "a", "an", "in", "on", "to", "for"]);

function toTitleCase(text) {
  return text
    .toLowerCase()
    .split(" ")
    .map((word, index) =>
      index > 0 && SMALL_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(" ");
}

function formatMonthYear(isoString) {
  // timeZone "UTC" so a midnight-UTC date doesn't show as the day before in US time zones
  return new Date(isoString).toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Only declarations from the last RECENT_YEARS years. */
function filterRecent(declarations) {
  const cutoff = new Date();
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - RECENT_YEARS);
  return declarations.filter((item) => item.declared && new Date(item.declared) >= cutoff);
}

/** Count declarations per incident type, most common first. */
function countByType(declarations) {
  const counts = {};
  for (const item of declarations) {
    const type = item.incident_type ?? "Unknown";
    counts[type] = (counts[type] ?? 0) + 1;
  }

  const rows = Object.entries(counts)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count || a.type.localeCompare(b.type));

  if (rows.length <= MAX_ROWS) return rows;

  const shown = rows.slice(0, MAX_ROWS - 1);
  const otherCount = rows.slice(MAX_ROWS - 1).reduce((sum, row) => sum + row.count, 0);
  return [...shown, { type: "All other types", count: otherCount }];
}

function RangeToggle({ range, onChange }) {
  return (
    <div role="group" aria-label="Time range" className="inline-flex rounded-lg border border-line-strong bg-card p-0.5">
      {RANGES.map((option) => {
        const isActive = option.value === range;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`rounded-md px-3 py-1 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${
              isActive ? "bg-aubergine text-paper" : "text-ink hover:bg-sand"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function DisasterHistory({ declarations }) {
  // Hooks go first: before any early return
  const [range, setRange] = useState("recent");

  // No county for this ZIP (e.g. Connecticut): LocationSummary already explains
  if (!declarations.data && !declarations.error) return null;

  if (declarations.error) {
    return (
      <section aria-labelledby="history-heading" className="mt-12">
        <SectionHeading id="history-heading" number={3}>Looking back</SectionHeading>
        <p className="mt-3 rounded-lg border border-line-strong bg-card px-4 py-3 text-ink">
          Disaster history is unavailable right now. Please try again later.
        </p>
      </section>
    );
  }

  const allDeclarations = declarations.data.declarations;     // newest first, from the API

  if (allDeclarations.length === 0) {
    return (
      <section aria-labelledby="history-heading" className="mt-12">
        <SectionHeading id="history-heading" number={3}>Looking back</SectionHeading>
        <p className="mt-3 text-ink-muted">No federal disaster declarations on record for this county.</p>
      </section>
    );
  }

  const list = range === "recent" ? filterRecent(allDeclarations) : allDeclarations;
  const rows = countByType(list);
  const earliestYear = allDeclarations.at(-1).declared?.slice(0, 4);
  const recent = list.slice(0, RECENT_COUNT);

  const summary =
    list.length === 0
      ? `No federal disaster declarations in the last ${RECENT_YEARS} years.`
      : `${list.length} federal disaster declaration${list.length === 1 ? "" : "s"} ${
          range === "recent" ? `in the last ${RECENT_YEARS} years` : `since ${earliestYear}`
        }. Most common: ${rows[0].type} (${rows[0].count}).`;

  return (
    <section aria-labelledby="history-heading" className="mt-12">
      <SectionHeading
        id="history-heading"
        number={3}
        aside={<RangeToggle range={range} onChange={setRange} />}
      >
        Looking back
      </SectionHeading>
      <p className="mt-3 text-ink-muted" aria-live="polite">{summary}</p>

      {list.length > 0 && (
        <>
          <ul className="mt-4 space-y-2">
            {rows.map((row) => (
              <li
                key={row.type}
                title={`${row.type}: ${row.count} declaration${row.count === 1 ? "" : "s"}`}
                className="grid grid-cols-[8rem_1fr_2rem] items-center gap-3 text-sm"
              >
                <span className="truncate text-ink">{row.type}</span>
                <span className="h-3 rounded-r bg-line/60" aria-hidden="true">
                  <span
                    className="block h-3 rounded-r bg-forest"
                    style={{ width: `${(row.count / rows[0].count) * 100}%` }}
                  />
                </span>
                <span className="text-right font-medium text-ink">{row.count}</span>
              </li>
            ))}
          </ul>

          <h3 className="mt-6 border-t border-line pt-4 text-xs font-semibold uppercase tracking-[0.15em] text-ink-muted">
            Recent declarations
          </h3>
          <ul className="mt-2 divide-y divide-line">
            {recent.map((item) => (
              <li key={item.disaster_number} className="flex items-baseline justify-between gap-4 py-2 text-sm">
                <span className="font-semibold text-ink">
                  {toTitleCase(item.title ?? item.incident_type ?? "Declaration")}
                </span>
                <span className="shrink-0 text-right text-ink-muted">
                  {formatMonthYear(item.declared)}
                  <span className="block text-xs">{TYPE_LABELS[item.type] ?? item.type}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-3 text-xs text-ink-muted">
        Source: OpenFEMA disaster declarations. Includes statewide declarations.
      </p>
    </section>
  );
}

export default DisasterHistory;