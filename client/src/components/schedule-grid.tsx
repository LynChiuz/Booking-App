import { Card } from "@/components/ui/card";
import { TimeSlotCard } from "./time-slot-card";
import { Appointment } from "@shared/schema";
import { generateTimeSlots } from "@/lib/time-utils";
import { formatDate } from "@/lib/date-utils";

interface ScheduleGridProps {
  selectedDate: string;
  appointments: Appointment[];
  onBookSlot: (time: string) => void;
  onCancelAppointment: (appointment: Appointment) => void;
}

export function ScheduleGrid({ selectedDate, appointments, onBookSlot, onCancelAppointment }: ScheduleGridProps) {
  const timeSlots = generateTimeSlots();
  
  const getAppointmentForTime = (time: string) => {
    return appointments.find(apt => apt.startTime === time);
  };

  return (
    <Card className="p-6 shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-semibold text-gray-900">Lịch Trình Ngày</h3>
          <span className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full" data-testid="text-selected-date">
            {formatDate(selectedDate)}
          </span>
        </div>
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-gray-600">Còn trống</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-gray-600">Đã đặt</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
            <span className="text-gray-600">Đã qua</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3" data-testid="schedule-grid">
        {timeSlots.map((time) => (
          <TimeSlotCard
            key={time}
            time={time}
            date={selectedDate}
            appointment={getAppointmentForTime(time)}
            onBookSlot={onBookSlot}
            onCancelAppointment={onCancelAppointment}
          />
        ))}
      </div>
    </Card>
  );
}
