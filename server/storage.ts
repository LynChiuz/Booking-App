import { appointments, cancelledAppointments, type Appointment, type InsertAppointment, type CancelledAppointment, type InsertCancelledAppointment } from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getAppointmentsByDate(date: string): Promise<Appointment[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  deleteAppointment(id: string): Promise<boolean>;
  getAppointmentById(id: string): Promise<Appointment | undefined>;
  cancelAppointment(id: string): Promise<boolean>;
  getCancelledAppointmentsByDate(date: string): Promise<CancelledAppointment[]>;
}

export class DatabaseStorage implements IStorage {
  async getAppointmentsByDate(date: string): Promise<Appointment[]> {
    return await db
      .select()
      .from(appointments)
      .where(eq(appointments.date, date))
      .orderBy(appointments.startTime);
  }

  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const [appointment] = await db
      .insert(appointments)
      .values(insertAppointment)
      .returning();
    return appointment;
  }

  async deleteAppointment(id: string): Promise<boolean> {
    const result = await db
      .delete(appointments)
      .where(eq(appointments.id, id))
      .returning();
    return result.length > 0;
  }

  async getAppointmentById(id: string): Promise<Appointment | undefined> {
    const [appointment] = await db
      .select()
      .from(appointments)
      .where(eq(appointments.id, id));
    return appointment || undefined;
  }

  async cancelAppointment(id: string): Promise<boolean> {
    return await db.transaction(async (tx) => {
      // Get the appointment first
      const [appointment] = await tx
        .select()
        .from(appointments)
        .where(eq(appointments.id, id));
      
      if (!appointment) {
        return false;
      }

      // Save to cancelled appointments history
      await tx.insert(cancelledAppointments).values({
        originalAppointmentId: appointment.id,
        date: appointment.date,
        startTime: appointment.startTime,
        endTime: appointment.endTime,
        customerName: appointment.customerName,
        customerPhone: appointment.customerPhone,
        customerNote: appointment.customerNote,
      });

      // Delete the original appointment
      const result = await tx
        .delete(appointments)
        .where(eq(appointments.id, id))
        .returning();

      return result.length > 0;
    });
  }

  async getCancelledAppointmentsByDate(date: string): Promise<CancelledAppointment[]> {
    return await db
      .select()
      .from(cancelledAppointments)
      .where(eq(cancelledAppointments.date, date))
      .orderBy(cancelledAppointments.startTime);
  }
}

export const storage = new DatabaseStorage();
