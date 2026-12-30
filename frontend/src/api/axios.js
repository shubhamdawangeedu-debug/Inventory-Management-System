
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080",
    withCredentials: true
});

// Read the CSRF cookie.
function getCookie(name) {
    const cookies = document.cookie.split(";");

    for (let cookie of cookies) {
        const [key, ...value] = cookie.trim().split("=");

        if (key === name) {
            return decodeURIComponent(value.join("="));
        }
    }

    return null;
}

// Attach CSRF token to unsafe HTTP requests.
api.interceptors.request.use((config) => {
    const method = config.method?.toLowerCase();

    if (["post", "put", "patch", "delete"].includes(method)) {
        const csrfToken = getCookie("XSRF-TOKEN");

        if (csrfToken) {
            config.headers["X-XSRF-TOKEN"] = csrfToken;
        }
    }

    return config;
});

export default api;