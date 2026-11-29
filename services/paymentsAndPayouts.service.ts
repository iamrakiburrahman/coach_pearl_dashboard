"use server";

import { httpClient } from "@/axios/httpClients";

export interface FetchPaymentsParams {
    page?: number;
    page_size?: number;
    search?: string;
    status?: string;
    role_type?: string;
    start_date?: string;
    end_date?: string;
}

export interface FetchPayoutsParams {
    page?: number;
    page_size?: number;
    search?: string;
    status?: string;
    start_date?: string;
    end_date?: string;
}

/**
 * Fetch payments dashboard transactions
 * GET /api/v1/dashboard/payments/
 */
export const fetchDashboardPayments = async (params?: FetchPaymentsParams) => {
    try {
        const queryParams: Record<string, unknown> = {};
        if (params?.page) queryParams.page = params.page;
        if (params?.page_size) queryParams.page_size = params.page_size;
        if (params?.search) queryParams.search = params.search;
        if (params?.status) queryParams.status = params.status;
        if (params?.role_type) queryParams.role_type = params.role_type;
        if (params?.start_date) queryParams.start_date = params.start_date;
        if (params?.end_date) queryParams.end_date = params.end_date;

        const response = await httpClient.get("api/v1/dashboard/payments/", {
            params: queryParams,
        });
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching dashboard payments:", error?.response?.data || error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch dashboard payments",
            data: null,
        };
    }
};

/**
 * Fetch coach payouts dashboard requests
 * GET /api/v1/dashboard/payouts/
 */
export const fetchDashboardPayouts = async (params?: FetchPayoutsParams) => {
    try {
        const queryParams: Record<string, unknown> = {};
        if (params?.page) queryParams.page = params.page;
        if (params?.page_size) queryParams.page_size = params.page_size;
        if (params?.search) queryParams.search = params.search;
        if (params?.status) queryParams.status = params.status;
        if (params?.start_date) queryParams.start_date = params.start_date;
        if (params?.end_date) queryParams.end_date = params.end_date;

        const response = await httpClient.get("api/v1/dashboard/payouts/", {
            params: queryParams,
        });
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching dashboard payouts:", error?.response?.data || error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch dashboard payouts",
            data: null,
        };
    }
};

/**
 * Approve a payout request
 * POST /api/v1/dashboard/payouts/{id}/approve/
 */
export const approveDashboardPayout = async (payoutId: string) => {
    try {
        const response = await httpClient.post(`api/v1/dashboard/payouts/${payoutId}/approve/`);
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error approving dashboard payout:", error?.response?.data || error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to approve dashboard payout",
            data: null,
        };
    }
};

/**
 * Reject a payout request
 * POST /api/v1/dashboard/payouts/{id}/reject/
 */
export const rejectDashboardPayout = async (payoutId: string, rejectionReason?: string) => {
    try {
        const response = await httpClient.post(`api/v1/dashboard/payouts/${payoutId}/reject/`, {
            rejection_reason: rejectionReason,
        });
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error rejecting dashboard payout:", error?.response?.data || error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to reject dashboard payout",
            data: null,
        };
    }
};

export type PaymentStatus =
    | "SUCCEEDED"
    | "FAILED"
    | "PENDING"
    | "REFUNDED"
    | "CANCELED"
    | "CANCELED_BY_STRIPE";

/**
 * Update payment status
 * PATCH /api/v1/dashboard/payments/{id}/status/
 * Accepts status: SUCCEEDED, FAILED, PENDING, REFUNDED, CANCELED, CANCELED_BY_STRIPE
 */
export const updatePaymentStatus = async (paymentId: string, status: PaymentStatus | string) => {
    try {
        const response = await httpClient.patch(`api/v1/dashboard/payments/${paymentId}/status/`, {
            status,
        });
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error updating payment status:", error?.response?.data || error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to update payment status",
            data: null,
        };
    }
};

/**
 * Cancel payment by Stripe
 * PATCH /api/v1/dashboard/payments/{id}/status/
 */
export const cancelPaymentByStripe = async (paymentId: string) => {
    return updatePaymentStatus(paymentId, "CANCELED_BY_STRIPE");
};


