/* eslint-disable @typescript-eslint/no-explicit-any */
import { AxiosResponse } from "axios";

export const logSuccess = (
  method: string,
  response: AxiosResponse,
  fallbackPayload?: any,
) => {
  const { url = "", baseURL = "", data } = response.config;

  let payload = data;
  try {
    payload = typeof data === "string" ? JSON.parse(data) : data;
  } catch (e) {
    payload = fallbackPayload || data;
  }

  const fullUrl = baseURL
    ? `${baseURL}/${url}`.replace(/([^:]\/)\/+/g, "$1")
    : url;

  console.log(`[${method.toUpperCase()} SUCCESS] ${fullUrl}`, { payload });
};
