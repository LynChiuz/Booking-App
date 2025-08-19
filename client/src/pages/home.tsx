import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { DateSelector } from "@/components/date-selector";
import { ScheduleGrid } from "@/components/schedule-grid";
import { StatsSidebar } from "@/components/stats-sidebar";
import { BookingModal } from "@/components/booking-modal";
import { CustomBookingModal } from "@/components/custom-booking-modal";
import { CancelModal } from "@/components/cancel-modal";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { getTodayString } from "@/lib/date-utils";
import { getEndTime, canCancelAppointment } from "@/lib/time-utils";
import { Calendar, CheckCircle, CalendarPlus, List } from "lucide-react";
import { Link } from "wouter";
import type { Appointment } from "@shared/schema";

export default function Home() {
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [selectedTime, setSelectedTime] = useState("");
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showCustomBookingModal, setShowCustomBookingModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState<Appointment | null>(null);
  const { toast } = useToast();

  // Fetch appointments for selected date
  const { data: appointments = [], isLoading: isLoadingAppointments } = useQuery({
    queryKey: ['/api/appointments', selectedDate],
    queryFn: async () => {
      const response = await fetch(`/api/appointments?date=${selectedDate}`);
      if (!response.ok) {
        throw new Error('Lỗi khi tải danh sách lịch hẹn');
      }
      return response.json();
    },
  });

  // Create appointment mutation
  const createAppointmentMutation = useMutation({
    mutationFn: async (data: {
      date?: string;
      startTime?: string;
      endTime?: string;
      customerName: string;
      customerPhone: string;
      customerNote: string;
    }) => {
      const appointmentData = {
        date: data.date || selectedDate,
        startTime: data.startTime || selectedTime,
        endTime: data.endTime || getEndTime(selectedTime),
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerNote: data.customerNote,
      };

      const response = await apiRequest('POST', '/api/appointments', appointmentData);
      return response.json();
    },
    onSuccess: (newAppointment, variables) => {
      const appointmentDate = variables.date || selectedDate;
      queryClient.invalidateQueries({ queryKey: ['/api/appointments', appointmentDate] });
      queryClient.invalidateQueries({ queryKey: ['/api/appointments', selectedDate] });
      setShowBookingModal(false);
      setShowCustomBookingModal(false);
      setSelectedTime("");
      toast({
        title: "Thành công",
        description: "Đặt lịch hẹn thành công!",
        variant: "default",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Lỗi",
        description: error.message || "Có lỗi xảy ra khi đặt lịch hẹn",
        variant: "destructive",
      });
    },
  });

  // Cancel appointment mutation
  const cancelAppointmentMutation = useMutation({
    mutationFn: async (appointmentId: string) => {
      await apiRequest('DELETE', `/api/appointments/${appointmentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/appointments', selectedDate] });
      setShowCancelModal(false);
      setAppointmentToCancel(null);
      toast({
        title: "Thành công",
        description: "Hủy lịch hẹn thành công!",
        variant: "default",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Lỗi",
        description: error.message || "Có lỗi xảy ra khi hủy lịch hẹn",
        variant: "destructive",
      });
    },
  });

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
  };

  const handleBookSlot = (time: string) => {
    setSelectedTime(time);
    setShowBookingModal(true);
  };

  const handleCancelAppointment = (appointment: Appointment) => {
    if (!canCancelAppointment(appointment.date, appointment.startTime)) {
      toast({
        title: "Không thể hủy",
        description: "Không thể hủy lịch hẹn trong vòng 30 phút trước giờ bắt đầu",
        variant: "destructive",
      });
      return;
    }
    
    setAppointmentToCancel(appointment);
    setShowCancelModal(true);
  };

  const handleConfirmCancel = () => {
    if (appointmentToCancel) {
      cancelAppointmentMutation.mutate(appointmentToCancel.id);
    }
  };

  const handleBookingSubmit = (data: {
    customerName: string;
    customerPhone: string;
    customerNote: string;
  }) => {
    createAppointmentMutation.mutate(data);
  };

  const handleCustomBookingSubmit = (data: {
    date: string;
    startTime: string;
    endTime: string;
    customerName: string;
    customerPhone: string;
    customerNote: string;
  }) => {
    createAppointmentMutation.mutate({
      ...data,
      startTime: data.startTime,
      endTime: data.endTime,
    });
    
    // Update selectedDate if different to refresh the view
    if (data.date !== selectedDate) {
      setSelectedDate(data.date);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <CheckCircle className="text-white w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Hệ Thống Đặt Lịch</h1>
                <p className="text-sm text-gray-600">Quản lý lịch hẹn chuyên nghiệp</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/appointments">
                <Button variant="outline" data-testid="button-view-all">
                  <List className="w-4 h-4 mr-2" />
                  Xem tất cả
                </Button>
              </Link>
              <Button 
                onClick={() => setShowCustomBookingModal(true)}
                className="flex items-center space-x-2"
                data-testid="button-custom-booking"
              >
                <CalendarPlus className="w-4 h-4" />
                <span>Đặt Lịch Tự Do</span>
              </Button>
              <div className="flex items-center space-x-2 text-gray-600">
                <Calendar className="w-5 h-5" />
                <span className="text-sm font-medium">Quản trị viên</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DateSelector selectedDate={selectedDate} onDateChange={handleDateChange} />

        <div className="grid lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            {isLoadingAppointments ? (
              <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <ScheduleGrid
                selectedDate={selectedDate}
                appointments={appointments}
                onBookSlot={handleBookSlot}
                onCancelAppointment={handleCancelAppointment}
              />
            )}
          </div>

          <div className="lg:col-span-1">
            <StatsSidebar appointments={appointments} selectedDate={selectedDate} />
          </div>
        </div>
      </main>

      {/* Modals */}
      <BookingModal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        selectedTime={selectedTime}
        selectedDate={selectedDate}
        onSubmit={handleBookingSubmit}
        isLoading={createAppointmentMutation.isPending}
      />

      <CustomBookingModal
        isOpen={showCustomBookingModal}
        onClose={() => setShowCustomBookingModal(false)}
        selectedDate={selectedDate}
        onSubmit={handleCustomBookingSubmit}
        isLoading={createAppointmentMutation.isPending}
      />

      <CancelModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        appointment={appointmentToCancel}
        onConfirmCancel={handleConfirmCancel}
        isLoading={cancelAppointmentMutation.isPending}
      />
    </div>
  );
}
