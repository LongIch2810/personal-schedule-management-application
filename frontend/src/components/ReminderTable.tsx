// Bảng hiển thị danh sách reminders + các thao tác xem/sửa/xóa
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useReminderActions } from "@/hooks/useReminderActions";
import { useReminders } from "@/hooks/useReminders";
import type { Reminder } from "@/types/reminder";

// Props nhận danh sách reminders + trạng thái loading và callback thao tác
interface ReminderTableProps {
  reminders: Reminder[];
  loading: boolean;
  onEditReminder: (reminder: Reminder) => void;
  onViewReminder: (reminder: Reminder) => void;
}

export const ReminderTable = ({
  reminders,
  loading,
  onEditReminder,
  onViewReminder,
}: ReminderTableProps) => {
  const { refetch } = useReminders();
  const { deleteReminderById } = useReminderActions(refetch);

  // Format chuỗi thời gian ISO thành ngày/giờ thân thiện cho người dùng
  const formatDateTime = (dateTime: string) => {
    try {
      const date = new Date(dateTime);
      return {
        date: date.toLocaleDateString("vi-VN", {
          weekday: "short",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }),
        time: date.toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        full: date.toLocaleString("vi-VN", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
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

  // Xác định trạng thái đã gửi thông báo hay chưa để hiển thị badge phù hợp
  const getNotificationStatus = (isNotified: boolean) => {
    if (isNotified) {
      return {
        text: "Đã thông báo",
        color: "bg-green-100 text-green-900",
        icon: "✓",
      };
    }
    return {
      text: "Chưa thông báo",
      color: "bg-yellow-100 text-yellow-900",
      icon: "⏱️",
    };
  };

  // Xử lý xóa reminder sau khi người dùng xác nhận
  const handleDelete = async (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa sự kiện này?")) {
      await deleteReminderById(id);
    }
  };

  if (loading) {
    return (
      <Card className="border border-gray-200 bg-white">
        <CardContent className="p-8">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (reminders.length === 0) {
    return (
      <Card className="border border-gray-200 border-dashed bg-white">
        <CardContent className="p-12 text-center">
          <h3 className="text-xl font-medium mb-2 text-gray-900">
            Chưa có sự kiện nào
          </h3>
          <p className="text-gray-600">
            Hãy thêm sự kiện đầu tiên của bạn ở trên
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-gray-200 overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="font-medium text-base text-center text-gray-900">
                Sự kiện
              </TableHead>
              <TableHead className="font-medium text-base text-center text-gray-900">
                Thời gian bắt đầu
              </TableHead>
              <TableHead className="font-medium text-base text-center text-gray-900">
                Thời gian kết thúc
              </TableHead>
              <TableHead className="font-medium text-base text-center text-gray-900">
                Địa điểm
              </TableHead>
              <TableHead className="font-medium text-base text-center text-gray-900">
                Nhắc nhở
              </TableHead>
              <TableHead className="font-medium text-base text-center text-gray-900">
                Trạng thái
              </TableHead>
              <TableHead className="font-medium text-base text-center text-gray-900">
                Thao tác
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reminders.map((reminder, index) => {
              const startTime = formatDateTime(reminder.start_time);
              const endTime = reminder.end_time
                ? formatDateTime(reminder.end_time)
                : null;
              const notificationStatus = getNotificationStatus(
                reminder.is_notified
              );

              return (
                <TableRow
                  key={reminder.id}
                  className={`hover:bg-gray-50 transition-colors ${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                  }`}
                >
                  <TableCell className="font-medium text-base py-4 text-center">
                    <div>
                      <div className="font-normal text-foreground">
                        {reminder.event}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        ID: #{reminder.id}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-center">
                    <div className="space-y-1">
                      <div className="font-medium text-sm">
                        {startTime.date}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {startTime.time}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-4 text-center">
                    {endTime ? (
                      <div className="space-y-1">
                        <div className="font-medium text-sm">
                          {endTime.date}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {endTime.time}
                        </div>
                      </div>
                    ) : (
                      <span className="text-muted-foreground italic">—</span>
                    )}
                  </TableCell>
                  <TableCell className="py-4 text-center">
                    {reminder.location ? (
                      <span className="text-sm">{reminder.location}</span>
                    ) : (
                      <span className="text-muted-foreground italic">—</span>
                    )}
                  </TableCell>
                  <TableCell className="py-4 text-center">
                    <Badge variant="outline" className="font-medium">
                      {reminder.reminder_minutes} phút
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4 text-center">
                    <Badge className={notificationStatus.color}>
                      <span className="mr-1">{notificationStatus.icon}</span>
                      {notificationStatus.text}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center py-4">
                    <div className="flex justify-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={reminder.is_notified}
                        onClick={() => onEditReminder(reminder)}
                        className="bg-white border border-gray-900 hover:border-black transition-all cursor-pointer"
                      >
                        <span className="mr-1">✏️</span>
                        Sửa
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(reminder.id)}
                        className="bg-white border border-gray-900 hover:border-black transition-all text-gray-900 cursor-pointer"
                      >
                        <span className="mr-1">🗑️</span>
                        Xóa
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onViewReminder(reminder)}
                        className="bg-white border border-gray-900 hover:border-black transition-all cursor-pointer"
                      >
                        <span className="mr-1">👁️</span>
                        Xem
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};
