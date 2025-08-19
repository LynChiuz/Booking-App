import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAppointmentSchema } from "@shared/schema";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";

export async function registerRoutes(app: Express): Promise<Server> {
  // GET /api/appointments?date=YYYY-MM-DD
  app.get("/api/appointments", async (req, res) => {
    try {
      const date = req.query.date as string;
      
      if (!date) {
        return res.status(400).json({ 
          message: "Tham số date là bắt buộc (định dạng: YYYY-MM-DD)" 
        });
      }

      // Validate date format
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(date)) {
        return res.status(400).json({ 
          message: "Định dạng ngày không hợp lệ. Sử dụng YYYY-MM-DD" 
        });
      }

      const appointments = await storage.getAppointmentsByDate(date);
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      res.status(500).json({ 
        message: "Lỗi server khi lấy danh sách lịch hẹn" 
      });
    }
  });

  // POST /api/appointments
  app.post("/api/appointments", async (req, res) => {
    try {
      const validatedData = insertAppointmentSchema.parse(req.body);
      
      // Check for time slot conflicts - check for any overlap
      const existingAppointments = await storage.getAppointmentsByDate(validatedData.date);
      const newStart = new Date(`2000-01-01T${validatedData.startTime}`);
      const newEnd = new Date(`2000-01-01T${validatedData.endTime}`);
      
      const hasConflict = existingAppointments.some(apt => {
        const existingStart = new Date(`2000-01-01T${apt.startTime}`);
        const existingEnd = new Date(`2000-01-01T${apt.endTime}`);
        
        // Check for overlap: new appointment starts before existing ends AND new appointment ends after existing starts
        return (newStart < existingEnd && newEnd > existingStart);
      });

      if (hasConflict) {
        return res.status(409).json({ 
          message: "Khung giờ này đã có lịch hẹn. Vui lòng chọn khung giờ khác." 
        });
      }

      // Validate date (not in the past)
      const appointmentDate = new Date(validatedData.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      appointmentDate.setHours(0, 0, 0, 0);
      
      if (appointmentDate < today) {
        return res.status(400).json({ 
          message: "Không thể đặt lịch cho ngày đã qua" 
        });
      }

      // Validate business hours (7:00 - 19:00)
      const startHour = parseInt(validatedData.startTime.split(':')[0]);
      const startMinute = parseInt(validatedData.startTime.split(':')[1]);
      const endHour = parseInt(validatedData.endTime.split(':')[0]);
      const endMinute = parseInt(validatedData.endTime.split(':')[1]);
      
      if (startHour < 7 || startHour >= 19) {
        return res.status(400).json({ 
          message: "Giờ hoạt động từ 07:00 đến 19:00" 
        });
      }
      
      if (endHour > 19 || (endHour === 19 && endMinute > 0)) {
        return res.status(400).json({ 
          message: "Lịch hẹn sẽ kết thúc sau 19:00. Vui lòng chọn giờ sớm hơn" 
        });
      }

      // Validate appointment time is not in the past
      const appointmentDateTime = new Date(validatedData.date);
      appointmentDateTime.setHours(startHour, startMinute, 0, 0);
      
      if (appointmentDateTime <= new Date()) {
        return res.status(400).json({ 
          message: "Không thể đặt lịch cho thời gian đã qua" 
        });
      }

      // Validate appointment duration (should be exactly 30 minutes)
      const startTime = new Date(`2000-01-01T${validatedData.startTime}`);
      const endTime = new Date(`2000-01-01T${validatedData.endTime}`);
      const durationMinutes = (endTime.getTime() - startTime.getTime()) / (1000 * 60);
      
      if (durationMinutes !== 30) {
        return res.status(400).json({ 
          message: "Mỗi lịch hẹn phải có thời gian chính xác 30 phút" 
        });
      }

      const appointment = await storage.createAppointment(validatedData);
      res.status(201).json(appointment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const validationError = fromZodError(error);
        return res.status(400).json({ 
          message: "Dữ liệu không hợp lệ: " + validationError.message 
        });
      }
      
      console.error("Error creating appointment:", error);
      res.status(500).json({ 
        message: "Lỗi server khi tạo lịch hẹn" 
      });
    }
  });

  // DELETE /api/appointments/:id
  app.delete("/api/appointments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({ 
          message: "ID lịch hẹn là bắt buộc" 
        });
      }

      // Get appointment to check cancellation rules
      const appointment = await storage.getAppointmentById(id);
      if (!appointment) {
        return res.status(404).json({ 
          message: "Không tìm thấy lịch hẹn" 
        });
      }

      // Check 30-minute cancellation rule
      const now = new Date();
      const appointmentDateTime = new Date(`${appointment.date}T${appointment.startTime}`);
      const timeDifferenceMinutes = (appointmentDateTime.getTime() - now.getTime()) / (1000 * 60);

      if (timeDifferenceMinutes < 30) {
        return res.status(400).json({ 
          message: "Không thể hủy lịch hẹn trong vòng 30 phút trước giờ bắt đầu" 
        });
      }

      const cancelled = await storage.cancelAppointment(id);
      if (!cancelled) {
        return res.status(404).json({ 
          message: "Không tìm thấy lịch hẹn để hủy" 
        });
      }

      res.json({ message: "Hủy lịch hẹn thành công và đã lưu vào lịch sử" });
    } catch (error) {
      console.error("Error canceling appointment:", error);
      res.status(500).json({ 
        message: "Lỗi server khi hủy lịch hẹn" 
      });
    }
  });

  // GET /api/cancelled-appointments?date=YYYY-MM-DD
  app.get("/api/cancelled-appointments", async (req, res) => {
    try {
      const date = req.query.date as string;
      
      if (!date) {
        return res.status(400).json({ 
          message: "Tham số date là bắt buộc (định dạng: YYYY-MM-DD)" 
        });
      }

      // Validate date format
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(date)) {
        return res.status(400).json({ 
          message: "Định dạng ngày không hợp lệ. Sử dụng YYYY-MM-DD" 
        });
      }

      const cancelledAppointments = await storage.getCancelledAppointmentsByDate(date);
      res.json(cancelledAppointments);
    } catch (error) {
      console.error("Error getting cancelled appointments:", error);
      res.status(500).json({ 
        message: "Lỗi server khi lấy danh sách lịch hẹn đã hủy" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
