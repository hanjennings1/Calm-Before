function LocationSummary({ location }) {
  const { zip, primary_county: primary, counties } = location;
  const others = counties.slice(1);           // any counties after the primary one

  return (
    <section aria-labelledby="location-heading" className="mt-8">
      <h2 id="location-heading" className="text-2xl font-semibold">
        {primary ? `${primary.name}, ${primary.state}` : `ZIP ${zip}`}
      </h2>

      {primary && (
        <p className="mt-1 text-slate-600">
          ZIP {zip}
          {others.length > 0 && (
            <>
              {" "}· Mostly in {primary.name} ({Math.round(primary.land_share * 100)}%); also{" "}
              {others.map((county) => county.name).join(", ")}
            </>
          )}
        </p>
      )}

      {!primary && (
        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
          County risk and disaster history aren't available for this ZIP code yet.
          Weather alerts below still apply.
        </p>
      )}
    </section>
  );
}

export default LocationSummary;