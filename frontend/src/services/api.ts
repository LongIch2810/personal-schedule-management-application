// Client gọi REST API cho reminder, dùng axios
import axios from "axios";
import type {
  Reminder,
  RemindersResultData,
  RestApiResponse,
  SearchFilters,
} from "../types/reminder";

// URL base của backend, ưu tiên lấy từ env VITE_API_URL, fallback localhost:3000
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
// Prefix chung của các route reminder
const API_PREFIX = "/api/v1/reminders";

// Axios instance dùng chung cho toàn bộ request
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Tập hợp các hàm gọi API cho reminder
export const reminderApi = {
  createReminder: async (
    textInput: string
  ): Promise<RestApiResponse<Reminder>> => {
    const response = await apiClient.post<RestApiResponse<Reminder>>(
      `${API_PREFIX}/`,
      { text_input: textInput }
    );
    return response.data;
  },

  getReminders: async (
    filters: SearchFilters
  ): Promise<RestApiResponse<RemindersResultData>> => {
    const params = new URLSearchParams({
      page: filters.page.toString(),
      limit: filters.limit.toString(),
      range: filters.range,
    });
    if (filters.s) {
      params.append("s", filters.s);
    }
    const response = await apiClient.get<RestApiResponse<RemindersResultData>>(
      `${API_PREFIX}/search?${params.toString()}`
    );
    return response.data;
  },

  getReminder: async (id: number): Promise<RestApiResponse<Reminder>> => {
    const response = await apiClient.get<RestApiResponse<Reminder>>(
      `${API_PREFIX}/${id}`
    );
    return response.data;
  },

  updateReminder: async (
    id: number,
    data: Partial<Reminder>
  ): Promise<RestApiResponse<{ message: string }>> => {
    const response = await apiClient.patch<
      RestApiResponse<{ message: string }>
    >(`${API_PREFIX}/${id}`, data);
    return response.data;
  },

  deleteReminder: async (
    id: number
  ): Promise<RestApiResponse<{ message: string }>> => {
    const response = await apiClient.delete<
      RestApiResponse<{ message: string }>
    >(`${API_PREFIX}/${id}`);
    return response.data;
  },
};
