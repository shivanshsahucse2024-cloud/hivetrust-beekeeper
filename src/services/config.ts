// Frontend config. Only public values belong here (VITE_* is bundled into the browser).
// The Gemini API key lives ONLY in the FastAPI backend; the browser never sees it.
const env = import.meta.env as Record<string, string | undefined>;

export const API_BASE_URL = env["VITE_API_BASE_URL"] ?? "http://localhost:8000";
// Mock mode stays on until VITE_USE_MOCK=false is set and the FastAPI backend is running.
export const USE_MOCK = env["VITE_USE_MOCK"] !== "false";
