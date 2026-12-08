const TYPE_LABELS = {
  DR: "Major disaster",
  EM: "Emergency",
  FM: "Fire management",
};
const MAX_ROWS = 8;          // more types than this get folded into "All other types"
const RECENT_COUNT = 5;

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

function DisasterHistory({ declarations }) {
  // No county for this ZIP (e.g. Connecticut): LocationSummary already explains
  if (!declarations.data && !declarations.error) return null;

  if (declarations.error) {
    return (
      <section aria-labelledby="history-heading" className="mt-8">
        <h2 id="history-heading" className="font-display text-2xl font-bold tracking-wide text-forest">
          Disaster history
        </h2>
        <p className="mt-2 rounded-lg border border-line-strong bg-card px-4 py-3 text-ink">
          Disaster history is unavailable right now. Please try again later.
        </p>
      </section>
    );
  }

  const list = declarations.data.declarations;     // newest first, from the API

  if (list.length === 0) {
    return (
      <section aria-labelledby="history-heading" className="mt-8">
        <h2 id="history-heading" className="font-display text-2xl font-bold tracking-wide text-forest">
          Disaster history
        </h2>
        <p className="mt-2 text-ink-muted">No federal disaster declarations on record for this county.</p>
      </section>
    );
  }

  const rows = countByType(list);
  const maxCount = rows[0].count;
  const earliestYear = list.at(-1).declared?.slice(0, 4);
  const recent = list.slice(0, RECENT_COUNT);

  return (
    <section aria-labelledby="history-heading" className="mt-8">
      <h2 id="history-heading" className="font-display text-2xl font-bold tracking-wide text-forest">
        Disaster history
      </h2>
      <p className="mt-1 text-ink-muted">
        {list.length} federal disaster declarations since {earliestYear}. Most common:{" "}
        {rows[0].type} ({rows[0].count}).
      </p>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-ink">By type</h3>
          <ul className="mt-3 space-y-2">
            {rows.map((row) => (
              <li
                key={row.type}
                title={`${row.type}: ${row.count} declaration${row.count === 1 ? "" : "s"}`}
                className="grid grid-cols-[9rem_1fr_2rem] items-center gap-3 text-sm"
              >
                <span className="truncate text-ink">{row.type}</span>
                <span className="h-4" aria-hidden="true">
                  <span
                    className="block h-4 rounded-r bg-forest"
                    style={{ width: `${(row.count / maxCount) * 100}%` }}
                  />
                </span>
                <span className="text-right font-medium text-ink">{row.count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-ink">Most recent</h3>
          <ul className="mt-3 divide-y divide-line rounded-lg border border-line-strong bg-card">
            {recent.map((item) => (
              <li key={item.disaster_number} className="px-4 py-2 text-sm">
                <p className="font-medium text-ink">
                  {toTitleCase(item.title ?? item.incident_type ?? "Declaration")}
                </p>
                <p className="text-ink-muted">
                  {formatMonthYear(item.declared)} · {TYPE_LABELS[item.type] ?? item.type}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-3 text-xs text-ink-muted">
        Source: OpenFEMA disaster declarations. Includes statewide declarations.
      </p>
    </section>
  );
}

export default DisasterHistory;