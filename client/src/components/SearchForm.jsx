import { useState } from "react";

function SearchForm({ onSearch, isLoading }) {
    const [zip, setZip] = useState("");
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
                <label htmlFor="zip" className="block text-sm font-medium text-slate-700">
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
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-lg focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                />
            </div>
            <button
                type="submit"
                disabled={!isValid || isLoading}
                className="rounded-lg bg-sky-700 px-5 py-2 text-lg font-semibold text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
                {isLoading ? "Looking up…" : "Check my area"}
            </button>
        </form>
    );
}

export default SearchForm;
