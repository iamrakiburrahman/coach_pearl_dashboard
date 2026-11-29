"use server";

import { httpClient } from "@/axios/httpClients";

export type PlanType = "user" | "coach" | string;

/**
 * Fetch subscription plans by plan type ("user" | "coach")
 * Endpoint: GET /api/v1/dashboard/plans/<str:plan_type>/
 */
export const fetchSettingPlansByType = async (planType: PlanType = "user") => {
  try {
    const response = await httpClient.get(`api/v1/dashboard/plans/${planType}/`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error fetching ${planType} plans:`, error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        `Failed to fetch ${planType} plans`,
      data: null,
    };
  }
};

/**
 * Convenience method to fetch User subscription plans
 * Endpoint: GET /api/v1/dashboard/plans/user/
 */
export const fetchSettingUserPlans = async () => {
  return fetchSettingPlansByType("user");
};

/**
 * Convenience method to fetch Coach subscription plans
 * Endpoint: GET /api/v1/dashboard/plans/coach/
 */
export const fetchSettingCoachPlans = async () => {
  return fetchSettingPlansByType("coach");
};

const extractBackendErrorMessage = (error: any, fallback: string): string => {
  const data = error?.response?.data;
  if (!data) return error?.message || fallback;
  if (typeof data === "string") return data;
  if (data.message && typeof data.message === "string") return data.message;
  if (data.detail && typeof data.detail === "string") return data.detail;
  if (data.error && typeof data.error === "string") return data.error;

  try {
    const errorList: string[] = [];
    const extract = (val: any, fieldName?: string) => {
      if (typeof val === "string") {
        if (!fieldName || val.toLowerCase().includes(fieldName.toLowerCase().replace(/_/g, " "))) {
          errorList.push(val);
        } else {
          const prettyField = fieldName
            .replace(/_/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());
          errorList.push(`${prettyField}: ${val}`);
        }
      } else if (Array.isArray(val)) {
        val.forEach((item) => extract(item, fieldName));
      } else if (val && typeof val === "object") {
        for (const [k, v] of Object.entries(val)) {
          extract(v, k);
        }
      }
    };

    extract(data);
    const uniqueErrors = Array.from(new Set(errorList));
    if (uniqueErrors.length > 0) {
      return uniqueErrors.join("\n");
    }
  } catch (e) {
    // fallback
  }

  return error?.message || fallback;
};

/**
 * Create a new subscription plan for a specific plan type ("user" | "coach")
 * Endpoint: POST /api/v1/dashboard/plans/<str:plan_type>/
 */
export const createSettingPlan = async (planType: PlanType, planData: any) => {
  try {
    const response = await httpClient.post(`api/v1/dashboard/plans/${planType}/`, planData);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(
      `Error creating ${planType} plan:`,
      JSON.stringify(error?.response?.data || error?.message || error, null, 2)
    );
    return {
      success: false,
      message: extractBackendErrorMessage(error, `Failed to create ${planType} plan`),
      data: null,
    };
  }
};

/**
 * Update an existing subscription plan
 * Endpoint: PATCH /api/v1/dashboard/plans/<str:plan_type>/<plan_id>/
 */
export const updateSettingPlan = async (
  planType: PlanType,
  planId: string | number,
  planData: any
) => {
  try {
    const response = await httpClient.patch(
      `api/v1/dashboard/plans/${planType}/${planId}/`,
      planData
    );
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(
      `Error updating ${planType} plan ${planId}:`,
      JSON.stringify(error?.response?.data || error?.message || error, null, 2)
    );
    return {
      success: false,
      message: extractBackendErrorMessage(error, `Failed to update ${planType} plan`),
      data: null,
    };
  }
};

/**
 * Delete a subscription plan
 * Endpoint: DELETE /api/v1/dashboard/plans/<str:plan_type>/<plan_id>/
 */
export const deleteSettingPlan = async (planType: PlanType, planId: string | number) => {
  try {
    const response = await httpClient.delete(
      `api/v1/dashboard/plans/${planType}/${planId}/`
    );
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error deleting ${planType} plan ${planId}:`, error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        `Failed to delete ${planType} plan`,
      data: null,
    };
  }
};
