// Form nhập câu tiếng Việt tự nhiên để tạo sự kiện mới nhờ LLM ở backend
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useReminderActions } from "@/hooks/useReminderActions";
import { useReminders } from "@/hooks/useReminders";
import { Card, CardContent } from "@/components/ui/card";
import { ResponseViewer } from "./ResponseViewer";
import type { Reminder } from "@/types/reminder";

export const ReminderForm = () => {
  // Câu mô tả sự kiện người dùng nhập
  const [textInput, setTextInput] = useState("");
  // Trạng thái đang gửi request để disable nút và input
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Lưu reminder vừa được tạo để hiển thị kết quả phân tích ở dưới
  const [createdReminder, setCreatedReminder] = useState<Reminder | null>(null);
  const { createReminder } = useReminderActions();
  const { refetch } = useReminders();

  // Gửi câu mô tả lên backend để LLM trích xuất thông tin và tạo sự kiện
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;

    setIsSubmitting(true);
    const result = await createReminder(textInput.trim());
    if (result && result.data) {
      setTextInput("");
      setCreatedReminder(result.data);
      refetch();
    }
    setIsSubmitting(false);
  };

  return (
    <Card className="border border-gray-200 bg-white">
      <CardContent className="p-6">
        <h3 className="text-lg font-medium mb-4 text-gray-900">
          Thêm sự kiện mới
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input
              type="text"
              placeholder="Nhập mô tả sự kiện tự nhiên (ví dụ: Họp nhóm lúc 14:00 ngày mai tại phòng 301)"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              className="h-12 text-base pr-4 pl-4 border border-gray-300 focus:border-gray-900 focus:ring-2 focus:ring-gray-200 transition-all"
              disabled={isSubmitting}
            />
          </div>
          <Button
            type="submit"
            variant="outline"
            disabled={isSubmitting || !textInput.trim()}
            className="w-full sm:w-auto h-12 px-8 bg-white border border-gray-900 hover:bg-white hover:border-black text-gray-900 hover:text-gray-900 font-medium transition-all duration-300 disabled:opacity-50 cursor-pointer"
            size="lg"
          >
            {isSubmitting ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-gray-900 border-t-transparent" />
                Đang xử lý...
              </>
            ) : (
              <>
                <span className="mr-2">+</span>
                Thêm sự kiện
              </>
            )}
          </Button>
        </form>
        <p className="text-xs text-muted-foreground mt-3">
          Bạn có thể nhập mô tả tự nhiên, hệ thống sẽ tự động trích xuất thông
          tin
        </p>
        {createdReminder && (
          <div className="mt-6">
            <ResponseViewer reminder={createdReminder} />
            <div className="mt-2 text-right">
              <button
                onClick={() => setCreatedReminder(null)}
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
