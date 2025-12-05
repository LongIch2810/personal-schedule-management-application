// Thanh tìm kiếm + lọc khoảng thời gian cho danh sách reminders
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useReminderActions } from "@/hooks/useReminderActions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useReminderStore } from "@/store/reminderStore";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const SearchBar = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const { searchReminders } = useReminderActions();
  const { filters, setFilters } = useReminderStore();

  // Thực hiện tìm kiếm theo nội dung searchTerm hiện tại
  const handleSearch = () => {
    searchReminders(searchTerm);
  };

  // Thay đổi khoảng thời gian lọc (today, this_week,...) và reset về trang 1
  const handleRangeChange = (range: string) => {
    setFilters({ range: range as any, page: 1 });
  };

  // Xóa từ khóa tìm kiếm và trả về danh sách đầy đủ
  const clearSearch = () => {
    setSearchTerm("");
    searchReminders("");
  };

  const rangeLabels: Record<string, string> = {
    today: "Hôm nay",
    this_week: "Tuần này",
    this_month: "Tháng này",
    all_time: "Tất cả",
  };

  return (
    <Card className="border border-gray-200 bg-white">
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Input
              type="text"
              placeholder="Tìm kiếm sự kiện..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch();
                }
              }}
              className="pr-10 h-11 border border-gray-300 focus:border-gray-900 focus:ring-2 focus:ring-gray-200"
            />
            {searchTerm && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-900 transition-colors cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
          <Button
            onClick={handleSearch}
            variant="outline"
            className="h-11 bg-white border border-gray-900 hover:border-black transition-all cursor-pointer"
          >
            <span className="mr-2">🔍</span>
            Tìm kiếm
          </Button>
          <Select value={filters.range} onValueChange={handleRangeChange}>
            <SelectTrigger className="w-full sm:w-[200px] h-11 border border-gray-300">
              <SelectValue placeholder="Chọn khoảng thời gian" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Hôm nay</SelectItem>
              <SelectItem value="this_week">Tuần này</SelectItem>
              <SelectItem value="this_month">Tháng này</SelectItem>
              <SelectItem value="all_time">Tất cả</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {(searchTerm || filters.range !== "all_time") && (
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span className="text-sm text-muted-foreground">Bộ lọc:</span>
            {searchTerm && (
              <Badge variant="secondary" className="gap-1">
                Tìm: "{searchTerm}"
                <button
                  onClick={clearSearch}
                  className="ml-1 hover:bg-destructive/20 rounded-full p-0.5 cursor-pointer"
                >
                  ✕
                </button>
              </Badge>
            )}
            {filters.range !== "all_time" && (
              <Badge variant="secondary" className="gap-1">
                {rangeLabels[filters.range]}
                <button
                  onClick={() => handleRangeChange("all_time")}
                  className="ml-1 hover:bg-destructive/20 rounded-full p-0.5 cursor-pointer"
                >
                  ✕
                </button>
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
