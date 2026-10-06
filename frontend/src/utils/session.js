// This file manages auth session data.
// It stores: sessionId in localStorage and in cookie too
// This is important because the Axios interceptor reads this session and adds it to every request.

// This constant is the key/name used to store the session ID.
export const SESSION_STORAGE_KEY = "sessionId";


// Function to get a cookie value using its name.
// get sessionId from cookie
const getCookie = (name) => {

    // If document does not exist, we are probably not in a browser.
    if (typeof document === "undefined") {
        return null;
    }

    // document.cookie gives all cookies as one string.
    // Example: "sessionId=abc123; theme=dark"
    const cookie = document.cookie

        // Convert the cookie string into an array.
        // Find the cookie that starts with "name=".
        .split("; ")
        .find((item) => item.startsWith(`${name}=`));

    // If cookie exists, extract and decode its value.
    // Otherwise, return null.
    return cookie
        ? decodeURIComponent(
            cookie.split("=").slice(1).join("=")
          )
        : null;
};

// Function to create/update a cookie.
const setCookie = (name, value) => {

    // Stop if document is not available.
    if (typeof document === "undefined") {
        return;
    }

    // Cookie will remain valid for 7 days.
    // 60 sec × 60 min × 24 hours × 7 days.
    const maxAge = 60 * 60 * 24 * 7;

    // Create the cookie.
    document.cookie = `${name}=${encodeURIComponent(value)}; ` +

        // Cookie is available throughout the website.
        `path=/; ` +

        // Cookie expires after 7 days.
        `max-age=${maxAge}; ` +

        // Cookie is sent only over HTTPS.
        `secure; ` +

        // Restricts some cross-site cookie requests.
        `samesite=lax`;
};

// Function to delete a cookie.
const clearCookie = (name) => {

    // Stop if document is not available.
    if (typeof document === "undefined") {
        return;
    }

    // max-age=0 makes the browser delete the cookie immediately.
    document.cookie =
        `${name}=; path=/; max-age=0; secure; samesite=lax`;
};


// Returns the session ID from localStorage.
// If it is not present there, it tries the cookie.
export const getSessionId = () => 
    localStorage.getItem(SESSION_STORAGE_KEY) || getCookie(SESSION_STORAGE_KEY);


// Function used to save/update the session ID.
export const setSessionId = (sessionId) => {

    // Check whether a valid session ID was provided.
    if (sessionId) {
        // Store the session ID in localStorage.
        localStorage.setItem(
            SESSION_STORAGE_KEY,
            sessionId
        );
        // Also store the session ID in a cookie.
        setCookie(
            SESSION_STORAGE_KEY,
            sessionId
        );
    } else {
        // If no session ID is provided, remove it from localStorage.
        localStorage.removeItem(SESSION_STORAGE_KEY);
        // Also remove it from the cookie.
        clearCookie(SESSION_STORAGE_KEY);
    }
};


// Function used during logout to remove the session completely.
export const clearSessionId = () => {

    // Remove session ID from localStorage.
    localStorage.removeItem(SESSION_STORAGE_KEY);

    // Remove session ID from the cookie.
    clearCookie(SESSION_STORAGE_KEY);
};



// setSessionId() stores, getSessionId() reads, and clearSessionId() deletes the session.