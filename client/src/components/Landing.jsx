const EXAMPLES = [
    { zip: "29605", place: "Greenville, SC" },
    { zip: "04737", place: "Ashland, ME" },
    { zip: "81657", place: "Vail, CO" },
    { zip: "65109", place: "Jefferson City, MO" },
];

const FEATURES = [
    "Active weather alerts from the National Weather Service",
    "Your county's biggest natural hazards, from FEMA's National Risk Index",
    "Federal disasters declared in your county, from the last 10 years back to the 1950s",
    "A preparedness checklist for those hazards, with progress saved in your browser",
];

function Landing({ onPick }) {
    return (
        <section aria-labelledby="landing-heading" className="mt-10 rounded-lg border border-line-strong bg-card p-6">
            <h2 id="landing-heading" className="text-xs font-semibold tracking-[0.15em] text-ink-muted uppercase">
                What's in your guide
            </h2>

            <ul className="mt-3 grid gap-x-8 gap-y-1.5 md:grid-cols-2">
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
                        className="rounded-full border border-line-strong bg-paper px-3 py-1.5 text-sm text-ink hover:border-aubergine hover:bg-sand focus-visible:ring-2 focus-visible:ring-forest focus-visible:outline-none"
                    >
                        <span className="font-semibold">{example.zip}</span> · {example.place}
                    </button>
                ))}
            </div>
        </section>
    );
}

export default Landing;
