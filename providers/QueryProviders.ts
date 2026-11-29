// In Next.js, this file would be called: app/providers.tsx
"use client";

// Since QueryClientProvider relies on useContext under the hood, we have to put 'use client' on top
import {
  environmentManager,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";

function makeQueryClient() {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        retry: (failureCount, error: any) => {
          if (
            error?.isAuthError ||
            error?.status === 401 ||
            error?.response?.status === 401
          ) {
            return false;
          }
          return failureCount < 2;
        },
      },
    },
  });

  if (typeof window !== "undefined") {
    client.getQueryCache().subscribe((event) => {
      if (event.type === "updated") {
        const data: any = (event as any).query?.state?.data;
        if (data && data.success === false) {
          const msg = String(data.message || "");
          const isAuthFail =
            data.isAuthError ||
            msg.includes("token not valid") ||
            msg.includes("Given token not valid") ||
            msg.includes("Token is invalid or expired") ||
            msg.includes("Authentication credentials were not provided") ||
            msg.includes("Session expired") ||
            msg.includes("Refresh token is invalid") ||
            msg.includes("No refresh token available");

          if (isAuthFail && window.location.pathname !== "/") {
            console.warn("Global query auth failure detected. Clearing cookies and redirecting to login.");
            document.cookie = "access_token=; path=/; max-age=0; SameSite=Lax";
            document.cookie = "refresh_token=; path=/; max-age=0; SameSite=Lax";
            window.location.href = "/";
          }
        }
      }
    });
  }

  return client;
}

let browserQueryClient: QueryClient | undefined = undefined;

function getQueryClient() {
  if (environmentManager.isServer()) {
    // Server: always make a new query client
    return makeQueryClient();
  } else {
    // Browser: make a new query client if we don't already have one
    // This is very important, so we don't re-make a new client if React
    // suspends during the initial render. This may not be needed if we
    // have a suspense boundary BELOW the creation of the query client
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}

export default function QueryProviders({ children }: { children: ReactNode }) {
  // NOTE: Avoid useState when initializing the query client if you don't
  //       have a suspense boundary between this and the code that may
  //       suspend because React will throw away the client on the initial
  //       render if it suspends and there is no boundary
  const queryClient = getQueryClient();

  return createElement(QueryClientProvider, { client: queryClient }, children);
}
