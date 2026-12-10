import { useEffect, useState } from "react";
import { getAlerts, getChecklist, getCountyRisk, getDeclarations, getLocation } from "./api";
import AlertBanner from "./components/AlertBanner";
import Checklist from "./components/Checklist";
import DisasterHistory from "./components/DisasterHistory";
import Landing from "./components/Landing";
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

/** The ?zip= value from the address bar, or null if it's missing or not 5 digits. */
function readZipFromUrl() {
  const zip = new URLSearchParams(window.location.search).get("zip");
  return /^\d{5}$/.test(zip ?? "") ? zip : null;
}

/** Fetch everything for one ZIP. Throws if the ZIP lookup itself fails. */
async function fetchDashboard(zip) {
  // 1. ZIP -> coordinates and county (everything else depends on this)
  const place = await getLocation(zip);

  // 2. Alerts, risk, history and checklist at the same time
  const fips = place.primary_county?.fips;
  const [alertsResult, riskResult, historyResult, checklistResult] = await Promise.allSettled([
    getAlerts(place.lat, place.lon),
    fips ? getCountyRisk(fips) : Promise.resolve(null),
    fips ? getDeclarations(fips) : Promise.resolve(null),
    fips ? getChecklist(fips) : Promise.resolve(null),
  ]);

  return {
    location: place,
    alerts: toSection(alertsResult),
    risk: toSection(riskResult),
    declarations: toSection(historyResult),
    checklist: toSection(checklistResult),
  };
}

function App() {
  const [searchedZip, setSearchedZip] = useState(readZipFromUrl);
  const [status, setStatus] = useState(searchedZip ? "loading" : "idle");  // idle | loading | ready | error
  const [error, setError] = useState(null);
  const [dashboard, setDashboard] = useState(null);   // { location, alerts, risk, declarations, checklist }

  // Whenever the ZIP changes, fetch its data. State is only set when the data arrives.
  useEffect(() => {
    if (!searchedZip) return;

    let ignore = false;     // set to true if a newer ZIP replaces this one mid-fetch
    fetchDashboard(searchedZip).then(
      (data) => {
        if (ignore) return;
        setDashboard(data);
        setStatus("ready");
      },
      (err) => {
        if (ignore) return;
        setError(err.message);
        setStatus("error");
      },
    );

    return () => {
      ignore = true;
    };
  }, [searchedZip]);

  // Back and Forward buttons: switch to whatever ZIP the URL now has
  useEffect(() => {
    function handlePopState() {
      const zip = readZipFromUrl();
      setSearchedZip(zip);
      setError(null);
      setStatus(zip ? "loading" : "idle");
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // A new search from the form
  function handleSearch(zip) {
    if (zip === searchedZip) return;      // already showing (or loading) this ZIP
    setSearchedZip(zip);
    setError(null);
    setStatus("loading");
    window.history.pushState(null, "", `?zip=${zip}`);
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="bg-aubergine text-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-4 sm:px-6">
          <h1>
            <a
              href="/"
              className="flex items-center gap-3 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand"
            >
              <img src="/favicon.svg" alt="" className="h-9 w-9 rounded-md" />
              <span className="font-display text-3xl font-bold uppercase tracking-wide">Calm Before</span>
            </a>
          </h1>
          <p className="font-serif italic text-sand">
            Know your local disaster risks and get ready before the storm.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="max-w-xl">
          <SearchForm
            key={searchedZip ?? "empty"}
            initialZip={searchedZip ?? ""}
            onSearch={handleSearch}
            isLoading={status === "loading"}
          />
        </div>

        {status === "error" && (
          <p role="alert" className="mt-4 max-w-xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800">
            {error}
          </p>
        )}

        {status === "idle" && <Landing onPick={handleSearch} />}

        {status === "ready" && (
          <>
            <LocationSummary location={dashboard.location} />
            <AlertBanner alerts={dashboard.alerts} />
            <RiskCards risk={dashboard.risk} />

            {/* Chapters 03 and 04 side by side on wide screens */}
            <div className="grid gap-x-12 lg:grid-cols-2">
              <DisasterHistory declarations={dashboard.declarations} />
              <LocationMap location={dashboard.location} alerts={dashboard.alerts} />
            </div>

            <Checklist checklist={dashboard.checklist} />
          </>
        )}
      </main>
      <StatusFooter />
    </div>
  );
}

export default App;