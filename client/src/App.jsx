import { useState } from "react";
import { getAlerts, getCountyRisk, getDeclarations, getLocation } from "./api";
import AlertBanner from "./components/AlertBanner";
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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-4xl px-4 py-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-sky-700">Calm Before</h1>
          <p className="mt-1 text-slate-600">
            Know your local disaster risks and get ready before the storm.
          </p>
        </header>

        <SearchForm onSearch={handleSearch} isLoading={status === "loading"} />

        {status === "error" && (
          <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800">
            {error}
          </p>
        )}

        {status === "ready" && <LocationSummary location={location} />}
        {status === "ready" && <AlertBanner alerts={alerts} />}
        {status === "ready" && <RiskCards risk={risk} />}

        {/* Temporary: raw results, replaced by components in the next steps */}
        {status === "ready" && (
          <pre className="mt-6 overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">
            {JSON.stringify(
              {
                zip: location.zip,
                county: location.primary_county?.name ?? "none",
                alerts: alerts.error ?? `${alerts.data.count} active`,
                topHazard: risk.data?.hazards[0]?.hazard_name ?? risk.error ?? "none",
                declarations: declarations.data?.count ?? declarations.error ?? "none",
              },
              null,
              2,
            )}
          </pre>
        )}

        <StatusFooter />
      </main>
    </div>
  );
}

export default App;