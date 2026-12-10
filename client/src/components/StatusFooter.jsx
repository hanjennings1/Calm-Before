import { useEffect, useState } from "react";
import { getHealth } from "../api";

const LABELS = {
    checking: "Checking connection…",
    connected: "API connected",
    error: "API unavailable",
};

// Lighter status colors so the dot shows up on the dark green background
const DOT_COLORS = {
    checking: "bg-sand/60",
    connected: "bg-green-300",
    error: "bg-red-300",
};

const REPO_URL = "https://github.com/hanjennings1/Calm-Before";

function StatusFooter() {
    const [status, setStatus] = useState("checking");

    useEffect(() => {
        getHealth()
            .then((data) => setStatus(data.database === "ok" ? "connected" : "error"))
            .catch(() => setStatus("error"));
    }, []);

    return (
        <footer className="mt-16 bg-forest text-paper">
            <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2">
                <div>
                    <p className="font-display text-3xl font-bold uppercase tracking-wide">Calm Before</p>
                    <p className="mt-1 font-serif italic text-sand">For the places, and the people, we care about.</p>
                    <p className="mt-4 flex items-center gap-2 text-sm text-sand">
                        <span className={`h-2 w-2 rounded-full ${DOT_COLORS[status]}`} aria-hidden="true" />
                        {LABELS[status]}
                    </p>
                </div>

                <div className="space-y-3 text-sm text-sand md:text-right">
                    <p>
                        Not official emergency guidance. During an emergency, follow instructions from local officials.
                    </p>
                    <p>
                        Data: National Weather Service, OpenFEMA, FEMA National Risk Index, US Census Bureau and
                        Ready.gov. Not endorsed by FEMA.
                    </p>
                    <a
                        href={REPO_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block font-semibold text-paper underline hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand"
                    >
                        View the code on GitHub ↗
                        <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                </div>
            </div>
        </footer>
    );
}

export default StatusFooter;