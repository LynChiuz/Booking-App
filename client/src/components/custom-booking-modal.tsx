import { useState, useEffect } from "react";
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
    date: string;
    startTime: string;
    endTime: string;
    customerName: string;
    customerPhone: string;
    customerNote: string;
  }) => void;
  isLoading: boolean;
}

export function CustomBookingModal({ isOpen, onClose, selectedDate, onSubmit, isLoading }: CustomBookingModalProps) {
  const [appointmentDate, setAppointmentDate] = useState(selectedDate);
  const [startTime, setStartTime] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [timeError, setTimeError] = useState("");
  const [dateError, setDateError] = useState("");
  const [nameError, setNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  // Update appointmentDate when selectedDate changes
  useEffect(() => {
    setAppointmentDate(selectedDate);
  }, [selectedDate]);

  const validateDate = (date: string): boolean => {
    if (!date) {
      setDateError("Vui lòng chọn ngày");
      return false;
    }

    const selectedDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      setDateError("Không thể đặt lịch cho ngày đã qua");
      return false;
    }

    setDateError("");
    return true;
  };

  const validateName = (name: string): boolean => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError("Vui lòng nhập tên");
      return false;
    }
    
    if (trimmedName.length < 2) {
      setNameError("Tên phải có ít nhất 2 ký tự");
      return false;
    }
    
    if (trimmedName.length > 50) {
      setNameError("Tên không được quá 50 ký tự");
      return false;
    }
    
    // Check for valid characters (letters, spaces, Vietnamese characters)
    const nameRegex = /^[a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂưăạảấầẩẫậắằẳẵặẹẻẽềềểỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵýỷỹ\s]+$/;
    if (!nameRegex.test(trimmedName)) {
      setNameError("Tên chỉ được chứa chữ cái và khoảng trắng");
      return false;
    }
    
    setNameError("");
    return true;
  };

  const validatePhone = (phone: string): boolean => {
    const trimmedPhone = phone.trim();
    
    // Phone is optional, so empty is valid
    if (!trimmedPhone) {
      setPhoneError("");
      return true;
    }
    
    // Remove all spaces and dashes for validation
    const cleanPhone = trimmedPhone.replace(/[\s\-]/g, '');
    
    // Check Vietnamese phone number format (more comprehensive)
    const phoneRegex = /^(\+84|84|0)((3[2-9])|(5[689])|(7[06-9])|(8[1-689])|(9[0-46-9]))\d{7}$/;
    if (!phoneRegex.test(cleanPhone)) {
      setPhoneError("Số điện thoại không hợp lệ. VD: 0912345678, 0356789123");
      return false;
    }
    
    setPhoneError("");
    return true;
  };

  const validateTime = (time: string, date: string): boolean => {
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

    // Check if appointment time is in the past
    const selectedDate = new Date(date);
    const appointmentDateTime = new Date(selectedDate);
    appointmentDateTime.setHours(hours, minutes, 0, 0);
    
    if (appointmentDateTime <= new Date()) {
      setTimeError("Không thể đặt lịch cho thời gian đã qua");
      return false;
    }

    setTimeError("");
    return true;
  };

  const handleDateChange = (date: string) => {
    setAppointmentDate(date);
    if (date) {
      validateDate(date);
      if (startTime) {
        validateTime(startTime, date);
      }
    } else {
      setDateError("");
    }
  };

  const handleTimeChange = (time: string) => {
    setStartTime(time);
    if (time) {
      validateTime(time, appointmentDate);
    } else {
      setTimeError("");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const isValidDate = validateDate(appointmentDate);
    const isValidTime = validateTime(startTime, appointmentDate);
    const isValidName = validateName(customerName);
    const isValidPhone = validatePhone(customerPhone);

    if (!isValidDate || !isValidTime || !isValidName || !isValidPhone) {
      return;
    }

    const endTime = getEndTime(startTime);

    onSubmit({
      date: appointmentDate,
      startTime,
      endTime,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerNote: customerNote.trim(),
    });
  };

  const handleClose = () => {
    setAppointmentDate(selectedDate);
    setStartTime("");
    setCustomerName("");
    setCustomerPhone("");
    setCustomerNote("");
    setTimeError("");
    setDateError("");
    setNameError("");
    setPhoneError("");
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
      <DialogContent className="max-w-md max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <CalendarPlus className="text-blue-600 mr-2 w-5 h-5" />
            Đặt Lịch Hẹn Tự Do
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[70vh] overflow-y-auto pr-2"
             style={{ scrollbarWidth: 'thin', scrollbarColor: '#cbd5e1 #f1f5f9' }}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Card className="bg-blue-50 p-4">
            <div className="space-y-4">
              <div>
                <div className="text-sm text-blue-600 mb-2">Chọn ngày</div>
                <Input
                  type="date"
                  value={appointmentDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="bg-white"
                  data-testid="input-appointment-date"
                />
              </div>
              
              <div>
                <div className="text-sm text-blue-600 mb-2">Chọn giờ bắt đầu</div>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  min="07:00"
                  max="18:30"
                  className="bg-white"
                  data-testid="input-start-time"
                />
              </div>

              {appointmentDate && startTime && (
                <div className="text-sm bg-white rounded p-2 border">
                  <span className="font-semibold text-blue-800">
                    {startTime} - {getEndTimeDisplay()}
                  </span>
                  <div className="text-blue-600">{formatDate(appointmentDate)}</div>
                </div>
              )}
            </div>
          </Card>

          {(dateError || timeError) && (
            <Card className="bg-red-50 border border-red-200 p-3">
              <div className="flex items-start space-x-2">
                <AlertCircle className="text-red-600 mt-0.5 w-4 h-4 flex-shrink-0" />
                <div className="text-sm text-red-800">
                  {dateError && <div>{dateError}</div>}
                  {timeError && <div>{timeError}</div>}
                </div>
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
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (e.target.value.trim()) {
                  validateName(e.target.value);
                } else {
                  setNameError("");
                }
              }}
              placeholder="Nhập tên của bạn"
              className={nameError ? "border-red-500" : ""}
              data-testid="input-customer-name"
            />
            {nameError && (
              <div className="flex items-center space-x-1 mt-1">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-sm text-red-600">{nameError}</span>
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="customerPhone" className="text-sm font-medium text-gray-700 mb-2 block">
              Số điện thoại
            </Label>
            <Input
              id="customerPhone"
              type="tel"
              value={customerPhone}
              onChange={(e) => {
                setCustomerPhone(e.target.value);
                validatePhone(e.target.value);
              }}
              placeholder="VD: 0912345678"
              className={phoneError ? "border-red-500" : ""}
              data-testid="input-customer-phone"
            />
            {phoneError && (
              <div className="flex items-center space-x-1 mt-1">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-sm text-red-600">{phoneError}</span>
              </div>
            )}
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
              disabled={isLoading || !customerName.trim() || !appointmentDate || !startTime || !!timeError || !!dateError}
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
        </div>
      </DialogContent>
    </Dialog>
  );
}