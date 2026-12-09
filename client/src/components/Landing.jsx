const EXAMPLES = [
    { zip: "29605", place: "Greenville, SC" },
    { zip: "04737", place: "Ashland, ME" },
    { zip: "81657", place: "Vail, CO" },
    { zip: "65109", place: "Jefferson City, MO" },
];

const FEATURES = [
    "Active weather alerts from the National Weather Service",
    "Your county's biggest natural hazards, from FEMA's National Risk Index",
    "Every federal disaster declared in your county since the 1950s",
];

function Landing({ onPick }) {
    return (
        <section aria-labelledby="landing-heading" className="mt-8 rounded-lg border border-line-strong bg-card p-6">
            <h2 id="landing-heading" className="font-display text-2xl font-bold tracking-wide text-forest">
                Start with your ZIP code
            </h2>
            <p className="mt-1 text-ink-muted">Enter a US ZIP code above to see:</p>

            <ul className="mt-3 space-y-1.5">
                {FEATURES.map((feature) => (
                    <li key={feature} className="flex gap-2">
                        <span aria-hidden="true" className="text-rust">•</span>
                        {feature}
                    </li>
                ))}
            </ul>

            <p className="mt-5 text-sm font-semibold text-ink">Or try an example:</p>
            <div className="mt-2 flex flex-wrap gap-2">
                {EXAMPLES.map((example) => (
                    <button
                        key={example.zip}
                        type="button"
                        onClick={() => onPick(example.zip)}
                        className="rounded-full border border-line-strong bg-paper px-3 py-1.5 text-sm text-ink hover:border-aubergine hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                    >
                        <span className="font-semibold">{example.zip}</span> · {example.place}
                    </button>
                ))}
            </div>
        </section>
    );
}

export default Landing;