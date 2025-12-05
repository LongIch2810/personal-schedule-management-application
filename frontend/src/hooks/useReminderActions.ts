// Custom hook gom các hành động CRUD + tìm kiếm reminder, dùng chung cho nhiều component
import { useReminderStore } from "@/store/reminderStore";
import { reminderApi } from "@/services/api";
import { toast } from "sonner";
import type { Reminder } from "@/types/reminder";

export const useReminderActions = (refetch?: () => void) => {
  const { setFilters } = useReminderStore();

  // Gọi API tạo reminder mới từ textInput, đồng thời hiển thị toast và refetch nếu cần
  const createReminder = async (textInput: string) => {
    try {
      const response = await reminderApi.createReminder(textInput);
      if (response.success && response.data) {
        toast.success("Thêm sự kiện thành công!");
        if (refetch) {
          refetch();
        }
        return response;
      } else {
        const errorMsg =
          response.error?.details.join(", ") || "Lỗi khi tạo sự kiện";
        toast.error(errorMsg);
        return null;
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.error?.details?.join(", ") ||
        err.message ||
        "Lỗi kết nối";
      toast.error(errorMessage);
      return null;
    }
  };

  // Cập nhật reminder theo id, chỉ gửi lên các trường cần sửa (Partial<Reminder>)
  const updateReminderById = async (id: number, data: Partial<Reminder>) => {
    try {
      const response = await reminderApi.updateReminder(id, data);
      if (response.success) {
        toast.success("Cập nhật sự kiện thành công!");
        // Refresh lại danh sách reminders từ server
        if (refetch) {
          refetch();
        }
        return true;
      } else {
        const errorMsg =
          response.error?.details.join(", ") || "Lỗi khi cập nhật";
        toast.error(errorMsg);
        return false;
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.error?.details?.join(", ") ||
        err.message ||
        "Lỗi kết nối";
      toast.error(errorMessage);
      return false;
    }
  };

  // Xóa reminder theo id
  const deleteReminderById = async (id: number) => {
    try {
      const response = await reminderApi.deleteReminder(id);
      if (response.success) {
        toast.success("Xóa sự kiện thành công!");
        if (refetch) {
          refetch();
        }
        return true;
      } else {
        const errorMsg = response.error?.details.join(", ") || "Lỗi khi xóa";
        toast.error(errorMsg);
        return false;
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.error?.details?.join(", ") ||
        err.message ||
        "Lỗi kết nối";
      toast.error(errorMessage);
      return false;
    }
  };

  // Cập nhật filters trong store để trigger tìm kiếm theo từ khóa
  const searchReminders = (searchTerm: string) => {
    setFilters({ s: searchTerm || undefined, page: 1 });
  };

  return {
    createReminder,
    updateReminderById,
    deleteReminderById,
    searchReminders,
  };
};
