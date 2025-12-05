// Modal thông báo nhắc nhở sự kiện sắp diễn ra, hiển thị khi nhận tín hiệu từ socket
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Clock, MapPin, AlertCircle } from "lucide-react";
import type { Reminder } from "@/types/reminder";

// Props nhận reminder cần hiển thị và trạng thái mở/đóng
interface ReminderNotificationProps {
  reminder?: Reminder;
  open?: boolean;
  onClose?: () => void;
}

export const ReminderNotification = ({
  reminder,
  open = false,
  onClose,
}: ReminderNotificationProps) => {
  const [isAnimating, setIsAnimating] = useState(false);

  // Bật animation mỗi khi modal được mở
  useEffect(() => {
    if (open) {
      setIsAnimating(true);
    }
  }, [open]);

  // Đóng modal với hiệu ứng mờ dần, sau 300ms mới gọi onClose để cập nhật state bên ngoài
  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      onClose?.();
    }, 300);
  };

  // Format thời gian để hiển thị đẹp trong giao diện nhắc nhở
  const formatDateTime = (dateTime: string) => {
    try {
      const date = new Date(dateTime);
      return {
        date: date.toLocaleDateString("vi-VN", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        time: date.toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }),
      };
    } catch {
      return { date: dateTime, time: "" };
    }
  };

  if (!reminder || !open) return null;

  const startTime = formatDateTime(reminder.start_time);
  const endTime = reminder.end_time ? formatDateTime(reminder.end_time) : null;

  return (
    <>
      {/* Backdrop với animation */}
      <button
        type="button"
        onClick={handleClose}
        onKeyDown={(e) => {
          if (e.key === "Escape") handleClose();
        }}
        className={`fixed inset-0 z-40 transition-opacity duration-300 cursor-default ${
          isAnimating
            ? "opacity-50 bg-black"
            : "opacity-0 bg-transparent pointer-events-none"
        }`}
        aria-label="Close notification"
      />

      {/* Notification Modal với animation */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center pointer-events-none ${
          isAnimating ? "pointer-events-auto" : ""
        }`}
      >
        <div
          className={`bg-linear-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden transition-all duration-300 transform ${
            isAnimating ? "scale-100 opacity-100" : "scale-95 opacity-0"
          }`}
        >
          {/* Header với icon animation */}
          <div className="relative bg-linear-to-r from-blue-500 to-indigo-600 px-6 py-6 overflow-hidden">
            {/* Animated background */}
            <div className="absolute inset-0 opacity-10">
              <div
                className={`absolute inset-0 transition-all duration-1000 ${
                  isAnimating ? "animate-pulse" : ""
                }`}
              >
                <div className="absolute top-0 left-0 w-40 h-40 bg-white rounded-full mix-blend-overlay blur-3xl opacity-20" />
                <div className="absolute bottom-0 right-0 w-40 h-40 bg-white rounded-full mix-blend-overlay blur-3xl opacity-20" />
              </div>
            </div>

            {/* Content */}
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={`transition-all duration-1000 ${
                    isAnimating ? "animate-bounce" : ""
                  }`}
                >
                  <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-lg">
                    <AlertCircle className="w-7 h-7 text-blue-600" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-blue-50 opacity-90">
                    Nhắc nhở
                  </p>
                  <h2 className="text-xl font-bold text-white">
                    Sự kiện sắp tới
                  </h2>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-1 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors duration-200"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6 space-y-4">
            {/* Event Title - Hàng riêng */}
            <div
              className={`transition-all duration-500 delay-100 py-4 border-b-2 border-blue-200 ${
                isAnimating
                  ? "translate-x-0 opacity-100"
                  : "-translate-x-8 opacity-0"
              }`}
            >
              <p className="text-2xl font-bold text-gray-900 leading-tight">
                {reminder.event}
              </p>
            </div>

            {/* Event Details */}
            <div className="space-y-3">
              {/* Time */}
              <div
                className={`flex items-start gap-3 transition-all duration-500 delay-150 ${
                  isAnimating
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-8 opacity-0"
                }`}
              >
                <div className="shrink-0 mt-1">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-100">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-700">
                    Thời gian
                  </p>
                  <p className="text-base text-gray-900 font-medium">
                    {startTime.time}
                  </p>
                  <p className="text-sm text-gray-600">{startTime.date}</p>
                  {endTime && (
                    <p className="text-sm text-gray-500 mt-1">
                      Kết thúc: {endTime.time}
                    </p>
                  )}
                </div>
              </div>

              {/* Location */}
              {reminder.location && (
                <div
                  className={`flex items-start gap-3 transition-all duration-500 delay-200 ${
                    isAnimating
                      ? "translate-x-0 opacity-100"
                      : "-translate-x-8 opacity-0"
                  }`}
                >
                  <div className="shrink-0 mt-1">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-amber-100">
                      <MapPin className="w-5 h-5 text-amber-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-700">
                      Địa điểm
                    </p>
                    <p className="text-base text-gray-900">
                      {reminder.location}
                    </p>
                  </div>
                </div>
              )}

              {/* Reminder time */}
              <div
                className={`flex items-center gap-3 p-3 bg-blue-100 rounded-lg transition-all duration-500 delay-250 ${
                  isAnimating
                    ? "translate-x-0 opacity-100"
                    : "-translate-x-8 opacity-0"
                }`}
              >
                <div className="text-blue-600">⏰</div>
                <p className="text-sm font-medium text-blue-900">
                  Bạn đã được nhắc nhở trước {reminder.reminder_minutes} phút
                </p>
              </div>
            </div>

            {/* Action Button - Chỉ nút Đã hiểu */}
            <div
              className={`transition-all duration-500 delay-300 pt-4 ${
                isAnimating
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`}
            >
              <Button
                onClick={handleClose}
                className="w-full bg-linear-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 h-12 rounded-lg text-base"
              >
                Đã hiểu
              </Button>
            </div>
          </div>

          {/* Bottom accent line */}
          <div className="h-1 bg-linear-to-r from-blue-400 via-indigo-500 to-purple-500" />
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }

        .animate-bounce {
          animation: bounce 1s infinite;
        }

        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </>
  );
};
