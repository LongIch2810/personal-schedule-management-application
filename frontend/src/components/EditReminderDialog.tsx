// Dialog cho phép chỉnh sửa thông tin của 1 reminder đã được tạo
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

import { useReminderActions } from "@/hooks/useReminderActions";
import { useReminders } from "@/hooks/useReminders";
import type { Reminder } from "@/types/reminder";

// Props nhận reminder cần sửa và trạng thái mở/đóng dialog
interface EditReminderDialogProps {
  reminder: Reminder;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Chuyển chuỗi thời gian ISO sang format 'YYYY-MM-DDTHH:mm' để bind vào input datetime-local
const formatDateTimeForInput = (dateTime: string) => {
  try {
    const date = new Date(dateTime);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  } catch {
    return dateTime;
  }
};

// Ngược lại: chuyển từ giá trị datetime-local sang ISO string 'YYYY-MM-DDTHH:mm:ss' để gửi lên API
const formatForApi = (dateTimeLocal: string) => {
  if (!dateTimeLocal) return null;
  try {
    const date = new Date(dateTimeLocal);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  } catch {
    return dateTimeLocal;
  }
};

export const EditReminderDialog = ({
  reminder,
  open,
  onOpenChange,
}: EditReminderDialogProps) => {
  const [formData, setFormData] = useState({
    id: reminder.id,
    event: reminder.event,
    start_time: formatDateTimeForInput(reminder.start_time),
    end_time: reminder.end_time
      ? formatDateTimeForInput(reminder.end_time)
      : "",
    location: reminder.location,
    reminder_minutes: reminder.reminder_minutes,
    is_notified: reminder.is_notified,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Lưu lỗi validate theo từng field để hiển thị dưới input
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { updateReminderById } = useReminderActions(() => refetch?.());
  const { refetch } = useReminders();

  // Validate các trường form trước khi gửi request lên API
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.event || formData.event.trim().length < 5) {
      newErrors.event = "Sự kiện phải có ít nhất 5 ký tự";
    } else if (formData.event.length > 500) {
      newErrors.event = "Sự kiện không được vượt quá 500 ký tự";
    }

    if (!formData.location || formData.location.trim().length === 0) {
      newErrors.location = "Vị trí không được để trống";
    }

    if (formData.start_time) {
      const startDateTime = new Date(formData.start_time);
      const now = new Date();
      if (startDateTime < now) {
        newErrors.start_time = "Thời gian bắt đầu không được là quá khứ";
      }
    }

    if (formData.end_time && formData.start_time) {
      const startDateTime = new Date(formData.start_time);
      const endDateTime = new Date(formData.end_time);
      if (endDateTime <= startDateTime) {
        newErrors.end_time = "Thời gian kết thúc phải sau thời gian bắt đầu";
      }
    }

    if (formData.reminder_minutes <= 0) {
      newErrors.reminder_minutes = "Nhắc nhở phải lớn hơn 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Chỉ lấy những trường thay đổi so với dữ liệu ban đầu để gửi lên API (partial update)
  const getDirtyValues = () => {
    const dirtyValues: any = {};

    const originalFormData = {
      event: reminder.event,
      start_time: formatDateTimeForInput(reminder.start_time),
      end_time: reminder.end_time
        ? formatDateTimeForInput(reminder.end_time)
        : "",
      location: reminder.location,
      reminder_minutes: reminder.reminder_minutes,
    };

    const fieldsToCheck = [
      "event",
      "start_time",
      "end_time",
      "location",
      "reminder_minutes",
    ] as const;

    for (const field of fieldsToCheck) {
      if (formData[field] !== originalFormData[field]) {
        if (field === "end_time" && formData[field] === "") {
          continue;
        }
        dirtyValues[field] = formData[field];
      }
    }

    return dirtyValues;
  };

  // Khi mở dialog hoặc đổi reminder, reset formData và errors
  useEffect(() => {
    if (open) {
      setFormData({
        id: reminder.id,
        event: reminder.event,
        start_time: formatDateTimeForInput(reminder.start_time),
        end_time: reminder.end_time
          ? formatDateTimeForInput(reminder.end_time)
          : "",
        location: reminder.location,
        reminder_minutes: reminder.reminder_minutes,
        is_notified: reminder.is_notified,
      });
      setErrors({});
    }
  }, [reminder.id, open]);

  // Gửi dữ liệu cập nhật lên server sau khi đã validate
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      const errorMessages = Object.values(errors).join(", ");
      toast.error(errorMessages);
      return;
    }

    setIsSubmitting(true);

    try {
      const dirtyValues = getDirtyValues();

      if (Object.keys(dirtyValues).length === 0) {
        onOpenChange(false);
        setIsSubmitting(false);
        return;
      }

      if (dirtyValues.start_time) {
        dirtyValues.start_time = formatForApi(dirtyValues.start_time);
      }
      if (dirtyValues.end_time) {
        dirtyValues.end_time = formatForApi(dirtyValues.end_time);
      }

      const success = await updateReminderById(reminder.id, dirtyValues);
      if (success) {
        onOpenChange(false);
        toast.success("Cập nhật sự kiện thành công!");
      }
    } catch (error) {
      console.error("Error updating reminder:", error);
      toast.error("Lỗi khi cập nhật sự kiện");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-white border border-gray-900">
        <DialogHeader>
          <DialogTitle>Sửa sự kiện</DialogTitle>
          <DialogDescription>
            Cập nhật thông tin sự kiện của bạn
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="event">Sự kiện</Label>
              <Input
                id="event"
                value={formData.event}
                onChange={(e) =>
                  setFormData({ ...formData, event: e.target.value })
                }
                className={`border-gray-300 focus-visible:border-gray-900 focus-visible:ring-gray-200 ${
                  errors.event ? "border-red-500" : ""
                }`}
                required
              />
              {errors.event && (
                <span className="text-sm text-red-500">{errors.event}</span>
              )}
              <span className="text-xs text-gray-500">
                {formData.event.length}/500 ký tự
              </span>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="start_time">Thời gian bắt đầu</Label>
              <Input
                id="start_time"
                type="datetime-local"
                value={formData.start_time}
                onChange={(e) =>
                  setFormData({ ...formData, start_time: e.target.value })
                }
                className={`border-gray-300 focus-visible:border-gray-900 focus-visible:ring-gray-200 ${
                  errors.start_time ? "border-red-500" : ""
                }`}
                required
              />
              {errors.start_time && (
                <span className="text-sm text-red-500">
                  {errors.start_time}
                </span>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="end_time">Thời gian kết thúc (tùy chọn)</Label>
              <Input
                id="end_time"
                type="datetime-local"
                value={formData.end_time || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    end_time: e.target.value ? e.target.value : "",
                  })
                }
                className={`border-gray-300 focus-visible:border-gray-900 focus-visible:ring-gray-200 ${
                  errors.end_time ? "border-red-500" : ""
                }`}
              />
              {errors.end_time && (
                <span className="text-sm text-red-500">{errors.end_time}</span>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="location">Địa điểm</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                className={`border-gray-300 focus-visible:border-gray-900 focus-visible:ring-gray-200 ${
                  errors.location ? "border-red-500" : ""
                }`}
                required
              />
              {errors.location && (
                <span className="text-sm text-red-500">{errors.location}</span>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="reminder_minutes">Nhắc nhở trước (phút)</Label>
              <Input
                id="reminder_minutes"
                type="number"
                min="0"
                value={formData.reminder_minutes}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    reminder_minutes: Number.parseInt(e.target.value) || 0,
                  })
                }
                className={`border-gray-300 focus-visible:border-gray-900 focus-visible:ring-gray-200 ${
                  errors.reminder_minutes ? "border-red-500" : ""
                }`}
                required
              />
              {errors.reminder_minutes && (
                <span className="text-sm text-red-500">
                  {errors.reminder_minutes}
                </span>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="bg-white border border-gray-900 hover:border-black transition-all cursor-pointer"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-white border border-gray-900 hover:border-black transition-all text-gray-900 cursor-pointer"
            >
              {isSubmitting ? "Đang lưu..." : "Lưu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
