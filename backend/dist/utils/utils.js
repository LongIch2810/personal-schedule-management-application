"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toResponse = void 0;
exports.getVietnamNowISO = getVietnamNowISO;
exports.getDateRangeForFilter = getDateRangeForFilter;
exports.calculateTheNotificationDueTime = calculateTheNotificationDueTime;
exports.formatVietnamISO = formatVietnamISO;
const toResponse = (reminder) => {
    return {
        data: reminder,
        status: 200,
        success: true,
        error: null,
    };
};
exports.toResponse = toResponse;
function getVietnamNowISO() {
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
    const get = (type) => parts.find((p) => p.type === type).value;
    return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}:${get("second")}`;
}
function formatVietnamISO(date) {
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
    const get = (type) => parts.find((p) => p.type === type).value;
    return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}:${get("second")}`;
}
function getDateRangeForFilter(range) {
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
function calculateTheNotificationDueTime(start_time, reminder_minutes) {
    const now = new Date();
    const startTime = new Date(start_time);
    const remindAt = new Date(startTime.getTime() - reminder_minutes * 60000);
    return now >= remindAt && now <= startTime;
}
