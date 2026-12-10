import {
    Activity, CloudHail, CloudRainWind, CloudSnow, Droplets, Flame, Mountain,
    MountainSnow, Snowflake, Sun, ThermometerSnowflake, ThermometerSun, Tornado,
    TriangleAlert, Waves, WavesArrowUp, Wind, Zap,
} from "lucide-react";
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

// One color mood per card, in rank order (warm rust, sage, aubergine)
const CARD_MOODS = [
    { box: "bg-rust/15", lines: "text-rust", ring: "border-rust text-rust-link" },
    { box: "bg-sage/25", lines: "text-forest", ring: "border-forest text-forest" },
    { box: "bg-aubergine/15", lines: "text-aubergine", ring: "border-aubergine text-aubergine" },
];

/** Faint topographic contour lines, drawn in the current text color. */
function ContourLines({ className }) {
    return (
        <svg
            viewBox="0 0 300 120"
            preserveAspectRatio="none"
            className={`absolute inset-0 h-full w-full ${className}`}
            aria-hidden="true"
        >
            <g fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5">
                <path d="M-10,30 C60,10 120,50 180,30 S280,10 310,25" />
                <path d="M-10,55 C50,35 130,75 190,55 S270,35 310,50" />
                <path d="M-10,80 C70,60 120,100 200,80 S280,60 310,75" />
                <path d="M-10,105 C60,85 140,125 210,105 S290,85 310,100" />
            </g>
        </svg>
    );
}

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
    const mood = CARD_MOODS[(rank - 1) % CARD_MOODS.length];

    return (
        <li className="overflow-hidden rounded-lg border border-line-strong bg-card">
            {/* Tinted box with contour lines, the icon in a ring badge, and the rank on top */}
            <div className={`relative flex h-32 items-center justify-center ${mood.box}`}>
                <ContourLines className={mood.lines} />
                <span
                    className={`relative flex h-20 w-20 items-center justify-center rounded-full border-2 bg-card ${mood.ring}`}
                >
                    <Icon size={36} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-full bg-forest text-sm font-semibold text-paper">
                    {String(rank).padStart(2, "0")}
                </span>
            </div>

            <div className="p-5">
                <span
                    className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold ${RATING_BADGES[hazard.rating] ?? DEFAULT_BADGE}`}
                >
                    {hazard.rating} risk
                </span>

                <h3 className="mt-2 font-display text-2xl font-bold uppercase tracking-wide text-forest">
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