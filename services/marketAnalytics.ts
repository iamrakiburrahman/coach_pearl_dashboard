"use server";

import { httpClient } from "@/axios/httpClients";

export const fetchMarketAnalyticsGraphData = async (params?: Record<string, any>) => {
    try {
        const response = await httpClient.get("api/v1/dashboard/market-analytics/user/", {
            params,
        });
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching market analytics user:", error?.response?.data || error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch market analytics user",
            data: null,
        };
    }
};

export const fetchMarketAnalyticsLocationData = async (params?: Record<string, any>) => {
    try {
        const response = await httpClient.get("api/v1/dashboard/market-analytics/coach/", {
            params,
        });
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching market analytics location:", error?.response?.data || error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch market analytics location",
            data: null,
        };
    }
};

// Backward-compatible alias
export const fetchMarketAnalyticsGraphDataOfCoach = fetchMarketAnalyticsLocationData;
