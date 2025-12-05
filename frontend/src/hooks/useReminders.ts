// Custom hook quản lý việc gọi API lấy danh sách reminders và cập nhật store
import { useEffect, useCallback } from "react";
import { useReminderStore } from "../store/reminderStore";
import { reminderApi } from "../services/api";
import { toast } from "sonner";

export const useReminders = () => {
  const {
    reminders,
    loading,
    error,
    filters,
    total,
    currentPage,
    setReminders,
    setLoading,
    setError,
  } = useReminderStore();

  // Hàm gọi API lấy danh sách reminders theo bộ lọc hiện tại
  const fetchReminders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await reminderApi.getReminders(filters);
      if (response.success && response.data) {
        setReminders(response.data);
      } else {
        setError(response.error?.details.join(", ") || "Lỗi khi tải dữ liệu");
        toast.error("Lỗi khi tải danh sách sự kiện");
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.error?.details?.join(", ") ||
        err.message ||
        "Lỗi kết nối";
      setError(errorMessage);
      toast.error("Lỗi kết nối đến server");
    } finally {
      setLoading(false);
    }
  }, [filters, setReminders, setLoading, setError]);

  // Tự động gọi lại API khi các bộ lọc thay đổi (page, limit, range, s)
  useEffect(() => {
    fetchReminders();
  }, [filters.page, filters.limit, filters.range, filters.s]);

  return {
    reminders,
    loading,
    error,
    filters,
    total,
    currentPage,
    refetch: fetchReminders,
  };
};
