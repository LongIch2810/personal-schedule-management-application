export interface Reminder {
  id: number;
  event: string;
  start_time: string;
  end_time: string | null;
  location: string;
  reminder_minutes: number;
  is_notified: boolean;
}

export interface RemindersResultData {
  reminders: Reminder[];
  page: number;
  total: number;
}

export interface RestApiResponse<T> {
  data: T;
  status: number;
  success: boolean;
  error: {
    code: number;
    success: boolean;
    details: string[];
  } | null;
}

export type ReminderRange = "today" | "this_week" | "this_month" | "all_time";

export interface SearchFilters {
  s?: string;
  range: ReminderRange;
  page: number;
  limit: number;
}
