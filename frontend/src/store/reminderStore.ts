// Store Zustand quản lý state toàn cục cho reminders (danh sách, filters, loading, error,...)
import type {
  Reminder,
  RemindersResultData,
  SearchFilters,
} from "@/types/reminder";
import { create } from "zustand";

// Cấu trúc state và các action được expose ra ngoài
interface ReminderState {
  reminders: Reminder[];
  loading: boolean;
  error: string | null;
  filters: SearchFilters;
  total: number;
  currentPage: number;
  setReminders: (data: RemindersResultData) => void;
  addReminder: (reminder: Reminder) => void;
  updateReminder: (id: number, reminder: Partial<Reminder>) => void;
  deleteReminder: (id: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setFilters: (filters: Partial<SearchFilters>) => void;
  resetFilters: () => void;
}

// Giá trị mặc định cho bộ lọc tìm kiếm
const initialFilters: SearchFilters = {
  range: "all_time",
  page: 1,
  limit: 10,
};

// Hook Zustand cung cấp state + action cho toàn bộ ứng dụng
export const useReminderStore = create<ReminderState>((set) => ({
  reminders: [],
  loading: false,
  error: null,
  filters: initialFilters,
  total: 0,
  currentPage: 1,
  // Cập nhật lại toàn bộ danh sách reminders từ kết quả API
  setReminders: (data) =>
    set({
      reminders: data.reminders,
      total: data.total,
      currentPage: data.page,
    }),
  // Thêm 1 reminder mới vào đầu danh sách hiện tại (nếu cần sử dụng client-side)
  addReminder: (reminder) =>
    set((state) => ({
      reminders: [reminder, ...state.reminders],
    })),
  // Cập nhật 1 reminder trong danh sách theo id
  updateReminder: (id, updatedReminder) =>
    set((state) => ({
      reminders: state.reminders.map((r) =>
        r.id === id ? { ...r, ...updatedReminder } : r
      ),
    })),
  // Xóa reminder khỏi danh sách theo id
  deleteReminder: (id) =>
    set((state) => ({
      reminders: state.reminders.filter((r) => r.id !== id),
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  // Cập nhật filters, merge với filters cũ (giữ nguyên các trường không truyền vào)
  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    })),
  resetFilters: () => set({ filters: initialFilters }),
}));
