import axios from "axios";

const BASE_URL      = import.meta.env.VITE_API_BASE_URL as string
const CLIENT_ID     = import.meta.env.VITE_CLIENT_ID as string
const CLIENT_SECRET = import.meta.env.VITE_CLIENT_SECRET as string

const api = axios.create({ baseURL: BASE_URL });

let currentToken = import.meta.env.VITE_BEARER_TOKEN as string;
let refreshPromise: Promise<string> | null = null;

function tokenExpiresInSeconds(jwt: string): number {
  try {
    const payload = JSON.parse(atob(jwt.split(".")[1]));
    return payload.exp - Math.floor(Date.now() / 1000);
  } catch {
    return 0;
  }
}

async function fetchNewToken(): Promise<string> {
  const params = new URLSearchParams({
    grant_type: "client_credentials",
    scope: "profile api",
  });
  const resp = await axios.post(`${BASE_URL}/auth/oauth2/token`, params, {
    auth: { username: CLIENT_ID, password: CLIENT_SECRET },
  });
  return resp.data.access_token as string;
}

async function getValidToken(): Promise<string> {
  // Refresh proactively when less than 5 minutes remain
  if (tokenExpiresInSeconds(currentToken) > 300) {
    return currentToken;
  }

  // Deduplicate concurrent refresh calls
  if (!refreshPromise) {
    refreshPromise = fetchNewToken()
      .then((t) => {
        currentToken = t;
        return t;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

api.interceptors.request.use(async (config) => {
  config.headers.Authorization = `Bearer ${await getValidToken()}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401 && !err.config._retried) {
      err.config._retried = true;
      // Force a fresh token ignoring the expiry check
      refreshPromise = null;
      currentToken = "";
      err.config.headers.Authorization = `Bearer ${await getValidToken()}`;
      return api(err.config);
    }
    return Promise.reject(err);
  },
);

export default api;
