import axios from "axios";
import { clearSessionId, getSessionId } from "./session";

const api = axios.create({
    baseURL: import.meta.env.VITE_SERVER_URL,
    withCredentials: true,
});

api.interceptors.request.use((config) => {
    if (typeof window === "undefined") {
        return config;
    }

    const sessionId = getSessionId();
    const headers = config.headers || {};

    if (sessionId) {
        if (typeof headers.set === "function") {
            headers.set("Authorization", `Bearer ${sessionId}`);
            headers.set("x-session-id", sessionId);
        } else {
            headers.Authorization = `Bearer ${sessionId}`;
            headers["x-session-id"] = sessionId;
        }
    } else {
        if (typeof headers.delete === "function") {
            headers.delete("Authorization");
            headers.delete("x-session-id");
        } else {
            delete headers.Authorization;
            delete headers["x-session-id"];
        }
    }

    config.headers = headers;

    return config;
});

// Render's free tier spins services down after inactivity and briefly
// rate-limits requests while a service wakes back up (429, with response
// header x-render-routing: hibernate-rate-limited). That's transient, so
// retry with backoff instead of surfacing a hard error to the user.
const WAKE_UP_RETRY_DELAYS_MS = [3000, 6000, 12000, 20000];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401 && typeof window !== "undefined") {
            clearSessionId();
        }

        if (error.response?.status === 429 && error.config) {
            const retryCount = error.config._retryCount || 0;

            if (retryCount < WAKE_UP_RETRY_DELAYS_MS.length) {
                error.config._retryCount = retryCount + 1;
                await wait(WAKE_UP_RETRY_DELAYS_MS[retryCount]);
                return api(error.config);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
