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

export const fetchUserStats = async () => {
  try {
    const response = await httpClient.get("api/v1/dashboard/users/stats/");
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching user stats:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch user stats",
      data: null,
    };
  }
};




export const fetchUserDetail = async (userId: string) => {
  try {
    const response = await httpClient.get(`api/v1/dashboard/users/${userId}/`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error fetching user detail for ${userId}:`, error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch user details",
      data: null,
    };
  }
};

export const updateUserStatus = async (userId: string, status: string) => {
  try {
    const response = await httpClient.patch(
      `api/v1/dashboard/users/${userId}/status/`,
      {
        status: status.toLowerCase(),
      },
    );
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(
      `Error updating status for user ${userId}:`,
      error?.response?.data || error,
    );

    let errorMsg = "Failed to update user status";
    const resData = error?.response?.data;
    if (resData) {
      if (typeof resData.detail === "string") {
        errorMsg = resData.detail;
      } else if (typeof resData.message === "string") {
        errorMsg = resData.message;
      } else if (typeof resData === "object") {
        const firstKey = Object.keys(resData)[0];
        const val = resData[firstKey];
        if (Array.isArray(val) && val.length > 0) {
          errorMsg = `${firstKey}: ${val[0]}`;
        } else if (typeof val === "string") {
          errorMsg = `${firstKey}: ${val}`;
        }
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
