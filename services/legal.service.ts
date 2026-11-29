"use server";

import { httpClient } from "@/axios/httpClients";

export type PolicyType = "TERMS" | "HELP" | "PRIVACY" | "PAYMENT" | "MEDICAL";

export const fetchPolicy = async (policyType: PolicyType | string) => {
  try {
    const response = await httpClient.get(`api/v1/dashboard/policies/${policyType}/`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error fetching policy for ${policyType}:`, error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch policy",
      data: null,
    };
  }
};

export const updatePolicy = async (policyType: PolicyType | string, payload: { content: string }) => {
  try {
    const response = await httpClient.post(`api/v1/dashboard/policies/${policyType}/`, payload);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error updating policy for ${policyType}:`, error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to update policy",
      data: null,
    };
  }
};
