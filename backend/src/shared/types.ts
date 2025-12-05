export interface ReminderResponse {
  id: number;
  event: string;
  start_time: string;
  end_time: string | null;
  location: string | null;
  reminder_minutes: number | null;
}
export interface RestApiResponse<T, E> {
  data: T;
  status: number;
  success: boolean;
  error: E | null;
}

export type Reminder = {
  event: string;
  start_time: string;
  end_time: string | null;
  location: string;
  reminder_minutes: number;
};

export type Error = {
  code: number;
  success: boolean;
  details: string[];
};

export enum HttpStatusCode {
  OK = 200,
  CREATED = 201,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  INTERNAL_SERVER_ERROR = 500,
}

export type SearchFilters = {
  s: string | undefined;
  range: ReminderRange;
};

export type RemindersResultData = {
  reminders: (Reminder & { id: number })[];
  page: number;
  total: number;
};

export type ReminderRange = "today" | "this_week" | "this_month" | "all_time";
