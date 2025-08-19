import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate } from "@/lib/date-utils";
import { getEndTime, isTimeSlotPast, canCancelAppointment } from "@/lib/time-utils";
import { 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  FileText, 
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  Search,
  Eye,
  CalendarDays,
  XCircle,
  History
} from "lucide-react";
import type { Appointment } from "@shared/schema";

export default function AllAppointments() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [timeFilter, setTimeFilter] = useState<"all" | "past" | "today" | "future">("all");
  const [activeTab, setActiveTab] = useState("current");

  // Get all appointments for recent dates
  const { data: allAppointments = [], isLoading } = useQuery({
    queryKey: ['/api/appointments', 'all'],
    queryFn: async () => {
      const appointments: Appointment[] = [];
      const today = new Date();
      
      // Get appointments from 7 days ago to 30 days in the future
      for (let i = -7; i <= 30; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() + i);
        const dateStr = checkDate.toISOString().split('T')[0];
        
        try {
          const response = await fetch(`/api/appointments?date=${dateStr}`);
          if (response.ok) {
            const dayAppointments: Appointment[] = await response.json();
            appointments.push(...dayAppointments.map(apt => ({ ...apt, date: dateStr })));
          }
        } catch (error) {
          // Continue with other dates if one fails
          continue;
        }
      }
      
      // Sort by date and time
      return appointments.sort((a, b) => {
        const dateCompare = a.date.localeCompare(b.date);
        if (dateCompare === 0) {
          return a.startTime.localeCompare(b.startTime);
        }
        return dateCompare;
      });
    },
  });

  // Get all cancelled appointments
  const { data: cancelledAppointments = [], isLoading: isLoadingCancelled } = useQuery({
    queryKey: ['/api/cancelled-appointments', 'all'],
    queryFn: async () => {
      const appointments: any[] = [];
      const today = new Date();
      
      // Get cancelled appointments from 7 days ago to 30 days in the future
      for (let i = -7; i <= 30; i++) {
        const checkDate = new Date(today);
        checkDate.setDate(today.getDate() + i);
        const dateStr = checkDate.toISOString().split('T')[0];
        
        try {
          const response = await fetch(`/api/cancelled-appointments?date=${dateStr}`);
          if (response.ok) {
            const dayCancelledAppointments: any[] = await response.json();
            appointments.push(...dayCancelledAppointments.map(apt => ({ ...apt, date: dateStr })));
          }
        } catch (error) {
          // Continue with other dates if one fails
          continue;
        }
      }
      
      // Sort by cancelled date and time
      return appointments.sort((a, b) => {
        const dateCompare = (b.cancelledAt || '').localeCompare(a.cancelledAt || '');
        return dateCompare;
      });
    },
    enabled: activeTab === "cancelled",
  });

  // Filter appointments based on search, date, and time
  const filteredAppointments = allAppointments.filter(appointment => {
    const matchesSearch = !searchTerm || 
      appointment.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.customerPhone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.customerNote?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDate = !selectedDate || appointment.date === selectedDate;
    
    // Time filter logic
    let matchesTime = true;
    if (timeFilter !== "all") {
      const appointmentDateTime = new Date(`${appointment.date}T${appointment.startTime}`);
      const now = new Date();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      
      switch (timeFilter) {
        case "past":
          matchesTime = appointmentDateTime < now;
          break;
        case "today":
          const appointmentDate = new Date(appointment.date);
          appointmentDate.setHours(0, 0, 0, 0);
          matchesTime = appointmentDate.getTime() === today.getTime();
          break;
        case "future":
          matchesTime = appointmentDateTime > now;
          break;
      }
    }
    
    return matchesSearch && matchesDate && matchesTime;
  });

  // Filter cancelled appointments
  const filteredCancelledAppointments = cancelledAppointments.filter(appointment => {
    const matchesSearch = !searchTerm || 
      appointment.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.customerPhone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.customerNote?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDate = !selectedDate || appointment.originalDate === selectedDate;
    
    return matchesSearch && matchesDate;
  });

  const getAppointmentStatus = (appointment: Appointment) => {
    const isPast = isTimeSlotPast(appointment.date, appointment.startTime);
    const canCancel = canCancelAppointment(appointment.date, appointment.startTime);
    
    if (isPast) {
      return { label: "Đã hoàn thành", variant: "secondary" as const, icon: CheckCircle };
    } else if (canCancel) {
      return { label: "Sắp tới", variant: "default" as const, icon: Clock };
    } else {
      return { label: "Không thể hủy", variant: "destructive" as const, icon: AlertTriangle };
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Quay lại
                </Button>
              </Link>
              <div className="h-6 w-px bg-gray-300" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Tất Cả Lịch Hẹn</h1>
                <p className="text-sm text-gray-600">Quản lý và xem thông tin lịch hẹn</p>
              </div>
            </div>
            <Badge className="bg-blue-100 text-blue-800">
              <CalendarDays className="w-3 h-3 mr-1" />
              {activeTab === 'current' ? filteredAppointments.length : filteredCancelledAppointments.length} lịch hẹn
            </Badge>
          </div>
        </div>
      </header>

      {/* Filters */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Card className="p-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Tìm kiếm
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Tìm theo tên, số điện thoại hoặc ghi chú..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Lọc theo thời gian
              </label>
              <Select value={timeFilter} onValueChange={(value) => setTimeFilter(value as any)}>
                <SelectTrigger data-testid="select-time-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="past">Đã qua</SelectItem>
                  <SelectItem value="today">Hôm nay</SelectItem>
                  <SelectItem value="future">Tương lai</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Ngày cụ thể
              </label>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                data-testid="input-filter-date"
              />
            </div>
          </div>
          
          {(searchTerm || selectedDate || timeFilter !== "all") && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Tìm thấy {activeTab === 'current' ? filteredAppointments.length : filteredCancelledAppointments.length} lịch hẹn
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedDate("");
                    setTimeFilter("all");
                  }}
                  data-testid="button-clear-filters"
                >
                  Xóa bộ lọc
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Tabs for Current and Cancelled Appointments */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="current" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Lịch Hẹn Hiện Tại ({filteredAppointments.length})
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              Lịch Sử Hủy ({filteredCancelledAppointments.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="current" className="mt-6">
            {filteredAppointments.length === 0 ? (
              <Card className="p-8 text-center">
                <CalendarDays className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {searchTerm || selectedDate || timeFilter !== "all" ? "Không tìm thấy lịch hẹn" : "Chưa có lịch hẹn nào"}
                </h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm || selectedDate || timeFilter !== "all" ? 
                    "Thử điều chỉnh bộ lọc để tìm kiếm lịch hẹn khác" : 
                    "Hãy đặt lịch hẹn đầu tiên của bạn"
                  }
                </p>
                <Link href="/">
                  <Button>
                    <Calendar className="w-4 h-4 mr-2" />
                    Đặt lịch hẹn
                  </Button>
                </Link>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredAppointments.map((appointment) => {
                  const status = getAppointmentStatus(appointment);
                  const StatusIcon = status.icon;
                  
                  return (
                    <Card key={appointment.id} className="p-6 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="grid md:grid-cols-3 gap-4">
                            {/* Date & Time */}
                            <div className="flex items-center space-x-3">
                              <div className="bg-blue-100 p-2 rounded-lg">
                                <Calendar className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900">
                                  {formatDate(appointment.date)}
                                </div>
                                <div className="text-sm text-gray-600 flex items-center">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {appointment.startTime} - {getEndTime(appointment.startTime)}
                                </div>
                              </div>
                            </div>
                            
                            {/* Customer Info */}
                            <div className="flex items-center space-x-3">
                              <div className="bg-green-100 p-2 rounded-lg">
                                <User className="w-5 h-5 text-green-600" />
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900">
                                  {appointment.customerName}
                                </div>
                                {appointment.customerPhone && (
                                  <div className="text-sm text-gray-600 flex items-center">
                                    <Phone className="w-3 h-3 mr-1" />
                                    {appointment.customerPhone}
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {/* Status & Actions */}
                            <div className="flex items-center justify-between">
                              <Badge variant={status.variant} className="flex items-center">
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {status.label}
                              </Badge>
                              <Link href={`/appointment/${appointment.id}`}>
                                <Button variant="outline" size="sm">
                                  <Eye className="w-4 h-4 mr-2" />
                                  Xem chi tiết
                                </Button>
                              </Link>
                            </div>
                          </div>
                          
                          {appointment.customerNote && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                              <div className="flex items-start space-x-2">
                                <FileText className="w-4 h-4 text-gray-400 mt-0.5" />
                                <div className="flex-1">
                                  <div className="text-sm text-gray-600 font-medium mb-1">Ghi chú:</div>
                                  <div className="text-sm text-gray-800 bg-gray-50 p-2 rounded">
                                    {appointment.customerNote}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="cancelled" className="mt-6">
            {isLoadingCancelled ? (
              <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : filteredCancelledAppointments.length === 0 ? (
              <Card className="p-8 text-center">
                <XCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Chưa có lịch hẹn nào bị hủy</h3>
                <p className="text-gray-600">Lịch sử hủy lịch hẹn sẽ được hiển thị tại đây</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredCancelledAppointments.map((appointment) => (
                  <Card key={appointment.id} className="p-6 hover:shadow-md transition-shadow border-red-200">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="grid md:grid-cols-3 gap-4">
                          {/* Date & Time */}
                          <div className="flex items-center space-x-3">
                            <div className="bg-red-100 p-2 rounded-lg">
                              <XCircle className="w-5 h-5 text-red-600" />
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">
                                {formatDate(appointment.originalDate || appointment.date)}
                              </div>
                              <div className="text-sm text-gray-600 flex items-center">
                                <Clock className="w-3 h-3 mr-1" />
                                {appointment.startTime} - {getEndTime(appointment.startTime)}
                              </div>
                            </div>
                          </div>
                          
                          {/* Customer Info */}
                          <div className="flex items-center space-x-3">
                            <div className="bg-gray-100 p-2 rounded-lg">
                              <User className="w-5 h-5 text-gray-600" />
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">
                                {appointment.customerName}
                              </div>
                              {appointment.customerPhone && (
                                <div className="text-sm text-gray-600 flex items-center">
                                  <Phone className="w-3 h-3 mr-1" />
                                  {appointment.customerPhone}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          {/* Cancellation Info */}
                          <div className="flex flex-col justify-center">
                            <Badge variant="destructive" className="w-fit mb-1">
                              <XCircle className="w-3 h-3 mr-1" />
                              Đã hủy
                            </Badge>
                            {appointment.cancelledAt && (
                              <div className="text-xs text-gray-500">
                                Hủy lúc: {new Date(appointment.cancelledAt).toLocaleString('vi-VN')}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {appointment.customerNote && (
                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="flex items-start space-x-2">
                              <FileText className="w-4 h-4 text-gray-400 mt-0.5" />
                              <div className="flex-1">
                                <div className="text-sm text-gray-600 font-medium mb-1">Ghi chú:</div>
                                <div className="text-sm text-gray-800 bg-gray-50 p-2 rounded">
                                  {appointment.customerNote}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}