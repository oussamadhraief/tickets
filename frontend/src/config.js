// Set the public API origin for local development or the deployed frontend.
export const api_base_url = (process.env.REACT_APP_API_BASE_URL || "http://localhost:5000").replace(/\/$/, "");
