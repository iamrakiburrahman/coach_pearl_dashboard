"use server";

import { httpClient } from "@/axios/httpClients";

export interface FetchUsersParams {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
}

export const fetchDashboardUsers = async (params?: FetchUsersParams) => {
  try {
    const queryParams: Record<string, unknown> = {};
    if (params?.page) queryParams.page = params.page;
    if (params?.page_size) queryParams.page_size = params.page_size;
    if (params?.search) queryParams.search = params.search;
    if (params?.status && params.status !== "All Users") {
      queryParams.status = params.status;
    }

    const response = await httpClient.get("api/v1/dashboard/users/", {
      params: queryParams,
    });
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching dashboard users:", error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch dashboard users",
      data: null,
    };
  }
};

export const updateUserStatus = async (userId: string, status: string) => {
  try {
    const response = await httpClient.patch(`api/v1/dashboard/users/${userId}/status/`, {
      status: status.toLowerCase(),
    });
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error updating status for user ${userId}:`, error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to update user status",
      data: error?.response?.data || null,
    };
  }
};

export const fetchMarketAnalyticsStats = async () => {
  try {
    const response = await httpClient.get("api/v1/dashboard/market-analytics/stats/");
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

export const fetchMarketAnalyticsUser = async () => {
  try {
    const response = await httpClient.get("api/v1/dashboard/market-analytics/user/");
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

export const fetchDashboarOverviewData = async (params?: FetchUsersParams) => {
  try {
    const queryParams: Record<string, unknown> = {};
    if (params?.page) queryParams.page = params.page;
    if (params?.page_size) queryParams.page_size = params.page_size;
    if (params?.search) queryParams.search = params.search;
    if (params?.status && params.status !== "All Users") {
      queryParams.status = params.status;
    }

    const response = await httpClient.get("api/v1/dashboard/", {
      params: queryParams,
    });
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching dashboard users:", error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch dashboard users",
      data: null,
    };
  }
};