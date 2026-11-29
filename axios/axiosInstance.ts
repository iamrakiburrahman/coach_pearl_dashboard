import axios from "axios";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
if (!apiBaseUrl) {
  throw new Error(`Api base url is not defined in env file`);
}

async function getRefreshToken() {
  if (typeof window === "undefined") {
    try {
      const cookieStore = await cookies();
      return cookieStore.get("refresh_token")?.value || null;
    } catch {
      return null;
    }
  } else {
    try {
      const match = document.cookie.match(/(?:^|;\s*)refresh_token=([^;]+)/);
      return match ? decodeURIComponent(match[1]) : null;
    } catch {
      return null;
    }
  }
}

async function clearAuthTokens() {
  if (typeof window === "undefined") {
    try {
      const cookieStore = await cookies();
      cookieStore.delete("access_token");
      cookieStore.delete("refresh_token");
    } catch {
      // Silently catch if cookies cannot be modified in current phase
    }
  } else {
    try {
      document.cookie = "access_token=; path=/; max-age=0; SameSite=Lax";
      document.cookie = "refresh_token=; path=/; max-age=0; SameSite=Lax";
    } catch {
      // Silently catch
    }
  }
}
const httpClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 50000,
  headers: {
    "Content-Type": "application/json",
  },
});

// 1. Request Interceptor: Attach bearer token safely
httpClient.interceptors.request.use(
  async (config) => {
    const url = String(config.url || "");
    const isAuthEndpoint =
      url.includes("login") ||
      url.includes("register") ||
      url.includes("token/refresh");

    // Only attempt to read cookies if running on the server and not an auth endpoint
    if (typeof window === "undefined" && !isAuthEndpoint) {
      try {
        const cookieStore = await cookies();
        const token = cookieStore.get("access_token")?.value;

        if (token) {
          if (typeof (config.headers as any).set === "function") {
            (config.headers as any).set("Authorization", `Bearer ${token}`);
          } else {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
      } catch {
        // Fallback for contexts where cookies() is unavailable
      }
    } else if (typeof window !== "undefined" && !isAuthEndpoint) {
      // In browser environment, attach token from document.cookie if available
      try {
        const match = document.cookie.match(/(?:^|;\s*)access_token=([^;]+)/);
        const token = match ? decodeURIComponent(match[1]) : null;
        if (token) {
          if (typeof (config.headers as any).set === "function") {
            (config.headers as any).set("Authorization", `Bearer ${token}`);
          } else {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
      } catch {
        // Fallback if document.cookie is restricted
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// State variables for handling concurrent refresh requests
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else if (token) {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

// 2. Response Interceptor: Catch invalid tokens and refresh logic
httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Extract backend message dynamically
    const responseData = error.response?.data;
    const backendMessage =
      responseData?.message ||
      responseData?.detail ||
      responseData?.error ||
      (typeof responseData === "string" ? responseData : null);

    console.log("Backend response data:", JSON.stringify(responseData, null, 2));
    console.log("Extracted backendMessage:", backendMessage);

    // Check for invalid token error
    const isTokenInvalid =
      backendMessage === "Given token not valid for any token type" ||
      error.response?.status === 401;

    const requestUrl = String(originalRequest?.url || "");
    const isLoginEndpoint = requestUrl.includes("login");
    const isRefreshEndpoint = requestUrl.includes("token/refresh");

    // Never attempt token refresh or redirects on login endpoints
    if (isLoginEndpoint) {
      return Promise.reject(error);
    }

    if (isTokenInvalid && isRefreshEndpoint) {
      console.warn("Refresh token request returned 401. Session expired, clearing tokens.");
      isRefreshing = false;
      await clearAuthTokens();
      const authError = new Error("Refresh token is invalid or expired. Please log in again.");
      (authError as any).isAuthError = true;
      (authError as any).status = 401;
      processQueue(authError, null);
      try {
        redirect("/");
      } catch (e: any) {
        if (e?.digest?.startsWith("NEXT_REDIRECT")) throw e;
      }
      return Promise.reject(authError);
    }

    if (isTokenInvalid && originalRequest && !originalRequest._retry) {
      // If a refresh is already in progress, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              if (originalRequest.headers) {
                if (typeof originalRequest.headers.set === "function") {
                  originalRequest.headers.set("Authorization", `Bearer ${token}`);
                } else {
                  originalRequest.headers.Authorization = `Bearer ${token}`;
                }
              }
              resolve(httpClient(originalRequest));
            },
            reject: (err) => {
              reject(err);
            },
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refresh_token = await getRefreshToken();

        if (!refresh_token) {
          console.warn("No refresh token available. Clearing tokens and redirecting to login.");
          isRefreshing = false;
          await clearAuthTokens();
          const authError = new Error("No refresh token available. Session expired.");
          (authError as any).isAuthError = true;
          (authError as any).status = 401;
          processQueue(authError, null);
          try {
            redirect("/");
          } catch (e: any) {
            if (e?.digest?.startsWith("NEXT_REDIRECT")) throw e;
          }
          return Promise.reject(authError);
        }

        // Clean baseURL slash joining
        const refreshUrl = apiBaseUrl.endsWith("/")
          ? `${apiBaseUrl}api/v1/accounts/token/refresh/`
          : `${apiBaseUrl}/api/v1/accounts/token/refresh/`;

        // Hit token refresh endpoint using raw axios to avoid interceptor recursion
        const refreshResponse = await axios.post(
          refreshUrl,
          { refresh: refresh_token },
          { headers: { "Content-Type": "application/json" } }
        );

        const newAccessToken =
          refreshResponse.data?.access || refreshResponse.data?.access_token;

        if (newAccessToken) {
          // Update server-side cookies if running in Server context
          if (typeof window === "undefined") {
            try {
              const cookieStore = await cookies();
              cookieStore.set("access_token", newAccessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/",
                maxAge: 60 * 60 * 24, // 1 day
              });

              if (refreshResponse.data?.refresh) {
                cookieStore.set("refresh_token", refreshResponse.data.refresh, {
                  httpOnly: true,
                  secure: process.env.NODE_ENV === "production",
                  sameSite: "lax",
                  path: "/",
                  maxAge: 60 * 60 * 24 * 7, // 7 days
                });
              }
            } catch {
              // Silently catch if cookies cannot be modified in current render phase
            }
          } else {
            // In browser context, update document.cookie
            try {
              document.cookie = `access_token=${newAccessToken}; path=/; max-age=86400; SameSite=Lax`;
              if (refreshResponse.data?.refresh) {
                document.cookie = `refresh_token=${refreshResponse.data.refresh}; path=/; max-age=604800; SameSite=Lax`;
              }
            } catch {
              // Silently catch
            }
          }

          // Process all queued requests waiting for this refresh
          processQueue(null, newAccessToken);
          isRefreshing = false;

          // Update header and retry original request
          if (originalRequest.headers) {
            if (typeof originalRequest.headers.set === "function") {
              originalRequest.headers.set("Authorization", `Bearer ${newAccessToken}`);
            } else {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            }
          }
          return httpClient(originalRequest);
        } else {
          isRefreshing = false;
          await clearAuthTokens();
          const authError = new Error("No access token returned from refresh endpoint.");
          (authError as any).isAuthError = true;
          (authError as any).status = 401;
          processQueue(authError, null);
          try {
            redirect("/");
          } catch (e: any) {
            if (e?.digest?.startsWith("NEXT_REDIRECT")) throw e;
          }
          return Promise.reject(authError);
        }
      } catch (refreshError: any) {
        console.error("Token refresh failed. Refresh token is invalid:", refreshError?.response?.data || refreshError?.message);
        isRefreshing = false;
        await clearAuthTokens();

        const authError = new Error(
          refreshError?.response?.data?.detail ||
          refreshError?.response?.data?.message ||
          "Refresh token is invalid or expired. Session ended."
        );
        (authError as any).isAuthError = true;
        (authError as any).status = 401;

        processQueue(authError, null);

        try {
          redirect("/");
        } catch (e: any) {
          if (e?.digest?.startsWith("NEXT_REDIRECT")) throw e;
        }

        return Promise.reject(authError);
      }
    }

    return Promise.reject(error);
  }
);
export default httpClient;