// Hiển thị object response (reminder) mà backend trả về sau khi LLM trích xuất để debug/học cách hệ thống hiểu câu
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Reminder } from "@/types/reminder";
import { useState } from "react";

interface ResponseViewerProps {
  reminder: Reminder | null;
}

export const ResponseViewer = ({ reminder }: ResponseViewerProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!reminder) return null;

  // Chuẩn hóa object theo đúng cấu trúc mà backend trả về để hiển thị
  const responseObject = {
    event: reminder.event,
    start_time: reminder.start_time,
    end_time: reminder.end_time,
    location: reminder.location,
    reminder_minutes: reminder.reminder_minutes,
  };

  return (
    <Card className="border border-gray-900 bg-white">
      <CardHeader className="bg-gray-50 border-b border-gray-200">
        <CardTitle className="text-lg font-medium text-gray-900">
          Response Object
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm text-gray-900 hover:underline mb-2 font-medium cursor-pointer"
        >
          {isExpanded ? "Thu gọn" : "Xem chi tiết"}
        </button>
        {isExpanded && (
          <div className="mt-4 space-y-2">
            <div className="bg-gray-50 p-4 rounded-lg border">
              <pre className="text-sm overflow-x-auto">
                {JSON.stringify(responseObject, null, 2)}
              </pre>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  event
                </p>
                <p className="text-sm">{responseObject.event}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  start_time
                </p>
                <p className="text-sm">{responseObject.start_time}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  end_time
                </p>
                <p className="text-sm">{responseObject.end_time || "null"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  location
                </p>
                <p className="text-sm">{responseObject.location || "null"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">
                  reminder_minutes
                </p>
                <p className="text-sm">{responseObject.reminder_minutes}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
