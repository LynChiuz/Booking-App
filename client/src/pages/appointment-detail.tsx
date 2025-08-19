import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link, useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatDate } from "@/lib/date-utils";
import { getEndTime, canCancelAppointment } from "@/lib/time-utils";
import { 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  FileText, 
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertTriangle
} from "lucide-react";
import type { Appointment } from "@shared/schema";

export default function AppointmentDetail() {
  const [match, params] = useRoute("/appointment/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const appointmentId = params?.id;

  const { data: appointment, isLoading, error } = useQuery({
    queryKey: ['/api/appointments', appointmentId],
    queryFn: async () => {
      if (!appointmentId) throw new Error('No appointment ID provided');
      
      // First get all appointments to find the specific one
      const allAppointmentsResponse = await fetch('/api/appointments?date=' + new Date().toISOString().split('T')[0]);
      if (!allAppointmentsResponse.ok) {
        throw new Error('Failed to fetch appointments');
      }
      
      const appointments: Appointment[] = await allAppointmentsResponse.json();
      const foundAppt = appointments.find(apt => apt.id === appointmentId);
      
      if (!foundAppt) {
        // Try to search in other dates (simple approach - check recent dates)
        const today = new Date();
        for (let i = -7; i <= 30; i++) {
          const checkDate = new Date(today);
          checkDate.setDate(today.getDate() + i);
          const dateStr = checkDate.toISOString().split('T')[0];
          
          const response = await fetch(`/api/appointments?date=${dateStr}`);
          if (response.ok) {
            const dayAppointments: Appointment[] = await response.json();
            const found = dayAppointments.find(apt => apt.id === appointmentId);
            if (found) return found;
          }
        }
        throw new Error('Appointment not found');
      }
      
      return foundAppt;
    },
    enabled: !!appointmentId,
  });

  const cancelMutation = useMutation({
    mutationFn: async (appointmentId: string) => {
      return await apiRequest('DELETE', `/api/appointments/${appointmentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/appointments'] });
      toast({
        title: "Thành công",
        description: "Hủy lịch hẹn thành công và đã lưu vào lịch sử",
      });
      setLocation('/');
    },
    onError: (error: any) => {
      toast({
        title: "Lỗi",
        description: error.message || "Không thể hủy lịch hẹn",
        variant: "destructive",
      });
    },
  });

  const handleCancelAppointment = () => {
    if (!appointment) return;
    
    if (!canCancelAppointment(appointment.date, appointment.startTime)) {
      toast({
        title: "Không thể hủy",
        description: "Không thể hủy lịch hẹn trong vòng 30 phút trước giờ bắt đầu",
        variant: "destructive",
      });
      return;
    }

    if (window.confirm('Bạn có chắc chắn muốn hủy lịch hẹn này không?\n\nThông tin lịch hẹn sẽ được lưu vào lịch sử.')) {
      cancelMutation.mutate(appointmentId!);
    }
  };

  if (!match || !appointmentId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 max-w-md w-full text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Không tìm thấy lịch hẹn</h2>
          <p className="text-gray-600 mb-4">ID lịch hẹn không hợp lệ</p>
          <Link href="/">
            <Button className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Quay về trang chủ
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !appointment) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="p-8 text-center">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Lỗi tải lịch hẹn</h2>
            <p className="text-gray-600 mb-4">{error?.message || 'Không thể tải thông tin lịch hẹn'}</p>
            <Link href="/">
              <Button>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Quay về trang chủ
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  const canCancel = canCancelAppointment(appointment.date, appointment.startTime);
  const isPast = new Date(`${appointment.date}T${appointment.startTime}`) < new Date();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Quay lại
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Chi Tiết Lịch Hẹn</h1>
                <p className="text-sm text-gray-600">Thông tin chi tiết cuộc hẹn</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {isPast ? (
                <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Đã hoàn thành
                </Badge>
              ) : canCancel ? (
                <Badge variant="destructive" className="bg-green-100 text-green-800">
                  <Clock className="w-3 h-3 mr-1" />
                  Sắp tới
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Không thể hủy
                </Badge>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Time & Date Card */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-blue-600" />
                Thời Gian Cuộc Hẹn
              </h2>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-sm text-blue-600 mb-1">Ngày hẹn</div>
                  <div className="text-xl font-semibold text-blue-800">
                    {formatDate(appointment.date)}
                  </div>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-sm text-green-600 mb-1">Thời gian</div>
                  <div className="text-xl font-semibold text-green-800">
                    {appointment.startTime} - {getEndTime(appointment.startTime)}
                  </div>
                  <div className="text-sm text-green-600 mt-1">30 phút</div>
                </div>
              </div>
            </Card>

            {/* Customer Info Card */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <User className="w-5 h-5 mr-2 text-blue-600" />
                Thông Tin Khách Hàng
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <div className="text-sm text-gray-600">Tên khách hàng</div>
                    <div className="font-medium" data-testid="customer-name">
                      {appointment.customerName}
                    </div>
                  </div>
                </div>
                
                {appointment.customerPhone && (
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <div>
                      <div className="text-sm text-gray-600">Số điện thoại</div>
                      <div className="font-medium" data-testid="customer-phone">
                        {appointment.customerPhone}
                      </div>
                    </div>
                  </div>
                )}
                
                {appointment.customerNote && (
                  <div className="flex items-start space-x-3">
                    <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <div className="text-sm text-gray-600">Ghi chú</div>
                      <div className="font-medium bg-gray-50 p-3 rounded-lg mt-1" data-testid="customer-note">
                        {appointment.customerNote}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Card */}
            <Card className="p-6">
              <h3 className="font-semibold mb-3">Trạng Thái Lịch Hẹn</h3>
              
              {isPast ? (
                <div className="text-center py-4">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                  <div className="font-medium text-green-800">Đã hoàn thành</div>
                  <div className="text-sm text-green-600">Cuộc hẹn đã kết thúc</div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <Clock className="w-12 h-12 text-blue-500 mx-auto mb-2" />
                  <div className="font-medium text-blue-800">Đang chờ</div>
                  <div className="text-sm text-blue-600">Cuộc hẹn sắp diễn ra</div>
                </div>
              )}
            </Card>

            {/* Actions Card */}
            {!isPast && (
              <Card className="p-6">
                <h3 className="font-semibold mb-3">Hành Động</h3>
                
                <div className="space-y-3">
                  {canCancel ? (
                    <Button 
                      variant="destructive" 
                      className="w-full"
                      onClick={handleCancelAppointment}
                      disabled={cancelMutation.isPending}
                      data-testid="button-cancel-appointment"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      {cancelMutation.isPending ? "Đang hủy..." : "Hủy lịch hẹn"}
                    </Button>
                  ) : (
                    <div className="text-center py-2">
                      <AlertTriangle className="w-6 h-6 text-amber-500 mx-auto mb-1" />
                      <div className="text-sm text-amber-600">
                        Không thể hủy lịch hẹn trong vòng 30 phút
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Info Card */}
            <Card className="p-6">
              <h3 className="font-semibold mb-3">Thông Tin Hệ Thống</h3>
              
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>ID lịch hẹn:</span>
                  <code className="text-xs bg-gray-100 px-1 rounded">
                    {appointment.id.slice(0, 8)}...
                  </code>
                </div>
                
                {appointment.createdAt && (
                  <div className="flex justify-between">
                    <span>Đặt lúc:</span>
                    <span>{new Date(appointment.createdAt).toLocaleString('vi-VN')}</span>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}