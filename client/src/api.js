const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000"

/** Fetch JSON from the API - Throw an error with the server's message if request fails */
async function request(path) {
    let response;
    try {
        response = await fetch(`${API_URL}${path}`);
    } catch {
        // fetch only throws when server cannot be reached at all
        throw new Error("Cannot reach the server. Check your connection and try again.");
    }

    const data = await response.json().catch(() => ({}));       // tolerate an empty or non-JSON body
    if (!response.ok) {
        const error = new Error(data.error ?? `Request failed (${response.status})`);
        error.status = response.status;
        throw error;
    }
    return data;
}

export const getHealth = () => request("/api/health");

export const getLocation = (zip) => request(`/api/location/${encodeURIComponent(zip)}`);

export const getAlerts = (lat, lon) => request(`/api/alerts?${new URLSearchParams({ lat, lon })}`);

export const getCountyRisk = (fips) => request(`/api/counties/${fips}/risk`);

export const getDeclarations = (fips) => request(`/api/counties/${fips}/declarations`);

export function getChecklist(fips) {
  return request(`/api/counties/${fips}/checklist`);
}