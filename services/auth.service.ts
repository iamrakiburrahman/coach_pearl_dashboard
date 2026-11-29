"use server"
import { httpClient } from "@/axios/httpClients"
import { loginSchema } from "@/schema/zodSchema"
import { cookies } from "next/headers"

export const loginAction = async (payload: any) => {
    const parsePayload = loginSchema.safeParse(payload)
    if (!parsePayload.success) {
        const firstError = parsePayload.error.issues[0].message || "Invalid input"
        return {
            success: false,
            message: firstError,
            data: null
        }
    }

    const { email, password } = parsePayload.data;

    try {
        const response = await httpClient.post("api/v1/dashboard/login/", { email, password })

        if (response?.access) {
            const cookieStore = await cookies()
            cookieStore.set("access_token", response.access, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/",
                maxAge: 60 * 60 * 24, // 1 day
            })

            if (response?.refresh) {
                cookieStore.set("refresh_token", response.refresh, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "lax",
                    path: "/",
                    maxAge: 60 * 60 * 24 * 7, // 7 days
                })
            }
        }

        return {
            success: true,
            data: response
        }
    } catch (error: any) {
        return {
            success: false,
            message: error?.response?.data?.message || error?.response?.data?.detail || error?.message || "Something went wrong",
            data: null
        }
    }
}

export const logoutAction = async () => {
    try {
        const cookieStore = await cookies()
        const refreshToken = cookieStore.get("refresh_token")?.value

        // Call backend logout endpoint POST /api/v1/accounts/logout/
        const response = await httpClient.post("api/v1/accounts/logout/", {
            refresh: refreshToken,
        })

        // Clear tokens from server cookies
        cookieStore.delete("access_token")
        cookieStore.delete("refresh_token")

        return {
            success: true,
            message: response?.message || "Successfully logged out",
            data: response
        }
    } catch (error: any) {
        console.error("Backend logout error:", error?.response?.data || error)

        // Clear cookies regardless of backend response to ensure user is logged out locally
        try {
            const cookieStore = await cookies()
            cookieStore.delete("access_token")
            cookieStore.delete("refresh_token")
        } catch {
            // Silently catch
        }

        return {
            success: true,
            message: "Successfully logged out",
            data: null
        }
    }
}

/**
 * GET: Fetch authenticated user profile
 * Endpoint: GET /api/v1/accounts/profile/
 */
export const fetchUserProfile = async () => {
    try {
        const response = await httpClient.get("api/v1/accounts/profile/")
        return {
            success: true,
            data: response,
        }
    } catch (error: any) {
        if (error?.digest?.startsWith("NEXT_REDIRECT")) {
            throw error;
        }
        console.error("Error fetching user profile:", error?.response?.data || error);
        const isAuthError = Boolean(
            error?.isAuthError ||
            error?.status === 401 ||
            error?.response?.status === 401 ||
            error?.response?.data?.message?.includes("token") ||
            error?.response?.data?.detail?.includes("token")
        );
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch user profile",
            data: null,
            isAuthError,
        }
    }
}