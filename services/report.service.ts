"use server";

import { httpClient } from "@/axios/httpClients";

export interface FetchReportsParams {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
  target_source?: string;
}

export const fetchDashboardReports = async (params?: FetchReportsParams) => {
  try {
    const queryParams: Record<string, unknown> = {};
    if (params?.page) queryParams.page = params.page;
    if (params?.page_size) queryParams.page_size = params.page_size;
    if (params?.search) queryParams.search = params.search;
    if (params?.status && params.status !== "All") {
      queryParams.status = params.status;
    }
    if (params?.target_source && params.target_source !== "ALL") {
      queryParams.target_source = params.target_source;
    }

    const response = await httpClient.get("api/v1/dashboard/reports/", {
      params: queryParams,
    });

    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching dashboard reports:", error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch dashboard reports",
      data: null,
    };
  }
};

export interface ResolveReportPayload {
  resolution_message: string;
}

export const resolveDashboardReport = async (
  id: string,
  payload: ResolveReportPayload
) => {
  try {
    const response = await httpClient.post(
      `api/v1/dashboard/reports/${id}/resolve/`,
      payload
    );

    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error resolving dashboard report:", error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to resolve report",
      data: null,
    };
  }
};

export const fetchReportDetails = async (id: string) => {
  try {
    const response = await httpClient.get(`api/v1/dashboard/reports/${id}/`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching report details:", error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch report details",
      data: null,
    };
  }
};

export type ReportModerationAction =
  | "remove_post"
  | "remove_comment"
  | "hide_post"
  | "warn_user"
  | "suspend_user"
  | "block_user"
  | "send_warning"
  | "ban_from_group"
  | "resolve"
  | "remove_content";

export interface ModerateReportPayload {
  action: ReportModerationAction;
  resolution_message?: string;
  also_resolve?: boolean;
}

export const moderateDashboardReport = async (
  id: string,
  payload: ModerateReportPayload
) => {
  try {
    const response = await httpClient.post(
      `api/v1/dashboard/reports/${id}/actions/`,
      {
        action: payload.action,
        resolution_message: payload.resolution_message || "",
        also_resolve: payload.also_resolve ?? true,
      }
    );

    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error moderating dashboard report:", error);
    const resData = error?.response?.data;
    let message =
      resData?.detail ||
      resData?.message ||
      error?.message ||
      "Failed to apply moderation action";
    if (resData && typeof resData === "object") {
      const firstKey = Object.keys(resData)[0];
      const val = resData[firstKey];
      if (Array.isArray(val) && val.length > 0) {
        message = String(val[0]);
      } else if (typeof val === "string") {
        message = val;
      } else if (val && typeof val === "object") {
        const nested = Object.values(val)[0];
        if (Array.isArray(nested) && nested.length > 0) {
          message = String(nested[0]);
        }
      }
    }
    return {
      success: false,
      message,
      data: null,
    };
  }
};


