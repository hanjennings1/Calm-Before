import { useState } from "react";

function SearchForm({ onSearch, isLoading, initialZip = "" }) {
    const [zip, setZip] = useState(initialZip);
    const isValid = /^\d{5}$/.test(zip);

    function handleChange(event) {
        // keep digits only (at most 5)
        setZip(event.target.value.replace(/\D/g, "").slice(0, 5));
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (isValid) onSearch(zip);
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1">
                <label htmlFor="zip" className="block text-sm font-semibold text-ink">
                    ZIP code
                </label>
                <input
                    id="zip"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    placeholder="e.g. 29678"
                    value={zip}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-lg border border-line-strong bg-card px-3 py-2 text-lg text-ink placeholder:text-ink-muted/70 focus:border-forest focus:outline-none focus:ring-2 focus:ring-sage/40"
                />
            </div>
            <button
                type="submit"
                disabled={!isValid || isLoading}
                className="rounded-lg bg-rust-button px-5 py-2 text-lg font-semibold text-card hover:bg-rust-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-muted"
            >
                {isLoading ? "Looking up…" : "Check my area"}
            </button>
        </form>
    );
}

export default SearchForm;
