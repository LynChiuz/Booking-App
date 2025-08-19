import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Appointment } from "@shared/schema";
import { getEndTime, isTimeSlotPast, canCancelAppointment } from "@/lib/time-utils";
import { Plus, X, Clock, Eye } from "lucide-react";
import { Link } from "wouter";

interface TimeSlotCardProps {
  time: string;
  date: string;
  appointment?: Appointment;
  onBookSlot: (time: string) => void;
  onCancelAppointment: (appointment: Appointment) => void;
}

export function TimeSlotCard({ time, date, appointment, onBookSlot, onCancelAppointment }: TimeSlotCardProps) {
  const isPast = isTimeSlotPast(date, time);
  const canCancel = appointment ? canCancelAppointment(date, appointment.startTime) : false;
  
  if (isPast) {
    return (
      <Card className="border-2 border-gray-200 bg-gray-100 p-4 opacity-60 cursor-not-allowed" data-testid={`slot-past-${time}`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold text-gray-600">{time}</div>
            <div className="text-sm text-gray-500">30 phút</div>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className="text-gray-500 w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 text-xs text-gray-500">Đã qua</div>
      </Card>
    );
  }

  if (appointment) {
    return (
      <Card className="border-2 border-red-200 bg-red-50 p-4" data-testid={`slot-booked-${time}`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-semibold text-red-800">{time}</div>
            <div className="text-sm text-red-600">30 phút</div>
          </div>
          <div className="flex items-center space-x-1">
            <Link href={`/appointment/${appointment.id}`}>
              <Button
                variant="ghost"
                size="sm"
                className="text-blue-600 hover:text-blue-800 p-1"
                data-testid={`button-view-${time}`}
              >
                <Eye className="w-4 h-4" />
              </Button>
            </Link>
            {canCancel && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onCancelAppointment(appointment)}
                className="text-red-600 hover:text-red-800 p-1"
                data-testid={`button-cancel-${time}`}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
        <div className="mt-2">
          <div className="text-xs font-medium text-red-700">{appointment.customerName}</div>
          <div className="text-xs text-red-600">Đã đặt</div>
        </div>
      </Card>
    );
  }

  return (
    <Card 
      className="border-2 border-green-200 bg-green-50 p-4 cursor-pointer hover:bg-green-100 hover:border-green-300 transition-all duration-200"
      onClick={() => onBookSlot(time)}
      data-testid={`slot-available-${time}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold text-green-800">{time}</div>
          <div className="text-sm text-green-600">30 phút</div>
        </div>
        <div className="flex items-center space-x-2">
          <Plus className="text-green-600 w-4 h-4" />
        </div>
      </div>
      <div className="mt-2 text-xs text-green-600">Còn trống</div>
    </Card>
  );
}
