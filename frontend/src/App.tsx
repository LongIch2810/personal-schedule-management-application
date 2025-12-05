// Component gốc của ứng dụng frontend: quản lý bố cục, socket và hiển thị các dialog chính
import { ReminderForm } from "./components/ReminderForm";
import { ReminderTable } from "./components/ReminderTable";
import { SearchBar } from "./components/SearchBar";
import { useReminders } from "./hooks/useReminders";
import { Toaster } from "./components/ui/sonner";
import { EditReminderDialog } from "./components/EditReminderDialog";
import { ViewReminderDialog } from "./components/ViewReminderDialog";
import { useEffect, useState } from "react";
import type { Reminder } from "./types/reminder";
import { ReminderNotification } from "./components/ReminderNotification";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./components/ui/card";
import { socket } from "./socket/socket";

function App() {
  // Lấy danh sách reminders + trạng thái loading và hàm refetch từ custom hook
  const { reminders, loading, refetch } = useReminders();
  // Sự kiện đang được chỉnh sửa trong dialog EditReminderDialog
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  // Sự kiện đang được xem chi tiết trong dialog ViewReminderDialog
  const [selectedReminder, setSelectedReminder] = useState<Reminder | null>(
    null
  );
  // Trạng thái mở/đóng modal nhắc nhở
  const [isOpenNotificationDialog, setIsOpenNotificationDialog] =
    useState(false);
  // Hàng đợi các reminder đến hạn (nhận từ socket)
  const [queue, setQueue] = useState<Reminder[]>([]);
  // Reminder hiện tại đang hiển thị trong modal
  const [currentReminder, setCurrentReminder] = useState<Reminder | null>(null);

  useEffect(() => {
    socket.on("connect", () => {
      console.log("Connected to socket server");
    });

    // Handler nhận danh sách reminders đến hạn từ server (qua socket)
    const handler = (dueReminders: Reminder[]) => {
      console.log("Received due reminders:", dueReminders);
      // Nối vào hàng đợi để lần lượt hiển thị cho người dùng
      setQueue((prevQueue) => [...prevQueue, ...dueReminders]);
    };

    socket.on("notification:due_reminders", handler);

    return () => {
      socket.off("notification:due_reminders", handler);
      socket.off("connect");
    };
  }, []);

  useEffect(() => {
    // Nếu đang có reminder hiển thị hoặc không có gì trong queue hoặc dialog đang mở -> không làm gì
    if (currentReminder || queue.length === 0 || isOpenNotificationDialog) {
      return;
    }

    // Lấy reminder tiếp theo trong hàng đợi để hiển thị
    const [nextReminder, ...rest] = queue;
    setCurrentReminder(nextReminder);
    setQueue(rest);
    setIsOpenNotificationDialog(true);
  }, [queue, isOpenNotificationDialog, currentReminder]);

  const handleClose = () => {
    setIsOpenNotificationDialog(false);
    setCurrentReminder(null);
    refetch();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b bg-white backdrop-blur-sm sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div>
            <h1 className="text-2xl font-medium text-gray-900">
              Trợ lí quản lý lịch trình
            </h1>
            <p className="text-sm text-gray-600">
              Quản lý sự kiện và nhắc nhở của bạn một cách thông minh
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="space-y-6">
          {/* Main Content Card */}
          <Card className="border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 bg-white">
            <CardHeader className="bg-gray-50 border-b border-gray-200">
              <CardTitle className="text-2xl font-medium text-gray-900">
                Danh sách sự kiện
              </CardTitle>
              <CardDescription className="text-base">
                Thêm, chỉnh sửa và quản lý các sự kiện của bạn một cách dễ dàng
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <ReminderForm />
              <SearchBar />
              <ReminderTable
                reminders={reminders}
                loading={loading}
                onEditReminder={setEditingReminder}
                onViewReminder={setSelectedReminder}
              />
            </CardContent>
          </Card>
        </div>
      </main>

      <Toaster position="top-right" richColors />

      {editingReminder && (
        <EditReminderDialog
          reminder={editingReminder}
          open={!!editingReminder}
          onOpenChange={(open: boolean) => !open && setEditingReminder(null)}
        />
      )}
      {selectedReminder && (
        <ViewReminderDialog
          reminder={selectedReminder}
          open={!!selectedReminder}
          onOpenChange={(open: boolean) => !open && setSelectedReminder(null)}
        />
      )}
      {currentReminder && isOpenNotificationDialog && (
        <ReminderNotification
          reminder={currentReminder}
          open={isOpenNotificationDialog}
          onClose={handleClose}
        />
      )}
    </div>
  );
}

export default App;
