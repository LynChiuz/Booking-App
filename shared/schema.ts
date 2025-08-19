import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, time, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const appointments = pgTable("appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  date: date("date").notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone"),
  customerNote: text("customer_note"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cancelledAppointments = pgTable("cancelled_appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  originalAppointmentId: varchar("original_appointment_id").notNull(),
  date: date("date").notNull(),
  startTime: time("start_time").notNull(),
  endTime: time("end_time").notNull(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone"),
  customerNote: text("customer_note"),
  cancelledAt: timestamp("cancelled_at").defaultNow(),
  cancellationReason: text("cancellation_reason").default("Hủy bởi khách hàng"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  createdAt: true,
});

export const insertCancelledAppointmentSchema = createInsertSchema(cancelledAppointments).omit({
  id: true,
  cancelledAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type Appointment = typeof appointments.$inferSelect;
export type InsertCancelledAppointment = z.infer<typeof insertCancelledAppointmentSchema>;
export type CancelledAppointment = typeof cancelledAppointments.$inferSelect;
