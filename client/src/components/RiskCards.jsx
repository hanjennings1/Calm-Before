import {
    Activity, CloudHail, CloudRainWind, CloudSnow, Droplets, Flame, Mountain,
    MountainSnow, Snowflake, Sun, ThermometerSnowflake, ThermometerSun, Tornado,
    TriangleAlert, Waves, WavesArrowUp, Wind, Zap,
} from "lucide-react";

// One icon per FEMA National Risk Index hazard code
const HAZARD_ICONS = {
    AVLN: MountainSnow,          // Avalanche
    CFLD: Waves,                 // Coastal flooding
    CWAV: ThermometerSnowflake,  // Cold wave
    DRGT: Sun,                   // Drought
    ERQK: Activity,              // Earthquake
    HAIL: CloudHail,             // Hail
    HWAV: ThermometerSun,        // Heat wave
    HRCN: CloudRainWind,         // Hurricane
    ISTM: Snowflake,             // Ice storm
    LNDS: Mountain,              // Landslide
    LTNG: Zap,                   // Lightning
    IFLD: Droplets,              // Inland flooding
    SWND: Wind,                  // Strong wind
    TRND: Tornado,               // Tornado
    TSUN: WavesArrowUp,          // Tsunami
    WFIR: Flame,                 // Wildfire
    WNTW: CloudSnow,             // Winter weather
};


// FEMA's ratings, lowest to highest: the meter fills this many of 5 steps
const RATING_LEVELS = {
    "Very Low": 1,
    "Relatively Low": 2,
    "Relatively Moderate": 3,
    "Relatively High": 4,
    "Very High": 5,
};
const METER_STEPS = [1, 2, 3, 4, 5];
const TOP_COUNT = 5;
const SKIP_RATINGS = ["Very Low", "No Rating", "Not Applicable", "Insufficient Data"];

function SectionHeading() {
    return (
        <h2 id="risk-heading" className="font-display text-2xl font-bold tracking-wide text-forest">
            Top natural hazards
        </h2>
    );
}

function RatingMeter({ rating }) {
    const level = RATING_LEVELS[rating] ?? 0;
    // aria-hidden: the rating is already written out in text next to it
    return (
        <div className="mt-2 flex gap-1" aria-hidden="true">
            {METER_STEPS.map((step) => (
                <span
                    key={step}
                    className={`h-1.5 flex-1 rounded-full ${step <= level ? "bg-rust" : "bg-line"}`}
                />
            ))}
        </div>
    );
}

function HazardIcon({ code }) {
    const Icon = HAZARD_ICONS[code] ?? TriangleAlert;
    return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-forest">
            <Icon size={18} strokeWidth={2} aria-hidden="true" />
        </span>
    );
}

function RiskCards({ risk }) {
    // No county for this ZIP (e.g. Connecticut): LocationSummary already explains
    if (!risk.data && !risk.error) return null;

    if (risk.error) {
        return (
            <section aria-labelledby="risk-heading" className="mt-8">
                <SectionHeading />
                <p className="mt-2 rounded-lg border border-line-strong bg-card px-4 py-3 text-ink">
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
                <SectionHeading />
                {county.risk_rating && (
                    <p className="text-sm text-ink-muted">
                        Overall county risk:{" "}
                        <span className="font-semibold text-ink">{county.risk_rating}</span>
                    </p>
                )}
            </div>

            <ol className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {topHazards.map((hazard, index) => (
                    <li
                        key={hazard.hazard_code}
                        className="rounded-lg border border-line-strong bg-card p-4 text-ink"
                    >
                        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                            #{index + 1}
                        </p>
                        <div className="flex items-center gap-2">
                            <HazardIcon code={hazard.hazard_code} />
                            <h3 className="text-lg font-semibold text-forest">{hazard.hazard_name}</h3>
                        </div>                        <p className="mt-1 text-sm font-semibold text-rust-link">
                            {hazard.rating ?? "No rating"}
                        </p>
                        <RatingMeter rating={hazard.rating} />
                        <p className="mt-2 text-xs text-ink-muted">
                            Higher risk than {Math.floor(hazard.score)}% of US counties
                        </p>
                    </li>
                ))}
            </ol>

            <p className="mt-2 text-xs text-ink-muted">
                Source: FEMA National Risk Index. Scores compare this county with every other US county.
            </p>
        </section>
    );
}

export default RiskCards;