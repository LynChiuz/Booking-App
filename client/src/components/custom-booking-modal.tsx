import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { CalendarPlus, Clock, Info, AlertCircle } from "lucide-react";
import { getEndTime } from "@/lib/time-utils";
import { formatDate } from "@/lib/date-utils";

interface CustomBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string;
  onSubmit: (data: {
    startTime: string;
    endTime: string;
    customerName: string;
    customerPhone: string;
    customerNote: string;
  }) => void;
  isLoading: boolean;
}

export function CustomBookingModal({ isOpen, onClose, selectedDate, onSubmit, isLoading }: CustomBookingModalProps) {
  const [startTime, setStartTime] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [timeError, setTimeError] = useState("");

  const validateTime = (time: string): boolean => {
    if (!time) {
      setTimeError("Vui lòng chọn giờ bắt đầu");
      return false;
    }

    const [hours, minutes] = time.split(':').map(Number);
    
    // Check business hours (7:00 - 19:00)
    if (hours < 7 || hours >= 19) {
      setTimeError("Giờ hoạt động từ 07:00 đến 19:00");
      return false;
    }

    // Check if end time would exceed business hours
    const endHour = minutes >= 30 ? hours + 1 : hours;
    const endMinute = minutes >= 30 ? minutes - 30 : minutes + 30;
    
    if (endHour > 19 || (endHour === 19 && endMinute > 0)) {
      setTimeError("Lịch hẹn sẽ kết thúc sau 19:00. Vui lòng chọn giờ sớm hơn");
      return false;
    }

    setTimeError("");
    return true;
  };

  const handleTimeChange = (time: string) => {
    setStartTime(time);
    if (time) {
      validateTime(time);
    } else {
      setTimeError("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!customerName.trim()) {
      return;
    }

    if (!validateTime(startTime)) {
      return;
    }

    const endTime = getEndTime(startTime);

    onSubmit({
      startTime,
      endTime,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerNote: customerNote.trim(),
    });
  };

  const handleClose = () => {
    setStartTime("");
    setCustomerName("");
    setCustomerPhone("");
    setCustomerNote("");
    setTimeError("");
    onClose();
  };

  const getEndTimeDisplay = () => {
    if (!startTime) return "";
    try {
      return getEndTime(startTime);
    } catch {
      return "";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <CalendarPlus className="text-blue-600 mr-2 w-5 h-5" />
            Đặt Lịch Hẹn Tự Do
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Card className="bg-blue-50 p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="text-sm text-blue-600 mb-2">Chọn giờ bắt đầu</div>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  min="07:00"
                  max="18:30"
                  className="bg-white mb-2"
                  data-testid="input-start-time"
                />
                {startTime && (
                  <div className="text-sm">
                    <span className="font-semibold text-blue-800">
                      {startTime} - {getEndTimeDisplay()}
                    </span>
                    <div className="text-blue-600">{formatDate(selectedDate)}</div>
                  </div>
                )}
              </div>
              <Clock className="text-blue-600 w-6 h-6 ml-3" />
            </div>
          </Card>

          {timeError && (
            <Card className="bg-red-50 border border-red-200 p-3">
              <div className="flex items-start space-x-2">
                <AlertCircle className="text-red-600 mt-0.5 w-4 h-4 flex-shrink-0" />
                <div className="text-sm text-red-800">{timeError}</div>
              </div>
            </Card>
          )}

          <div>
            <Label htmlFor="customerName" className="text-sm font-medium text-gray-700 mb-2 block">
              Tên người đặt lịch <span className="text-red-500">*</span>
            </Label>
            <Input
              id="customerName"
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nhập tên của bạn"
              data-testid="input-customer-name"
            />
          </div>

          <div>
            <Label htmlFor="customerPhone" className="text-sm font-medium text-gray-700 mb-2 block">
              Số điện thoại
            </Label>
            <Input
              id="customerPhone"
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Số điện thoại liên hệ"
              data-testid="input-customer-phone"
            />
          </div>

          <div>
            <Label htmlFor="customerNote" className="text-sm font-medium text-gray-700 mb-2 block">
              Ghi chú
            </Label>
            <Textarea
              id="customerNote"
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              rows={3}
              className="resize-none"
              placeholder="Ghi chú thêm (tùy chọn)"
              data-testid="textarea-customer-note"
            />
          </div>

          <Card className="bg-amber-50 border border-amber-200 p-3">
            <div className="flex items-start space-x-2">
              <Info className="text-amber-600 mt-0.5 w-4 h-4 flex-shrink-0" />
              <div className="text-sm text-amber-800">
                <p><strong>Lưu ý:</strong></p>
                <ul className="mt-1 space-y-1">
                  <li>• Giờ hoạt động: 07:00 - 19:00</li>
                  <li>• Mỗi lịch hẹn kéo dài 30 phút</li>
                  <li>• Có thể hủy trước 30 phút</li>
                </ul>
              </div>
            </div>
          </Card>

          <div className="flex space-x-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              disabled={isLoading}
              data-testid="button-cancel-booking"
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              className="flex-1 flex items-center justify-center space-x-2"
              disabled={isLoading || !customerName.trim() || !startTime || !!timeError}
              data-testid="button-confirm-booking"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <CalendarPlus className="w-4 h-4" />
                  <span>Xác nhận đặt lịch</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}