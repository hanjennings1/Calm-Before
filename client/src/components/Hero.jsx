import Landscape from "./Landscape";
import SearchForm from "./SearchForm";

/**
 * The top of the page: the place name, the search form and the landscape art.
 * `location` is null until a ZIP has loaded.
 */
function Hero({ location, zip, onSearch, isLoading }) {
    const primary = location?.primary_county;
    const others = location ? location.counties.slice(1) : [];

    let title = "Find your footing";
    if (location) title = primary ? primary.name : `ZIP ${location.zip}`;

    return (
        <section aria-labelledby="hero-heading" className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_22rem]">
            <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-ink-muted">
                    Your local field guide
                </p>
                <h2
                    id="hero-heading"
                    className="mt-2 font-display text-5xl leading-none font-bold tracking-wide text-forest uppercase sm:text-6xl"
                >
                    {title}
                    <span className="text-rust">.</span>
                </h2>

                {location && primary && (
                    <p className="mt-3 text-ink-muted">
                        {primary.state} · ZIP {location.zip}
                        {others.length > 0 && (
                            <>
                                {" "}· Mostly in {primary.name} ({Math.round(primary.land_share * 100)}%); also{" "}
                                {others.map((county) => county.name).join(", ")}
                            </>
                        )}
                    </p>
                )}

                {location && !primary && (
                    <p className="mt-3 max-w-xl rounded-lg border border-line-strong bg-sand px-4 py-3 text-ink">
                        County risk and disaster history aren't available for this ZIP code yet. Weather alerts below
                        still apply.
                    </p>
                )}

                {!location && (
                    <p className="mt-3 max-w-xl text-ink-muted">
                        Enter a US ZIP code to see active alerts, your county's biggest risks, its disaster history and
                        a checklist made for where you live.
                    </p>
                )}

                <div className="mt-6 max-w-xl">
                    <SearchForm key={zip ?? "empty"} initialZip={zip ?? ""} onSearch={onSearch} isLoading={isLoading} />
                </div>
            </div>

            <figure className="hidden rounded-md bg-sand p-2 md:block">
                <div className="h-56 overflow-hidden rounded-sm">
                    <Landscape variant={0} skyExtra={70} />
                </div>
                <figcaption className="px-2 pt-2 pb-1 text-center font-serif text-lg text-forest italic">
                    There's no place like prepared.
                </figcaption>
            </figure>
        </section>
    );
}

export default Hero;