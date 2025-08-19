import { Card } from "@/components/ui/card";
import { Appointment } from "@shared/schema";
import { generateTimeSlots } from "@/lib/time-utils";
import { PieChart, CalendarPlus, CalendarCheck, Calendar, Clock } from "lucide-react";

interface StatsSidebarProps {
  appointments: Appointment[];
  selectedDate: string;
}

export function StatsSidebar({ appointments, selectedDate }: StatsSidebarProps) {
  const totalSlots = generateTimeSlots().length;
  const bookedSlots = appointments.length;
  const availableSlots = totalSlots - bookedSlots;
  
  const upcomingAppointments = appointments
    .slice(0, 3)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="space-y-6">
      <Card className="p-6 shadow-sm border border-gray-200">
        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <PieChart className="text-blue-600 mr-2 w-5 h-5" />
          Thống Kê Ngày
        </h4>
        <div className="space-y-4">
          <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
            <div>
              <div className="text-sm text-green-600">Còn trống</div>
              <div className="text-2xl font-bold text-green-800" data-testid="stats-available">{availableSlots}</div>
            </div>
            <CalendarPlus className="text-green-600 w-6 h-6" />
          </div>
          <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
            <div>
              <div className="text-sm text-red-600">Đã đặt</div>
              <div className="text-2xl font-bold text-red-800" data-testid="stats-booked">{bookedSlots}</div>
            </div>
            <CalendarCheck className="text-red-600 w-6 h-6" />
          </div>
          <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
            <div>
              <div className="text-sm text-blue-600">Tổng slot</div>
              <div className="text-2xl font-bold text-blue-800" data-testid="stats-total">{totalSlots}</div>
            </div>
            <Calendar className="text-blue-600 w-6 h-6" />
          </div>
        </div>
      </Card>

      <Card className="p-6 shadow-sm border border-gray-200">
        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Clock className="text-blue-600 mr-2 w-5 h-5" />
          Lịch Hẹn Gần Nhất
        </h4>
        <div className="space-y-3" data-testid="upcoming-appointments">
          {upcomingAppointments.length > 0 ? (
            upcomingAppointments.map((appointment) => (
              <div key={appointment.id} className="p-3 border border-gray-200 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium text-gray-900">{appointment.customerName}</div>
                    <div className="text-sm text-gray-600">
                      {appointment.startTime} - {appointment.endTime}
                    </div>
                  </div>
                  <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                    Sắp tới
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500 py-4">
              <Calendar className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">Chưa có lịch hẹn</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
