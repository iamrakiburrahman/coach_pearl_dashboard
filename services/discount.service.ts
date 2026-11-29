"use server";

import { httpClient } from "@/axios/httpClients";
import {
  CreateDiscountPayload,
  Discount,
  DiscountCheckPayload,
  DiscountCheckResult,
  DiscountsResponse,
  FetchDiscountsParams,
  FinancePlan,
  SubscriptionCheckoutPayload,
  SubscriptionCheckoutResult,
  UpdateDiscountPayload,
} from "@/app/dashboard/discounts/types";

interface ErrorResponseData {
  message?: string;
  detail?: string;
  error?: string;
  [key: string]: unknown;
}

interface RequestError {
  message?: string;
  response?: {
    data?: ErrorResponseData | string;
  };
}

const extractBackendErrorMessage = (error: unknown, fallback: string): string => {
  const reqError = error as RequestError | undefined;
  const data = reqError?.response?.data;
  if (!data) return reqError?.message || fallback;
  if (typeof data === "string") return data;
  if (data.message && typeof data.message === "string") return data.message;
  if (data.detail && typeof data.detail === "string") return data.detail;
  if (data.error && typeof data.error === "string") return data.error;

  try {
    const errorList: string[] = [];
    const extract = (val: unknown, fieldName?: string) => {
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
        for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
          extract(v, k);
        }
      }
    };

    extract(data);
    const uniqueErrors = Array.from(new Set(errorList));
    if (uniqueErrors.length > 0) {
      return uniqueErrors.join("\n");
    }
  } catch {
    // fallback
  }

  return reqError?.message || fallback;
};

// ==========================================
// 1. Admin Dashboard Endpoints (/api/v1/dashboard/discounts/)
// ==========================================

/**
 * List all platform subscription discounts with summary statistics and pagination.
 * Endpoint: GET /api/v1/dashboard/discounts/
 */
export const fetchDiscounts = async (params?: FetchDiscountsParams) => {
  try {
    const queryParams: Record<string, unknown> = {};
    if (params?.page) queryParams.page = params.page;
    if (params?.page_size) queryParams.page_size = params.page_size;
    if (params?.search) queryParams.search = params.search;
    if (params?.is_active !== undefined) queryParams.is_active = params.is_active;
    if (params?.discount_type) queryParams.discount_type = params.discount_type;

    const response = await httpClient.get("api/v1/dashboard/discounts/", {
      params: queryParams,
    });

    return {
      success: true,
      data: response as DiscountsResponse,
    };
  } catch (error: unknown) {
    console.error("Error fetching discounts:", error);
    return {
      success: false,
      message: extractBackendErrorMessage(error, "Failed to fetch discounts"),
      data: null,
    };
  }
};

/**
 * Retrieve single discount details.
 * Endpoint: GET /api/v1/dashboard/discounts/<uuid:id>/
 */
export const fetchDiscountById = async (id: string) => {
  try {
    const response = await httpClient.get(`api/v1/dashboard/discounts/${id}/`);
    return {
      success: true,
      data: response as Discount,
    };
  } catch (error: unknown) {
    console.error(`Error fetching discount ${id}:`, error);
    return {
      success: false,
      message: extractBackendErrorMessage(error, "Failed to fetch discount details"),
      data: null,
    };
  }
};

/**
 * Create a discount and assign multiple users/coaches and target plans.
 * Endpoint: POST /api/v1/dashboard/discounts/
 */
export const createDiscount = async (payload: CreateDiscountPayload) => {
  try {
    const response = await httpClient.post("api/v1/dashboard/discounts/", payload);
    return {
      success: true,
      data: response as Discount,
    };
  } catch (error: unknown) {
    console.error("Error creating discount:", error);
    return {
      success: false,
      message: extractBackendErrorMessage(error, "Failed to create discount"),
      data: null,
    };
  }
};

/**
 * Update discount configuration, reassign users or coaches, change target plans, or adjust limits.
 * Endpoint: PATCH /api/v1/dashboard/discounts/<uuid:id>/
 */
export const updateDiscount = async (id: string, payload: UpdateDiscountPayload) => {
  try {
    const response = await httpClient.patch(`api/v1/dashboard/discounts/${id}/`, payload);
    return {
      success: true,
      data: response as Discount,
    };
  } catch (error: unknown) {
    console.error(`Error updating discount ${id}:`, error);
    return {
      success: false,
      message: extractBackendErrorMessage(error, "Failed to update discount"),
      data: null,
    };
  }
};

/**
 * Permanently delete a discount.
 * Endpoint: DELETE /api/v1/dashboard/discounts/<uuid:id>/
 */
export const deleteDiscount = async (id: string) => {
  try {
    const response = await httpClient.delete(`api/v1/dashboard/discounts/${id}/`);
    return {
      success: true,
      data: response,
    };
  } catch (error: unknown) {
    console.error(`Error deleting discount ${id}:`, error);
    return {
      success: false,
      message: extractBackendErrorMessage(error, "Failed to delete discount"),
      data: null,
    };
  }
};

// ==========================================
// 2. Client Endpoints (/api/v1/finance/)
// ==========================================

/**
 * Checks and previews any applicable discount for a subscription plan before purchasing.
 * Endpoint: POST /api/v1/finance/discounts/check/
 */
export const checkDiscount = async (payload: DiscountCheckPayload) => {
  try {
    const response = await httpClient.post("api/v1/finance/discounts/check/", payload);
    return {
      success: true,
      data: response as DiscountCheckResult,
    };
  } catch (error: unknown) {
    console.error("Error checking discount preview:", error);
    return {
      success: false,
      message: extractBackendErrorMessage(error, "Failed to check discount code"),
      data: null,
    };
  }
};

/**
 * Initiates subscription purchase. Automatically applies assigned discounts or accepts an optional promo code.
 * Endpoint: POST /api/v1/finance/subscriptions/checkout/
 */
export const checkoutSubscription = async (payload: SubscriptionCheckoutPayload) => {
  try {
    const response = await httpClient.post("api/v1/finance/subscriptions/checkout/", payload);
    return {
      success: true,
      data: response as SubscriptionCheckoutResult,
    };
  } catch (error: unknown) {
    console.error("Error creating subscription checkout:", error);
    return {
      success: false,
      message: extractBackendErrorMessage(error, "Failed to process subscription checkout"),
      data: null,
    };
  }
};

/**
 * Lists plans for the authenticated user or coach with auto-detected discounted price fields.
 * Endpoint: GET /api/v1/finance/plans/
 */
export const fetchFinancePlans = async () => {
  try {
    const response = await httpClient.get("api/v1/finance/plans/");
    return {
      success: true,
      data: response as FinancePlan[],
    };
  } catch (error: unknown) {
    console.error("Error fetching finance plans:", error);
    return {
      success: false,
      message: extractBackendErrorMessage(error, "Failed to fetch finance plans"),
      data: null,
    };
  }
};
