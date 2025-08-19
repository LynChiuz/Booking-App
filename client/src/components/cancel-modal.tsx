import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertTriangle, X, Trash2 } from "lucide-react";
import { Appointment } from "@shared/schema";
import { getEndTime } from "@/lib/time-utils";

interface CancelModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointment: Appointment | null;
  onConfirmCancel: () => void;
  isLoading: boolean;
}

export function CancelModal({ isOpen, onClose, appointment, onConfirmCancel, isLoading }: CancelModalProps) {
  if (!appointment) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <AlertTriangle className="text-red-600 mr-2 w-5 h-5" />
            Xác Nhận Hủy Lịch
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Card className="bg-red-50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-red-600">Lịch hẹn cần hủy</div>
                <div className="font-semibold text-red-800" data-testid="text-cancel-time">
                  {appointment.startTime} - {getEndTime(appointment.startTime)}
                </div>
                <div className="text-sm text-red-600" data-testid="text-cancel-customer">
                  {appointment.customerName}
                </div>
              </div>
              <X className="text-red-600 w-6 h-6" />
            </div>
          </Card>

          <Card className="bg-amber-50 border border-amber-200 p-3">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="text-amber-600 mt-0.5 w-4 h-4 flex-shrink-0" />
              <div className="text-sm text-amber-800">
                <p><strong>Cảnh báo:</strong> Hành động này không thể hoàn tác. Lịch hẹn sẽ được hủy và khung giờ sẽ trở thành trống.</p>
              </div>
            </div>
          </Card>

          <div className="flex space-x-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={isLoading}
              data-testid="button-keep-appointment"
            >
              Giữ lại
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={onConfirmCancel}
              className="flex-1 flex items-center justify-center space-x-2"
              disabled={isLoading}
              data-testid="button-confirm-cancel"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  <span>Xác nhận hủy</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
