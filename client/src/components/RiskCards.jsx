// Full class names (not built from pieces) so Tailwind includes them
const RATING_STYLES = {
    "Very High": "border-red-300 bg-red-50 text-red-900",
    "Relatively High": "border-orange-300 bg-orange-50 text-orange-900",
    "Relatively Moderate": "border-amber-300 bg-amber-50 text-amber-900",
    "Relatively Low": "border-sky-300 bg-sky-50 text-sky-900",
    "Very Low": "border-slate-300 bg-white text-slate-800",
};
const DEFAULT_STYLE = "border-slate-300 bg-white text-slate-800";
const TOP_COUNT = 5;
const SKIP_RATINGS = ["Very Low", "No Rating", "Not Applicable", "Insufficient Data"];

function RiskCards({ risk }) {
    // No county for this ZIP (e.g. Connecticut): LocationSummary already explains
    if (!risk.data && !risk.error) return null;

    if (risk.error) {
        return (
            <section aria-labelledby="risk-heading" className="mt-8">
                <h2 id="risk-heading" className="text-xl font-semibold">Top natural hazards</h2>
                <p className="mt-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-slate-700">
                    Risk information is unavailable right now. Please try again later.
                </p>
            </section>
        );
    }

    const { county, hazards } = risk.data;
    const topHazards = hazards
        .filter((hazard) => !SKIP_RATINGS.includes(hazard.rating))
        .slice(0, TOP_COUNT);

    return (
        <section aria-labelledby="risk-heading" className="mt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="risk-heading" className="text-xl font-semibold">Top natural hazards</h2>
                {county.risk_rating && (
                    <p className="text-sm text-slate-600">
                        Overall county risk: <span className="font-semibold">{county.risk_rating}</span>
                    </p>
                )}
            </div>

            <ol className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {topHazards.map((hazard, index) => (
                    <li
                        key={hazard.hazard_code}
                        className={`rounded-lg border p-4 ${RATING_STYLES[hazard.rating] ?? DEFAULT_STYLE}`}
                    >
                        <p className="text-xs font-semibold uppercase tracking-wide opacity-75">#{index + 1}</p>
                        <h3 className="text-lg font-semibold">{hazard.hazard_name}</h3>
                        <p className="mt-1 text-sm font-medium">{hazard.rating ?? "No rating"}</p>
                        <p className="mt-2 text-xs opacity-75">
                            Higher risk than {Math.floor(hazard.score)}% of US counties
                        </p>
                    </li>
                ))}
            </ol>

            <p className="mt-2 text-xs text-slate-500">
                Source: FEMA National Risk Index. Scores compare this county with every other US county.
            </p>
        </section>
    );
}

export default RiskCards;