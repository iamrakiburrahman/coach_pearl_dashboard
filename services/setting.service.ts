"use server";

import { httpClient } from "@/axios/httpClients";

export const fetchPlatformSettings = async () => {
    try {
        const response = await httpClient.get("api/v1/dashboard/settings/");
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching platform settings:", error?.response?.data || error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch platform settings",
            data: null,
        };
    }
};
export const fetchSettingUserPlan = async () => {
    try {
        const response = await httpClient.get("api/v1/dashboard/plans/user/");
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching platform settings:", error?.response?.data || error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch platform settings",
            data: null,
        };
    }
};
export const fetchSettingCoachPlan = async () => {
    try {
        const response = await httpClient.get("api/v1/dashboard/plans/coach/");
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching platform settings:", error?.response?.data || error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch platform settings",
            data: null,
        };
    }
};

export interface UpdatePlatformSettingsPayload {
    session_commission?: number | string;
    call_commission_percentage?: number | string;
    text_commission_percentage?: number | string;
    support_email?: string;
}

export const updatePlatformSettings = async (payload: UpdatePlatformSettingsPayload) => {
    try {
        const response = await httpClient.patch("api/v1/dashboard/settings/", payload);
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error updating platform settings:", error?.response?.data || error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to update platform settings",
            data: null,
        };
    }
};

