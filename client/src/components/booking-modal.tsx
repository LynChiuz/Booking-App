import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { CalendarPlus, Clock, Info, X } from "lucide-react";
import { getEndTime } from "@/lib/time-utils";
import { formatDate } from "@/lib/date-utils";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTime: string;
  selectedDate: string;
  onSubmit: (data: {
    customerName: string;
    customerPhone: string;
    customerNote: string;
  }) => void;
  isLoading: boolean;
}

export function BookingModal({ isOpen, onClose, selectedTime, selectedDate, onSubmit, isLoading }: BookingModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerNote, setCustomerNote] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!customerName.trim()) {
      return;
    }

    onSubmit({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerNote: customerNote.trim(),
    });
  };

  const handleClose = () => {
    setCustomerName("");
    setCustomerPhone("");
    setCustomerNote("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <CalendarPlus className="text-blue-600 mr-2 w-5 h-5" />
            Đặt Lịch Hẹn
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Card className="bg-blue-50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-blue-600">Khung giờ được chọn</div>
                <div className="font-semibold text-blue-800" data-testid="text-selected-time">
                  {selectedTime} - {getEndTime(selectedTime)}
                </div>
                <div className="text-sm text-blue-600" data-testid="text-selected-date-modal">
                  {formatDate(selectedDate)}
                </div>
              </div>
              <Clock className="text-blue-600 w-6 h-6" />
            </div>
          </Card>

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
                <p><strong>Lưu ý:</strong> Bạn có thể hủy lịch hẹn trước ít nhất 30 phút so với giờ bắt đầu.</p>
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
              disabled={isLoading || !customerName.trim()}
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
