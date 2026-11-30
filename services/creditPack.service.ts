"use server";

import { httpClient } from "@/axios/httpClients";
import {
  CreditPack,
  CreditPackPayload,
  CreditPacksResponse,
  FetchCreditPacksParams,
} from "@/app/dashboard/credit-packs/types";

interface RequestError {
  message?: string;
  response?: {
    data?: Record<string, unknown> | string;
  };
}

const extractErrorMessage = (error: unknown, fallback: string): string => {
  const reqError = error as RequestError | undefined;
  const data = reqError?.response?.data;
  if (!data) return reqError?.message || fallback;
  if (typeof data === "string") return data;
  if (typeof data.detail === "string") return data.detail;
  if (typeof data.message === "string") return data.message;
  for (const val of Object.values(data)) {
    if (typeof val === "string") return val;
    if (Array.isArray(val) && typeof val[0] === "string") return val[0];
  }
  return reqError?.message || fallback;
};

export const fetchCreditPacks = async (params?: FetchCreditPacksParams) => {
  try {
    const queryParams: Record<string, unknown> = {};
    if (params?.page) queryParams.page = params.page;
    if (params?.page_size) queryParams.page_size = params.page_size;
    if (params?.search) queryParams.search = params.search;
    if (params?.is_active !== undefined) queryParams.is_active = params.is_active;

    const response = await httpClient.get("api/v1/dashboard/credit-packs/", {
      params: queryParams,
    });
    return {
      success: true,
      data: response as CreditPacksResponse,
    };
  } catch (error: unknown) {
    return {
      success: false,
      message: extractErrorMessage(error, "Failed to fetch credit packs"),
      data: null,
    };
  }
};

export const createCreditPack = async (payload: CreditPackPayload) => {
  try {
    const response = await httpClient.post("api/v1/dashboard/credit-packs/", payload);
    return {
      success: true,
      data: response as CreditPack,
    };
  } catch (error: unknown) {
    return {
      success: false,
      message: extractErrorMessage(error, "Failed to create credit pack"),
      data: null,
    };
  }
};

export const updateCreditPack = async (id: string, payload: Partial<CreditPackPayload>) => {
  try {
    const response = await httpClient.patch(`api/v1/dashboard/credit-packs/${id}/`, payload);
    return {
      success: true,
      data: response as CreditPack,
    };
  } catch (error: unknown) {
    return {
      success: false,
      message: extractErrorMessage(error, "Failed to update credit pack"),
      data: null,
    };
  }
};

export const deleteCreditPack = async (id: string) => {
  try {
    await httpClient.delete(`api/v1/dashboard/credit-packs/${id}/`);
    return { success: true };
  } catch (error: unknown) {
    return {
      success: false,
      message: extractErrorMessage(error, "Failed to delete credit pack"),
    };
  }
};
