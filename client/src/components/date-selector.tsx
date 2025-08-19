import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, Home } from "lucide-react";
import { getTodayString } from "@/lib/date-utils";

interface DateSelectorProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
}

export function DateSelector({ selectedDate, onDateChange }: DateSelectorProps) {
  const goToToday = () => {
    onDateChange(getTodayString());
  };

  return (
    <Card className="p-6 mb-8 shadow-sm border border-gray-200">
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div className="flex items-center space-x-4">
          <div className="bg-blue-50 p-3 rounded-lg">
            <Calendar className="text-blue-600 w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Chọn Ngày Xem Lịch</h2>
            <p className="text-gray-600">Thời gian hoạt động: 07:00 - 19:00</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="bg-gray-50 pr-10"
              data-testid="input-date-selector"
            />
            <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          </div>
          <Button onClick={goToToday} className="flex items-center space-x-2" data-testid="button-go-today">
            <Home className="w-4 h-4" />
            <span>Hôm nay</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
