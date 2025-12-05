// Dialog hiển thị chi tiết 1 reminder ở dạng dễ đọc
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { Reminder } from "@/types/reminder";

// Props nhận reminder cần xem và trạng thái mở/đóng dialog
interface ViewReminderDialogProps {
  reminder: Reminder;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Format chuỗi thời gian ISO thành nhiều kiểu hiển thị (full/date/time)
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
      }),
      full: date.toLocaleString("vi-VN", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  } catch {
    return {
      date: dateTime,
      time: "",
      full: dateTime,
    };
  }
};

// Tính trạng thái thời gian của sự kiện: sắp diễn ra / đang diễn ra / đã qua
const getTimeStatus = (startTime: string, endTime: string | null) => {
  const now = new Date();
  const start = new Date(startTime);
  const end = endTime ? new Date(endTime) : null;

  if (now < start) {
    const diff = start.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    if (days > 0)
      return {
        status: "upcoming",
        text: `Còn ${days} ngày`,
        color: "bg-gray-100 text-gray-900",
      };
    if (hours > 0)
      return {
        status: "upcoming",
        text: `Còn ${hours} giờ`,
        color: "bg-gray-100 text-gray-900",
      };
    const minutes = Math.floor(diff / (1000 * 60));
    return {
      status: "upcoming",
      text: `Còn ${minutes} phút`,
      color: "bg-gray-100 text-gray-900",
    };
  }
  if (end && now < end) {
    return {
      status: "ongoing",
      text: "Đang diễn ra",
      color: "bg-gray-200 text-gray-900",
    };
  }
  return {
    status: "past",
    text: "Đã qua",
    color: "bg-gray-100 text-gray-600",
  };
};

export const ViewReminderDialog = ({
  reminder,
  open,
  onOpenChange,
}: ViewReminderDialogProps) => {
  const startTime = formatDateTime(reminder.start_time);
  const endTime = reminder.end_time ? formatDateTime(reminder.end_time) : null;
  const timeStatus = getTimeStatus(reminder.start_time, reminder.end_time);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] bg-white border border-gray-900">
        <DialogHeader>
          <DialogTitle className="text-xl font-medium text-gray-900">
            Chi tiết sự kiện
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            Thông tin chi tiết về sự kiện #{reminder.id}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Sự kiện</label>
            <p className="text-base text-gray-900">{reminder.event}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Thời gian bắt đầu
              </label>
              <div>
                <p className="text-base text-gray-900">{startTime.full}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {startTime.date} lúc {startTime.time}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Thời gian kết thúc
              </label>
              {endTime ? (
                <div>
                  <p className="text-base text-gray-900">{endTime.full}</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {endTime.date} lúc {endTime.time}
                  </p>
                </div>
              ) : (
                <p className="text-base text-gray-500 italic">Không có</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Địa điểm
            </label>
            {reminder.location ? (
              <p className="text-base text-gray-900">{reminder.location}</p>
            ) : (
              <p className="text-base text-gray-500 italic">Không có</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Nhắc nhở trước
              </label>
              <div>
                <Badge variant="outline" className="font-medium">
                  {reminder.reminder_minutes} phút
                </Badge>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Trạng thái
              </label>
              <div>
                <Badge className={timeStatus.color}>{timeStatus.text}</Badge>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
