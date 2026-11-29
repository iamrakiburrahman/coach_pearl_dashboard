"use server";

import { httpClient } from "@/axios/httpClients";

export const fetchMarketAnalyticsGrowth = async (params?: Record<string, any>) => {
  try {
    const response = await httpClient.get("api/v1/dashboard/market-analytics/growth/", {
      params,
    });
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching market analytics growth:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch market analytics growth",
      data: null,
    };
  }
};

export const fetchMarketAnalyticsRevenueTrend = async (params?: Record<string, any>) => {
  try {
    const response = await httpClient.get("api/v1/dashboard/market-analytics/revenue-trend/", {
      params,
    });
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching market analytics revenue trend:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch market analytics revenue trend",
      data: null,
    };
  }
};

export const fetchMarketAnalyticsAnalyticsStats = async (params?: Record<string, any>) => {
  try {
    const response = await httpClient.get("api/v1/dashboard/market-analytics/analytics-stats/", {
      params,
    });
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching market analytics stats:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch market analytics stats",
      data: null,
    };
  }
};

export const fetchCoachesPerformance = async (params?: Record<string, any>) => {
  try {
    const response = await httpClient.get("api/v1/dashboard/coaches/performance/", {
      params,
    });
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching coaches performance:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch coaches performance",
      data: null,
    };
  }
};
