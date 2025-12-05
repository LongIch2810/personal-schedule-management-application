import {
  ReminderRange,
  ReminderResponse,
  RestApiResponse,
} from "../shared/types";

// Helper chuẩn hóa format response REST (trường hợp chỉ trả về 1 reminder)
const toResponse = (
  reminder: ReminderResponse
): RestApiResponse<ReminderResponse, null> => {
  return {
    data: reminder,
    status: 200,
    success: true,
    error: null,
  };
};

// Lấy thời gian hiện tại theo múi giờ Việt Nam (Asia/Ho_Chi_Minh) và trả về dạng ISO không kèm timezone
function getVietnamNowISO(): string {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get(
    "minute"
  )}:${get("second")}`;
}

// Chuẩn hóa 1 đối tượng Date bất kỳ sang ISO string theo múi giờ Việt Nam
function formatVietnamISO(date: Date): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get(
    "minute"
  )}:${get("second")}`;
}

// Tính khoảng thời gian from/to cho các filter "today", "this_week", "this_month"
function getDateRangeForFilter(range: ReminderRange): {
  from: string;
  to: string;
} | null {
  const now = new Date();

  if (range === "today") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);

    const end = new Date(now);
    end.setHours(23, 59, 59, 999);

    return {
      from: formatVietnamISO(start),
      to: formatVietnamISO(end),
    };
  }

  if (range === "this_week") {
    const day = now.getDay() || 7;
    const start = new Date(now);
    start.setDate(now.getDate() - day + 1);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    return {
      from: formatVietnamISO(start),
      to: formatVietnamISO(end),
    };
  }

  if (range === "this_month") {
    const year = now.getFullYear();
    const month = now.getMonth();
    const start = new Date(year, month, 1);
    start.setHours(0, 0, 0, 0);

    const end = new Date(year, month + 1, 0);
    end.setHours(23, 59, 59, 999);

    return {
      from: formatVietnamISO(start),
      to: formatVietnamISO(end),
    };
  }
  return null;
}

// Xác định xem hiện tại có nằm trong khoảng thời gian cần nhắc (reminder window) hay không
// now ∈ [start_time - reminder_minutes, start_time]
function calculateTheNotificationDueTime(
  start_time: string,
  reminder_minutes: number
): boolean {
  const now = new Date();
  const startTime = new Date(start_time);
  const remindAt = new Date(startTime.getTime() - reminder_minutes * 60000);
  return now >= remindAt && now <= startTime;
}

export {
  toResponse,
  getVietnamNowISO,
  getDateRangeForFilter,
  calculateTheNotificationDueTime,
  formatVietnamISO,
};
