/* eslint-disable @typescript-eslint/no-explicit-any */
import { logError } from "@/utils/error.log";
import { logGetSuccess } from "@/utils/get.log";
import { logSuccess } from "@/utils/post.log";
import axiosInstance from "./axiosInstance";

export interface ApiREquestOptions {
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
}

export const httpGet = async (
  endpoint: string,
  options?: ApiREquestOptions,
) => {
  try {
    const response = await axiosInstance.get(endpoint, {
      params: options?.params,
      headers: options?.headers,
    });
    logGetSuccess(axiosInstance, response);
    return response.data;
  } catch (error: any) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    console.log(`get request to ${endpoint} failed:`, error);
    throw error;
  }
};

export const httPost = async (
  endpoint: string,
  data?: unknown,
  options?: ApiREquestOptions,
) => {
  try {
    const response = await axiosInstance.post(endpoint, data, {
      params: options?.params,
      headers: options?.headers,
    });
    logSuccess("POST", response, data);
    return response.data;
  } catch (error: any) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    logError("POST", error, data);
    console.log(`post request to ${endpoint} failed:`, error);
    throw error;
  }
};

export const httpPut = async (
  endpoint: string,
  data?: unknown,
  options?: ApiREquestOptions,
) => {
  try {
    const response = await axiosInstance.put(endpoint, data, {
      params: options?.params,
      headers: options?.headers,
    });
    return response.data;
  } catch (error: any) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    console.log(`put request to ${endpoint} failed:`, error);
    throw error;
  }
};

export const httpDelete = async (
  endpoint: string,
  options?: ApiREquestOptions,
) => {
  try {
    const response = await axiosInstance.delete(endpoint, {
      params: options?.params,
      headers: options?.headers,
    });
    return response.data;
  } catch (error: any) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    console.log(`delete request to ${endpoint} failed:`, error);
    throw error;
  }
};

export const httpPatch = async (
  endpoint: string,
  data?: unknown,
  options?: ApiREquestOptions,
) => {
  try {
    const response = await axiosInstance.patch(endpoint, data, {
      params: options?.params,
      headers: options?.headers,
    });
    logSuccess("PATCH", response, data);
    return response.data;
  } catch (error: any) {
    if (error?.digest?.startsWith("NEXT_REDIRECT")) {
      throw error;
    }
    logError("PATCH", error, data);
    throw error;
  }
};

export const httpClient = {
  get: httpGet,
  post: httPost,
  put: httpPut,
  delete: httpDelete,
  patch: httpPatch,
};
