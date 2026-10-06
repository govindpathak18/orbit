// This file is your central Axios API configuration file. It does three major things:
// 1. Creates one Axios instance for your backend.
// 2. Automatically adds the user's session ID to every request.
// 3. Handles common responses like 401 (unauthorized) and 429 (temporary rate limiting).


import axios from "axios";

// Import functions used to read and clear the user's session.
import { clearSessionId, getSessionId } from "./session";


// Create a customized Axios instance.
const api = axios.create({
    baseURL: import.meta.env.VITE_SERVER_URL,
    withCredentials: true, // Allow cookies to be sent with requests.
});


// Request Interceptor: This runs BEFORE every API request is sent.
api.interceptors.request.use((config) => {

    // If running outside the browser, don't access window.
    if (typeof window === "undefined") {
        return config;
    }

    // Get the user's session ID from localStorage/cookie.
    const sessionId = getSessionId();

    // Get existing request headers.
    // If headers don't exist, create an empty object.
    const headers = config.headers || {};

    // if sessionId exists, add it to the request headers, either as a Bearer token or a custom header.
    if (sessionId) {
        if (typeof headers.set === "function") {
            // Add session as a Bearer token.
            headers.set(
                "Authorization",
                `Bearer ${sessionId}`
            );
            // Also send the session ID using a custom header.
            headers.set(
                "x-session-id",
                sessionId
            );
        } else {
            headers.Authorization = `Bearer ${sessionId}`;
            headers["x-session-id"] = sessionId;
        }


    // If sessionId does not exist, remove any existing auth headers.
    } else {
        if (typeof headers.delete === "function") {
            headers.delete("Authorization");
            headers.delete("x-session-id");
        } else {
            delete headers.Authorization;
            delete headers["x-session-id"];
        }
    }
    // Put the updated headers back into the request config.
    config.headers = headers;

    // Return config so Axios can continue sending the request.
    return config;
});


// Time to wait before each retry when the Render server
// is waking up from inactivity.
const WAKE_UP_RETRY_DELAYS_MS = [
    3000,   // Wait 3 seconds
    6000,   // Wait 6 seconds
    12000,  // Wait 12 seconds
    20000   // Wait 20 seconds
];


// Helper function that waits for a given number of milliseconds.
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));


// This interceptor runs AFTER the server responds.
api.interceptors.response.use(
    (response) => {
        // Simply return the successful response.
        return response;
    },
    async (error) => {
        // 401 usually means the session/token is invalid
        // or the user is no longer authenticated.
        if (
            error.response?.status === 401 &&
            typeof window !== "undefined"
        ) {

            // Remove the invalid session from storage/cookie.
            clearSessionId();
        }
        // 429 means the server is temporarily rate-limiting
        // the request.
        if (
            error.response?.status === 429 &&
            error.config
        ) {

            // Get the number of times this request has
            // already been retried.
            //
            // If it doesn't exist, start with 0.
            const retryCount =
                error.config._retryCount || 0;


            // Check whether we still have retry attempts left.
            if (
                retryCount <
                WAKE_UP_RETRY_DELAYS_MS.length
            ) {

                // Increase the retry count.
                error.config._retryCount =
                    retryCount + 1;


                // Wait before trying the request again.
                await wait(
                    WAKE_UP_RETRY_DELAYS_MS[retryCount]
                );


                // Send the original request again.
                return api(error.config);
            }
        }


        // If the error wasn't handled by the retry logic,
        // send the error back to the calling code.
        return Promise.reject(error);
    }
);


// Export Axios instance so other files can use it.
export default api;


// Request Interceptor: This runs BEFORE every API request is sent.
//Before every request, the app checks:
// is there a sessionId?
// if yes, attach Authorization header
// also add x-session-id
// if no, remove any existing auth headers

// Response Interceptor: This runs AFTER the server responds.
// If the server responds with 401, clear the sessionId from storage/cookie.
// If the server responds with 429, retry the request after a delay.