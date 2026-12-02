// Full class names (not built from pieces) so Tailwind includes them
const SEVERITY_STYLES = {
  Extreme: "border-red-300 bg-red-50 text-red-900",
  Severe: "border-orange-300 bg-orange-50 text-orange-900",
  Moderate: "border-amber-300 bg-amber-50 text-amber-900",
  Minor: "border-sky-300 bg-sky-50 text-sky-900",
  Unknown: "border-slate-300 bg-slate-50 text-slate-900",
};

const SEVERITY_ORDER = ["Extreme", "Severe", "Moderate", "Minor", "Unknown"];

function severityRank(severity) {
  const rank = SEVERITY_ORDER.indexOf(severity);
  return rank === -1 ? SEVERITY_ORDER.length : rank;
}

function formatTime(isoString) {
  return new Date(isoString).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function AlertBanner({ alerts }) {
  if (alerts.error) {
    return (
      <section aria-labelledby="alerts-heading" className="mt-8">
        <h2 id="alerts-heading" className="text-xl font-semibold">Weather alerts</h2>
        <p className="mt-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-700">
          Weather alerts are unavailable right now. Check weather.gov for the latest.
        </p>
      </section>
    );
  }

  const sorted = [...alerts.data.alerts].sort(
    (a, b) => severityRank(a.severity) - severityRank(b.severity),
  );

  return (
    <section aria-labelledby="alerts-heading" className="mt-8">
      <h2 id="alerts-heading" className="text-xl font-semibold">Weather alerts</h2>

      {sorted.length === 0 ? (
        <p className="mt-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-900">
          No active weather alerts for this area right now.
        </p>
      ) : (
        <ul className="mt-2 space-y-2">
          {sorted.map((alert) => (
            <li key={alert.id}>
              <details
                className={`rounded-lg border px-4 py-3 ${SEVERITY_STYLES[alert.severity] ?? SEVERITY_STYLES.Unknown}`}
              >
                <summary className="cursor-pointer rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">
                  <span className="font-semibold">{alert.event}</span>
                  <span className="ml-2 rounded-full bg-white/70 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide">
                    {alert.severity}
                  </span>
                  {alert.expires && (
                    <span className="mt-1 block text-sm">Until {formatTime(alert.expires)}</span>
                  )}
                </summary>

                <div className="mt-3 space-y-3 text-sm">
                  {alert.instruction && (
                    <div>
                      <h3 className="font-semibold">What to do</h3>
                      <p className="whitespace-pre-line">{alert.instruction}</p>
                    </div>
                  )}
                  {alert.description && <p className="whitespace-pre-line">{alert.description}</p>}
                  {alert.area && <p className="text-xs opacity-80">Area: {alert.area}</p>}
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default AlertBanner;