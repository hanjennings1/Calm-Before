import { useEffect, useState } from "react";
import { getHealth } from "../api";

const LABELS = {
    checking: "Checking connection…",
    connected: "API connected",
    error: "API unavailable",
};

const DOT_COLORS = {
    checking: "bg-line-strong",
    connected: "bg-sage",
    error: "bg-rust",
};

function StatusFooter() {
    const [status, setStatus] = useState("checking");

    useEffect(() => {
        getHealth()
            .then((data) => setStatus(data.database === "ok" ? "connected" : "error"))
            .catch(() => setStatus("error"));
    }, []);

    return (
        <footer className="mt-12 border-t border-line pt-4 text-sm text-ink-muted">
            <p className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${DOT_COLORS[status]}`} aria-hidden="true" />
                {LABELS[status]}
            </p>
            <p className="mt-1">
                Data: National Weather Service, OpenFEMA, FEMA National Risk Index and US Census Bureau.
                Not endorsed by FEMA.
            </p>
        </footer>
    );
}

export default StatusFooter;
