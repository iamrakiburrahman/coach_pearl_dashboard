"use server";

import { httpClient } from "@/axios/httpClients";

export interface FetchCoachesParams {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
}

export const fetchDashboardCoaches = async (params?: FetchCoachesParams) => {
  try {
    const queryParams: Record<string, unknown> = {};
    if (params?.page) queryParams.page = params.page;
    if (params?.page_size) queryParams.page_size = params.page_size;
    if (params?.search) queryParams.search = params.search;
    if (params?.status && params.status !== "All Coaches") {
      queryParams.status = params.status;
    }

    const response = await httpClient.get(
      "api/v1/dashboard/coaches/",
      {
        params: queryParams,
      },
    );
    console.log(response);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(
      "Error fetching dashboard coaches:",
      error?.response?.data || error,
    );
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch dashboard coaches",
      data: null,
    };
  }
};

export const fetchCoachStats = async () => {
  try {
    const response = await httpClient.get("api/v1/dashboard/users/stats/");
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(
      "Error fetching coach stats:",
      error?.response?.data || error,
    );
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch coach stats",
      data: null,
    };
  }
};

export const updateCoachStatus = async (coachId: string, status: string) => {
  try {
    const response = await httpClient.patch(
      `api/v1/dashboard/coaches/${coachId}/status/`,
      {
        status: status.toLowerCase(),
      },
    );
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error updating coach status for ${coachId}:`, error);
    let errorMsg = "Failed to update coach status";
    const resData = error?.response?.data;
    if (resData) {
      if (typeof resData.detail === "string") {
        errorMsg = resData.detail;
      } else if (typeof resData.message === "string") {
        errorMsg = resData.message;
      } else if (typeof resData.status === "object" && Array.isArray(resData.status)) {
        errorMsg = resData.status[0];
      }
    } else if (error?.message) {
      errorMsg = error.message;
    }
    return {
      success: false,
      message: errorMsg,
      data: resData || null,
    };
  }
};

export const fetchCoachDetail = async (coachId: string) => {
  try {
    const response = await httpClient.get(`api/v1/dashboard/coaches/${coachId}/`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error fetching coach detail for ${coachId}:`, error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch coach details",
      data: null,
    };
  }
};

