import { useState } from "react";
import { getAlerts, getCountyRisk, getDeclarations, getLocation } from "./api";
import AlertBanner from "./components/AlertBanner";
import DisasterHistory from "./components/DisasterHistory";
import LocationMap from "./components/LocationMap";
import LocationSummary from "./components/LocationSummary";
import RiskCards from "./components/RiskCards";
import SearchForm from "./components/SearchForm";
import StatusFooter from "./components/StatusFooter";

/** Turn a Promise.allSettled result into { data, error } for one dashboard section. */
function toSection(result) {
  return result.status === "fulfilled"
    ? { data: result.value, error: null }
    : { data: null, error: result.reason.message };
}

function App() {
  const [status, setStatus] = useState("idle");       // idle | loading | ready | error
  const [error, setError] = useState(null);
  const [location, setLocation] = useState(null);
  const [alerts, setAlerts] = useState(null);         // each section: { data, error }
  const [risk, setRisk] = useState(null);
  const [declarations, setDeclarations] = useState(null);

  async function handleSearch(zip) {
    setStatus("loading");
    setError(null);

    // 1. ZIP -> coordinates and county (everything else depends on this)
    let place;
    try {
      place = await getLocation(zip);
    } catch (err) {
      setError(err.message);
      setStatus("error");
      return;
    }

    // 2. Alerts, risk and history at the same time
    const fips = place.primary_county?.fips;
    const [alertsResult, riskResult, historyResult] = await Promise.allSettled([
      getAlerts(place.lat, place.lon),
      fips ? getCountyRisk(fips) : Promise.resolve(null),
      fips ? getDeclarations(fips) : Promise.resolve(null),
    ]);

    setLocation(place);
    setAlerts(toSection(alertsResult));
    setRisk(toSection(riskResult));
    setDeclarations(toSection(historyResult));
    setStatus("ready");
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="bg-forest-deep text-paper">
        <div className="mx-auto max-w-4xl px-4 py-8">
          <h1 className="font-display text-5xl font-bold tracking-wide">
            Calm Before
          </h1>
          <p className="mt-1 font-serif text-lg italic text-sand">
            Know your local disaster risks and get ready before the storm.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <SearchForm onSearch={handleSearch} isLoading={status === "loading"} />

        {status === "error" && (
          <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800">
            {error}
          </p>
        )}

        {status === "ready" && <LocationSummary location={location} />}
        {status === "ready" && <AlertBanner alerts={alerts} />}
        {status === "ready" && <RiskCards risk={risk} />}
        {status === "ready" && <DisasterHistory declarations={declarations} />}
        {status === "ready" && <LocationMap location={location} alerts={alerts} />}

        <StatusFooter />
      </main>
    </div>
  );
}

export default App;