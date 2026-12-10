import {
    Activity, CloudHail, CloudRainWind, CloudSnow, Droplets, Flame, Mountain,
    MountainSnow, Snowflake, Sun, ThermometerSnowflake, ThermometerSun, Tornado,
    TriangleAlert, Waves, WavesArrowUp, Wind, Zap,
} from "lucide-react";
import Landscape from "./Landscape";
import SectionHeading from "./SectionHeading";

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
    IFLD: Droplets,              // Inland flooding
    ISTM: Snowflake,             // Ice storm
    LNDS: Mountain,              // Landslide
    LTNG: Zap,                   // Lightning
    SWND: Wind,                  // Strong wind
    TRND: Tornado,               // Tornado
    TSUN: WavesArrowUp,          // Tsunami
    WFIR: Flame,                 // Wildfire
    WNTW: CloudSnow,             // Winter weather
};

// Rating badge tones: stronger for higher ratings (full class names so Tailwind includes them)
const RATING_BADGES = {
    "Very High": "border-rust/40 bg-rust/15 text-rust-link",
    "Relatively High": "border-line-strong bg-sand text-rust-link",
    "Relatively Moderate": "border-line-strong bg-paper text-ink",
    "Relatively Low": "border-line bg-paper text-ink-muted",
};
const DEFAULT_BADGE = "border-line bg-paper text-ink-muted";

const TOP_COUNT = 3;
const SKIP_RATINGS = ["Very Low", "No Rating", "Not Applicable", "Insufficient Data"];

function Heading({ aside }) {
    return (
        <SectionHeading id="risk-heading" number={2} aside={aside}>
            Know the terrain
        </SectionHeading>
    );
}

function HazardCard({ hazard, rank }) {
    const Icon = HAZARD_ICONS[hazard.hazard_code] ?? TriangleAlert;
    const percent = Math.floor(hazard.score);

    return (
        <li className="overflow-hidden rounded-lg border border-line-strong bg-card">
            {/* Illustrated header with the rank on top */}
            <div className="relative h-32">
                <Landscape variant={rank - 1} />
                <span className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-full bg-forest text-sm font-semibold text-paper ring-2 ring-card/70">
                    {String(rank).padStart(2, "0")}
                </span>
            </div>

            <div className="p-5">
                <span
                    className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold ${RATING_BADGES[hazard.rating] ?? DEFAULT_BADGE}`}
                >
                    {hazard.rating} risk
                </span>

                <h3 className="mt-2 flex items-center gap-2 font-display text-2xl font-bold uppercase tracking-wide text-forest">
                    <Icon size={20} strokeWidth={2.25} aria-hidden="true" className="shrink-0" />
                    {hazard.hazard_name}
                </h3>

                <div className="mt-3 h-1.5 rounded-full bg-line" aria-hidden="true">
                    <div className="h-1.5 rounded-full bg-rust" style={{ width: `${percent}%` }} />
                </div>
                <p className="mt-2 text-sm text-ink-muted">
                    Higher risk than <span className="font-semibold text-ink">{percent}%</span> of US counties
                </p>
            </div>
        </li>
    );
}

function RiskCards({ risk }) {
    // No county for this ZIP (e.g. Connecticut): LocationSummary already explains
    if (!risk.data && !risk.error) return null;

    if (risk.error) {
        return (
            <section aria-labelledby="risk-heading" className="mt-12">
                <Heading />
                <p className="mt-3 rounded-lg border border-line-strong bg-card px-4 py-3 text-ink">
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
        <section aria-labelledby="risk-heading" className="mt-12">
            <Heading
                aside={
                    county.risk_rating && (
                        <p className="text-sm text-ink-muted">
                            Overall county risk:{" "}
                            <span className="font-semibold text-ink">{county.risk_rating}</span>
                        </p>
                    )
                }
            />
            <p className="mt-3 text-ink-muted">
                Your county's biggest natural hazards. Not a forecast, just a clearer view of the landscape.
            </p>

            <ol className="mt-4 grid gap-4 md:grid-cols-3">
                {topHazards.map((hazard, index) => (
                    <HazardCard key={hazard.hazard_code} hazard={hazard} rank={index + 1} />
                ))}
            </ol>

            <p className="mt-3 text-xs text-ink-muted">
                Source: FEMA National Risk Index. Scores compare this county with every other US county.
            </p>
        </section>
    );
}

export default RiskCards;