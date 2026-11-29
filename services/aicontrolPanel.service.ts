"use server";

import { httpClient } from "@/axios/httpClients";

export interface AiControlPanelStatsData {
    ai_triggers_today?: number;
    success_rate?: string;
    success_rate_raw?: number;
    active_rules?: number;
    average_response_time?: string;
    average_response_time_raw?: number;
}

export interface AiControlPanelStatsResponse {
    success?: boolean;
    data?: AiControlPanelStatsData;
}

export interface AiPersonalitySettingsData {
    tone?: string;
    selected_tone?: string;
    empathy_level?: number;
    custom_instructions?: string;
    [key: string]: any;
}

export interface UpdateAiPersonalityPayload {
    tone: string;
    empathy_level: number;
    custom_instructions: string;
}

export interface AiQuickSettingsData {
    daily_wisdom?: boolean;
    follow_up_milestone_messages?: boolean;
    emotional_detection?: boolean;
    daily_wisdom_source?: "MANUAL" | "AI_MODE" | "AI" | string;
    updated_at?: string;
    [key: string]: any;
}

export interface UpdateAiQuickSettingsPayload {
    daily_wisdom?: boolean;
    follow_up_milestone_messages?: boolean;
    emotional_detection?: boolean;
    daily_wisdom_source?: "MANUAL" | "AI_MODE" | string;
    [key: string]: any;
}

export interface CreateDailyWisdomPayload {
    date: string;
    quote: string;
}

export interface CreateAiMilestonePayload {
    day?: string | number;
    day_number?: number;
    quote?: string;
    [key: string]: any;
}

export interface FetchAiReportsParams {
    page?: number;
    page_size?: number;
    search?: string;
    status?: string;
}

export const fetchAiControlPanelStats = async () => {
    try {
        const response = await httpClient.get("api/v1/ai/stats/");
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching AI control panel stats:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch AI stats",
            data: null,
        };
    }
};

export const fetchAiPersonalitySettings = async () => {
    try {
        const response = await httpClient.get("api/v1/ai/settings/personality/");
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching AI personality settings:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch AI personality settings",
            data: null,
        };
    }
};

export const updateAiPersonalitySettings = async (payload: UpdateAiPersonalityPayload) => {
    try {
        const response = await httpClient.patch("api/v1/ai/settings/personality/", payload);

        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error updating AI personality settings:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to update AI personality settings",
            data: null,
        };
    }
};

export const fetchAiQuickSettings = async () => {
    try {
        const response = await httpClient.get("api/v1/ai/settings/quick/");
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching AI quick settings:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch AI quick settings",
            data: null,
        };
    }
};

export const updateAiQuickSettings = async (payload: UpdateAiQuickSettingsPayload) => {
    try {
        const response = await httpClient.patch("api/v1/ai/settings/quick/", payload);
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error updating AI quick settings:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to update AI quick settings",
            data: null,
        };
    }
};

export const createDailyWisdom = async (payload: CreateDailyWisdomPayload) => {
    try {
        const response = await httpClient.post("api/v1/ai/daily-wisdom/", payload);
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error creating daily wisdom:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to create daily wisdom",
            data: null,
        };
    }
};

export const fetchDailyWisdoms = async () => {
    try {
        const response = await httpClient.get("api/v1/ai/daily-wisdom/");
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching daily wisdoms:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch daily wisdoms",
            data: null,
        };
    }
};

export const deleteDailyWisdom = async (id: number | string) => {
    try {
        const response = await httpClient.delete(`api/v1/ai/daily-wisdom/${id}/`);
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error deleting daily wisdom:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to delete daily wisdom",
            data: null,
        };
    }
};

export const fetchAiMilestones = async () => {
    try {
        const response = await httpClient.get("api/v1/ai/milestones/");
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching AI milestones:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch AI milestones",
            data: null,
        };
    }
};

export const createAiMilestone = async (payload: CreateAiMilestonePayload) => {
    try {
        const response = await httpClient.post("api/v1/ai/milestones/", payload);
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error creating AI milestone:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to create AI milestone",
            data: null,
        };
    }
};

export const deleteAiMilestone = async (id: number | string) => {
    try {
        const response = await httpClient.delete(`api/v1/ai/milestones/${id}/`);
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error deleting AI milestone:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to delete AI milestone",
            data: null,
        };
    }
};

export const fetchAiReports = async (params?: FetchAiReportsParams) => {
    try {
        const queryParams: Record<string, unknown> = {};
        if (params?.page) queryParams.page = params.page;
        if (params?.page_size) queryParams.page_size = params.page_size;
        if (params?.search) queryParams.search = params.search;
        if (params?.status) queryParams.status = params.status;

        const response = await httpClient.get("api/v1/ai/reports/", {
            params: queryParams,
        });
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error("Error fetching AI reports:", error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to fetch AI reports",
            data: null,
        };
    }
};

export interface WarnAiReportPayload {
    subject?: string;
    message?: string;
    [key: string]: any;
}

export const warnAiReportUser = async (id: string, payload: WarnAiReportPayload) => {
    try {
        const response = await httpClient.post(`api/v1/ai/reports/${id}/warn/?source=ai_reports`, payload);
        return {
            success: true,
            data: response,
        };
    } catch (error: any) {
        console.error(`Error warning user for AI report ${id}:`, error);
        return {
            success: false,
            message:
                error?.response?.data?.message ||
                error?.response?.data?.detail ||
                error?.message ||
                "Failed to send warning",
            data: null,
        };
    }
};

