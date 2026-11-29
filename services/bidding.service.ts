"use server";

import { httpClient } from "@/axios/httpClients";
import { revalidatePath } from "next/cache";

export interface FetchCurrentBiddingParams {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
}

/**
 * Fetch current bidding configuration and details
 * GET /api/v1/dashboard/bidding/current/
 */
export const fetchCurrentBidding = async (params?: FetchCurrentBiddingParams) => {
  try {
    const queryParams: Record<string, unknown> = {};
    if (params?.page) queryParams.page = params.page;
    if (params?.page_size) queryParams.page_size = params.page_size;
    if (params?.search) queryParams.search = params.search;
    if (params?.status) queryParams.status = params.status;

    const response = await httpClient.get("api/v1/dashboard/bidding/current/", {
      params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
    });

    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching current bidding:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch current bidding data",
      data: null,
    };
  }
};

/**
 * Alias for fetchCurrentBidding
 */
export const getCurrentBidding = fetchCurrentBidding;

export interface BiddingPayload {
  title?: string;
  slot_1_min_price: string;
  slot_2_min_price: string;
  slot_3_min_price: string;
  slot_4_min_price: string;
  ticket_price: string;
  bidding_start_date?: string;
  bidding_end_date?: string;
  featured_start_date?: string;
  featured_end_date?: string;
  auto_renew?: boolean;
  cycle_duration_minutes?: number;
  featured_duration_minutes?: number;
  [key: string]: unknown;
}

export interface BiddingAutomationConfig {
  id?: string;
  is_enabled: boolean;
  auto_renew: boolean;
  title?: string;
  cycle_duration_minutes: number;
  featured_duration_minutes: number;
  slot_1_min_price?: string;
  slot_2_min_price?: string;
  slot_3_min_price?: string;
  slot_4_min_price?: string;
  ticket_price?: string;
  has_active_session?: boolean;
  active_session_id?: string | null;
  active_session_end_date?: string | null;
  updated_at?: string | null;
}

/**
 * Fetch bidding automation settings
 * GET /api/v1/dashboard/bidding/automation/
 */
export const fetchBiddingAutomation = async () => {
  try {
    const response = await httpClient.get("api/v1/dashboard/bidding/automation/");
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching bidding automation:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch bidding automation settings",
      data: null,
    };
  }
};

/**
 * Update bidding automation settings
 * PATCH /api/v1/dashboard/bidding/automation/
 */
export const updateBiddingAutomation = async (
  payload: Partial<BiddingAutomationConfig> & { apply_to_active_session?: boolean }
) => {
  try {
    const response = await httpClient.patch("api/v1/dashboard/bidding/automation/", payload);
    try {
      revalidatePath("/dashboard/bidding");
    } catch {
      // Ignored outside Server Action context
    }
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error updating bidding automation:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to update bidding automation settings",
      data: null,
    };
  }
};

/**
 * Toggle the entire bidding system Online or Offline
 * POST /api/v1/dashboard/bidding/toggle/
 */
export const toggleBiddingSystem = async (isEnabled: boolean) => {
  try {
    const response = await httpClient.post("api/v1/dashboard/bidding/toggle/", {
      is_enabled: isEnabled,
    });
    try {
      revalidatePath("/dashboard/bidding");
    } catch {
      // Ignored outside Server Action context
    }
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error toggling bidding system:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to toggle bidding status",
      data: null,
    };
  }
};

/**
 * Create new bidding configuration
 * POST /api/v1/dashboard/bidding/
 */
export const createBidding = async (payload: BiddingPayload) => {
  try {
    const response = await httpClient.post("api/v1/dashboard/bidding/", payload);
    try {
      revalidatePath("/dashboard/bidding");
    } catch {
      // Ignored if called outside Server Action context
    }
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error creating bidding configuration:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to create bidding configuration",
      data: null,
    };
  }
};

/**
 * Update existing bidding configuration
 * PATCH /api/v1/dashboard/bidding/ or /api/v1/dashboard/bidding/{id}/
 */
export const updateBidding = async (payload: Partial<BiddingPayload>, biddingId?: string) => {
  try {
    const url = biddingId ? `api/v1/dashboard/bidding/${biddingId}/` : "api/v1/dashboard/bidding/";
    const response = await httpClient.patch(url, payload);
    try {
      revalidatePath("/dashboard/bidding");
    } catch {
      // Ignored if called outside Server Action context
    }
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error updating bidding configuration:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to update bidding configuration",
      data: null,
    };
  }
};

/**
 * Save or update bidding configuration:
 * POST if no previous configuration exists, PATCH otherwise.
 */
export const saveBiddingConfig = async (payload: BiddingPayload, isExisting?: boolean, biddingId?: string) => {
  if (isExisting || biddingId) {
    return updateBidding(payload, biddingId);
  }
  return createBidding(payload);
};

export interface FetchSlotBiddersParams {
  page?: number;
  page_size?: number;
  search?: string;
}

/**
 * Fetch bidders list for a specific slot
 * GET /api/v1/dashboard/bidding/{biddingId}/slots/{slotNumber}/bidders/
 */
export const fetchSlotBidders = async (
  biddingId: string,
  slotNumber: number | string,
  params?: FetchSlotBiddersParams
) => {
  try {
    const queryParams: Record<string, unknown> = {};
    if (params?.page) queryParams.page = params.page;
    if (params?.page_size) queryParams.page_size = params.page_size;
    if (params?.search) queryParams.search = params.search;

    const response = await httpClient.get(
      `api/v1/dashboard/bidding/${biddingId}/slots/${slotNumber}/bidders/`,
      {
        params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
      }
    );

    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(
      `Error fetching slot ${slotNumber} bidders for bidding ${biddingId}:`,
      error?.response?.data || error
    );
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch slot bidders",
      data: null,
    };
  }
};

export interface FetchLotteryTicketsParams {
  page?: number;
  page_size?: number;
  search?: string;
}

/**
 * Fetch lottery tickets for slot 5 (Lottery slot)
 * GET /api/v1/dashboard/bidding/{biddingId}/lottery/tickets/
 */
export const fetchLotteryTickets = async (
  biddingId: string,
  params?: FetchLotteryTicketsParams
) => {
  try {
    const queryParams: Record<string, unknown> = {};
    if (params?.page) queryParams.page = params.page;
    if (params?.page_size) queryParams.page_size = params.page_size;
    if (params?.search) queryParams.search = params.search;

    const response = await httpClient.get(
      `api/v1/dashboard/bidding/${biddingId}/lottery/tickets/`,
      {
        params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
      }
    );

    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(
      `Error fetching lottery tickets for bidding ${biddingId}:`,
      error?.response?.data || error
    );
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch lottery tickets",
      data: null,
    };
  }
};

export interface FetchBiddingSessionsParams {
  status?: string;
  search?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
}

export interface BiddingSlotSummary {
  slot_number: number;
  slot_type: "BIDDING" | "LOTTERY" | string;
  minimum_price: string;
  winning_coach_name?: string | null;
  winning_bid_amount?: string | null;
}

export interface BiddingSessionItem {
  id: string;
  title: string;
  status: "ACTIVE" | "CLOSED" | "DRAFT" | "CANCELLED" | string;
  slot_1_min_price: string;
  slot_2_min_price: string;
  slot_3_min_price: string;
  slot_4_min_price: string;
  ticket_price: string;
  bidding_start_date: string;
  bidding_end_date: string;
  featured_start_date: string;
  featured_end_date: string;
  is_finalized: boolean;
  finalized_at?: string | null;
  auto_generated?: boolean;
  cycle_duration_minutes?: number | null;
  total_bids_count: number;
  total_tickets_sold: number;
  slots_summary?: BiddingSlotSummary[];
  created_by_email?: string;
  created_at: string;
}

export interface BiddingSlotDetail {
  id: string;
  slot_number: number;
  slot_type: "BIDDING" | "LOTTERY" | string;
  minimum_price: string;
  winning_coach?: any;
  winning_bid_amount?: string | null;
  winning_ticket_number?: string | null;
  current_top_bid?: string | null;
  total_bids_count: number;
  created_at?: string;
}

export interface BiddingSessionDetail {
  id: string;
  title: string;
  status: "ACTIVE" | "CLOSED" | "DRAFT" | "CANCELLED" | string;
  slot_1_min_price: string;
  slot_2_min_price: string;
  slot_3_min_price: string;
  slot_4_min_price: string;
  ticket_price: string;
  bidding_start_date: string;
  bidding_end_date: string;
  featured_start_date: string;
  featured_end_date: string;
  is_finalized: boolean;
  finalized_at?: string | null;
  auto_generated?: boolean;
  cycle_duration_minutes?: number | null;
  total_bids_count: number;
  total_tickets_sold: number;
  created_by_email?: string;
  slots: BiddingSlotDetail[];
  created_at: string;
  updated_at?: string;
}

/**
 * List all bidding sessions with status, 5-slot summary, and participation stats.
 * GET /api/v1/dashboard/bidding/
 */
export const fetchBiddingSessions = async (params?: FetchBiddingSessionsParams) => {
  try {
    const queryParams: Record<string, unknown> = {};
    if (params?.status) queryParams.status = params.status;
    if (params?.search) queryParams.search = params.search;
    if (params?.ordering) queryParams.ordering = params.ordering;
    if (params?.page) queryParams.page = params.page;
    if (params?.page_size) queryParams.page_size = params.page_size;

    const response = await httpClient.get("api/v1/dashboard/bidding/", {
      params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
    });

    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error("Error fetching bidding sessions:", error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch bidding sessions",
      data: null,
    };
  }
};

/**
 * Retrieve complete overview for a single bidding session with all 5 nested slots and leader info.
 * GET /api/v1/dashboard/bidding/<uuid:pk>/
 */
export const fetchBiddingSessionById = async (id: string) => {
  try {
    const response = await httpClient.get(`api/v1/dashboard/bidding/${id}/`);
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error fetching bidding session ${id}:`, error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to fetch bidding session details",
      data: null,
    };
  }
};

/**
 * Manually finalize a bidding session:
 * Selects highest bidder for slots 1-4, random draw for slot 5, sets status to CLOSED & is_finalized=true.
 * POST /api/v1/dashboard/bidding/<uuid:pk>/finalize/
 */
export const finalizeBiddingSession = async (id: string) => {
  try {
    const response = await httpClient.post(`api/v1/dashboard/bidding/${id}/finalize/`, {});
    try {
      revalidatePath("/dashboard/bidding");
      revalidatePath(`/dashboard/bidding/${id}`);
    } catch {
      // Ignored if called outside Server Action context
    }
    return {
      success: true,
      data: response,
    };
  } catch (error: any) {
    console.error(`Error finalizing bidding session ${id}:`, error?.response?.data || error);
    return {
      success: false,
      message:
        error?.response?.data?.message ||
        error?.response?.data?.detail ||
        error?.message ||
        "Failed to finalize bidding session",
      data: null,
    };
  }
};




