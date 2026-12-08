// Full class names (not built from pieces) so Tailwind includes them.
// Severity colors are reserved for alerts: the left border and badge carry the severity.
const SEVERITY_STYLES = {
  Extreme: { border: "border-l-red-700", badge: "bg-red-100 text-red-900" },
  Severe: { border: "border-l-orange-600", badge: "bg-orange-100 text-orange-900" },
  Moderate: { border: "border-l-amber-500", badge: "bg-amber-100 text-amber-900" },
  Minor: { border: "border-l-sky-600", badge: "bg-sky-100 text-sky-900" },
  Unknown: { border: "border-l-line-strong", badge: "bg-sand text-ink" },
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

function SectionHeading() {
  return (
    <h2 id="alerts-heading" className="font-display text-2xl font-bold tracking-wide text-forest">
      Weather alerts
    </h2>
  );
}

function AlertBanner({ alerts }) {
  if (alerts.error) {
    return (
      <section aria-labelledby="alerts-heading" className="mt-8">
        <SectionHeading />
        <p className="mt-2 rounded-lg border border-line-strong bg-card px-4 py-3 text-ink">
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
      <SectionHeading />

      {sorted.length === 0 ? (
        <p className="mt-2 rounded-lg border border-l-4 border-line-strong border-l-sage bg-card px-4 py-3 text-ink">
          No active weather alerts for this area right now.
        </p>
      ) : (
        <ul className="mt-2 space-y-2">
          {sorted.map((alert) => {
            const style = SEVERITY_STYLES[alert.severity] ?? SEVERITY_STYLES.Unknown;
            return (
              <li key={alert.id}>
                <details
                  className={`group rounded-lg border border-l-4 border-line-strong ${style.border} bg-card px-4 py-3 text-ink`}
                >
                  <summary className="flex cursor-pointer list-none items-start gap-2 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-forest [&::-webkit-details-marker]:hidden">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 text-ink-muted transition-transform group-open:rotate-90"
                    >
                      ▸
                    </span>
                    <span>
                      <span className="font-semibold">{alert.event}</span>
                      <span
                        className={`ml-2 rounded-full px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${style.badge}`}
                      >
                        {alert.severity}
                      </span>
                      {alert.expires && (
                        <span className="mt-1 block text-sm text-ink-muted">
                          Until {formatTime(alert.expires)}
                        </span>
                      )}
                    </span>
                  </summary>

                  <div className="mt-3 space-y-3 pl-5 text-sm">
                    {alert.instruction && (
                      <div className="rounded-md bg-sand px-3 py-2">
                        <h3 className="font-semibold text-forest">What to do</h3>
                        <p className="mt-1 whitespace-pre-line">{alert.instruction}</p>
                      </div>
                    )}
                    {alert.description && <p className="whitespace-pre-line">{alert.description}</p>}
                    {alert.area && <p className="text-xs text-ink-muted">Area: {alert.area}</p>}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default AlertBanner;