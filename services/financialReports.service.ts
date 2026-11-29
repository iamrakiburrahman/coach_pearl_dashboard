"use server";

import { httpClient } from "@/axios/httpClients";

export const fetchFinancialReports = async () => {
    try {
        const response = await httpClient.get("api/v1/dashboard/financial-stats/");
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching financial reports:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch financial reports",
            data: null,
        };
    }
};

export const fetchFinancialChartData = async (params?: Record<string, any>) => {
    try {
        const response = await httpClient.get("api/v1/dashboard/financial-stats/chart", { params });
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching financial chart data:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch financial chart data",
            data: null,
        };
    }
};

export const fetchTransactions = async (params?: Record<string, any>) => {
    try {
        const response = await httpClient.get("api/v1/dashboard/transactions/", { params });
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching transactions:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch transactions",
            data: null,
        };
    }
};
