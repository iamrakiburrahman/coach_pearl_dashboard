"use server";

import { httpClient } from "@/axios/httpClients";

export interface CoachingStyle {
  id?: string | number;
  name?: string;
  [key: string]: any;
}

export interface ExpertiseArea {
  id?: string | number;
  name?: string;
  [key: string]: any;
}

export interface ExpertiseLevel {
  id?: string | number;
  name?: string;
  [key: string]: any;
}

/**
 * GET: Fetch list of coaching styles
 * Endpoint: GET /api/v1/dashboard/coaching-styles/
 */
export const getCoachingStyles = async () => {
  try {
    const response = await httpClient.get("api/v1/dashboard/coaching-styles/");
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching coaching styles:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch coaching styles",
      data: null,
    };
  }
};

/**
 * POST: Create a new coaching style
 * Endpoint: POST /api/v1/dashboard/coaching-styles/
 * Payload: { name: string }
 */
export const createCoachingStyle = async (payload: { name: string }) => {
  try {
    const response = await httpClient.post("api/v1/dashboard/coaching-styles/", payload);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error creating coaching style:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to create coaching style",
      data: null,
    };
  }
};

/**
 * DELETE: Delete a coaching style by ID
 * Endpoint: DELETE /api/v1/dashboard/coaching-styles/<uuid:pk>/
 */
export const deleteCoachingStyle = async (id: string) => {
  try {
    const response = await httpClient.delete(`api/v1/dashboard/coaching-styles/${id}/`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error deleting coaching style ${id}:`, error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to delete coaching style",
      data: null,
    };
  }
};

/**
 * GET: Fetch list of expertise areas
 * Endpoint: GET /api/v1/dashboard/expertise-areas/
 */
export const getExpertiseAreas = async () => {
  try {
    const response = await httpClient.get("api/v1/dashboard/expertise-areas/");
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching expertise areas:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch expertise areas",
      data: null,
    };
  }
};

/**
 * POST: Create a new expertise area
 * Endpoint: POST /api/v1/dashboard/expertise-areas/
 * Payload: { name: string }
 */
export const createExpertiseArea = async (payload: { name: string }) => {
  try {
    const response = await httpClient.post("api/v1/dashboard/expertise-areas/", payload);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error creating expertise area:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to create expertise area",
      data: null,
    };
  }
};

/**
 * DELETE: Delete an expertise area by ID
 * Endpoint: DELETE /api/v1/dashboard/expertise-areas/<uuid:pk>/
 */
export const deleteExpertiseArea = async (id: string) => {
  try {
    const response = await httpClient.delete(`api/v1/dashboard/expertise-areas/${id}/`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error deleting expertise area ${id}:`, error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to delete expertise area",
      data: null,
    };
  }
};

/**
 * GET: Fetch list of expertise levels
 * Endpoint: GET /api/v1/dashboard/expertise-levels/
 */
export const getExpertiseLevels = async () => {
  try {
    const response = await httpClient.get("api/v1/dashboard/expertise-levels/");
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching expertise levels:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch expertise levels",
      data: null,
    };
  }
};

/**
 * POST: Create a new expertise level
 * Endpoint: POST /api/v1/dashboard/expertise-levels/
 * Payload: { name: string }
 */
export const createExpertiseLevel = async (payload: { name: string }) => {
  try {
    const response = await httpClient.post("api/v1/dashboard/expertise-levels/", payload);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error creating expertise level:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to create expertise level",
      data: null,
    };
  }
};

/**
 * DELETE: Delete an expertise level by ID
 * Endpoint: DELETE /api/v1/dashboard/expertise-levels/<uuid:pk>/
 */
export const deleteExpertiseLevel = async (id: string) => {
  try {
    const response = await httpClient.delete(`api/v1/dashboard/expertise-levels/${id}/`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error deleting expertise level ${id}:`, error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to delete expertise level",
      data: null,
    };
  }
};