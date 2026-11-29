import { AxiosInstance, AxiosResponse } from "axios";

export const logGetSuccess = (
  axiosInst: AxiosInstance,
  response: AxiosResponse,
) => {
  const fullUrl = axiosInst.getUri(response.config);
  console.log(`[GET SUCCESS] ${fullUrl}`);
};
