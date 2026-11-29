"use server";

import { httpClient } from "@/axios/httpClients";

export interface ApiNotificationItem {
  id: string;
  recipient?: string | null;
  recipient_email?: string | null;
  title: string;
  message: string;
  notification_type: string; // e.g. "COACH_APPLICATION", "PAYOUT_REQUEST", "REPORT", "PAYMENT", "SYSTEM", "USER", "SESSION"
  target_id?: string | null;
  metadata?: Record<string, any>;
  is_read: boolean;
  read_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiNotificationListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  total_count: number;
  unread_count: number;
  read_count: number;
  results: ApiNotificationItem[];
}

export interface FetchNotificationsParams {
  search?: string;
  is_read?: "true" | "false" | "all" | string;
  type?: string;
  notification_type?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  page_size?: number;
}

/**
 * GET /api/v1/dashboard/notifications/
 * Lists in-app notifications for the admin with pagination, search, and filtering.
 */
export const fetchDashboardNotifications = async (params?: FetchNotificationsParams) => {
  try {
    const queryParams: Record<string, unknown> = {};
    if (params?.search) queryParams.search = params.search;
    if (params?.is_read && params.is_read !== "all") {
      queryParams.is_read = params.is_read;
    }
    if (params?.notification_type && params.notification_type !== "ALL") {
      queryParams.notification_type = params.notification_type;
    } else if (params?.type && params.type !== "ALL") {
      queryParams.type = params.type;
    }
    if (params?.date_from) queryParams.date_from = params.date_from;
    if (params?.date_to) queryParams.date_to = params.date_to;
    if (params?.page) queryParams.page = params.page;
    if (params?.page_size) queryParams.page_size = params.page_size;

    const response = await httpClient.get("api/v1/dashboard/notifications/", {
      params: queryParams,
    });

    return {
      success: true,
      data: response as ApiNotificationListResponse,
    };
  } catch (error: any) {
    console.error("Error fetching notifications:", error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch notifications",
      data: null,
    };
  }
};

/**
 * GET /api/v1/dashboard/notifications/<uuid:pk>/
 * Retrieves details of a single admin notification by its UUID.
 */
export const fetchNotificationDetail = async (id: string) => {
  try {
    const response = await httpClient.get(`api/v1/dashboard/notifications/${id}/`);
    return {
      success: true,
      data: response as ApiNotificationItem,
    };
  } catch (error: any) {
    console.error(`Error fetching notification ${id}:`, error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch notification details",
      data: null,
    };
  }
};

/**
 * PATCH /api/v1/dashboard/notifications/<uuid:pk>/read/
 * Marks a single admin notification as read.
 */
export const markNotificationAsRead = async (id: string) => {
  try {
    const response = await httpClient.patch(`api/v1/dashboard/notifications/${id}/read/`);
    return {
      success: true,
      data: response as ApiNotificationItem,
    };
  } catch (error: any) {
    console.error(`Error marking notification ${id} as read:`, error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to mark notification as read",
      data: null,
    };
  }
};

/**
 * POST /api/v1/dashboard/notifications/mark-read/
 * Marks notifications as read in bulk (supports notification_ids or mark_all: true).
 */
export const markNotificationsAsReadBulk = async (payload: {
  notification_ids?: string[];
  mark_all?: boolean;
}) => {
  try {
    const response = await httpClient.post("api/v1/dashboard/notifications/mark-read/", payload);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error marking notifications as read bulk:", error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to mark notifications as read",
      data: null,
    };
  }
};

/**
 * DELETE /api/v1/dashboard/notifications/<uuid:pk>/
 * Deletes a single admin notification by ID.
 */
export const deleteNotification = async (id: string) => {
  try {
    const response = await httpClient.delete(`api/v1/dashboard/notifications/${id}/`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error deleting notification ${id}:`, error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to delete notification",
      data: null,
    };
  }
};

/**
 * POST /api/v1/dashboard/notifications/bulk-delete/
 * Deletes multiple notifications by a list of UUIDs.
 */
export const bulkDeleteNotifications = async (notificationIds: string[]) => {
  try {
    const response = await httpClient.post("api/v1/dashboard/notifications/bulk-delete/", {
      notification_ids: notificationIds,
    });
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error deleting notifications in bulk:", error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to delete notifications",
      data: null,
    };
  }
};

/**
 * Legacy Push Notification rules & broadcast endpoints
 */
export const sendPushNotification = async (formData: FormData) => {
  try {
    const response = await httpClient.post(
      "api/v1/dashboard/notifications/push/",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error sending push notification:", error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to send push notification",
      data: error,
    };
  }
};

export const fetchNotificationSettings = async () => {
  try {
    const response = await httpClient.get("api/v1/dashboard/notifications/settings/");
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching notification settings:", error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch notification settings",
      data: null,
    };
  }
};

export const updateNotificationSettings = async (payload: Record<string, boolean>) => {
  try {
    const response = await httpClient.patch(
      "api/v1/dashboard/notifications/settings/",
      payload
    );
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error updating notification settings:", error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to update notification settings",
      data: error?.response?.data || null,
    };
  }
};
