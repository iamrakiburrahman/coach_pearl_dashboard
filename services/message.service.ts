"use server";

import { httpClient } from "@/axios/httpClients";

export interface SendMessageParams {
  user_type: "user" | "coach";
  id: string;
  message_title: string;
  message_body: string;
  attachment?: File | null;
}

export const sendDashboardMessage = async (formData: FormData) => {
  try {
    const response = await httpClient.post(
      "api/v1/dashboard/send-message/",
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
    console.error("Error sending dashboard message:", error?.response?.data || error);
    let errorMsg = "Failed to send message";
    const resData = error?.response?.data;
    if (resData) {
      if (typeof resData.detail === "string") {
        errorMsg = resData.detail;
      } else if (typeof resData.message === "string") {
        errorMsg = resData.message;
      } else if (Array.isArray(resData.user_type)) {
        errorMsg = resData.user_type[0];
      } else if (Array.isArray(resData.id)) {
        errorMsg = resData.id[0];
      } else if (Array.isArray(resData.message_title)) {
        errorMsg = resData.message_title[0];
      } else if (Array.isArray(resData.message_body)) {
        errorMsg = resData.message_body[0];
      } else if (Array.isArray(resData.attachment)) {
        errorMsg = resData.attachment[0];
      }
    } else if (error?.message) {
      errorMsg = error.message;
    }
    return {
      success: false,
      message: errorMsg,
      data: resData || null,
    };
  }
};
