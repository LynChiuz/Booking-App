export function generateTimeSlots(): string[] {
  const slots: string[] = [];
  for (let hour = 7; hour < 19; hour++) {
    slots.push(`${hour.toString().padStart(2, '0')}:00`);
    slots.push(`${hour.toString().padStart(2, '0')}:30`);
  }
  return slots;
}

export function getEndTime(startTime: string): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const endMinutes = minutes + 30;
  const endHours = endMinutes >= 60 ? hours + 1 : hours;
  const finalMinutes = endMinutes >= 60 ? endMinutes - 60 : endMinutes;
  return `${String(endHours).padStart(2, '0')}:${String(finalMinutes).padStart(2, '0')}`;
}

export function isTimeSlotPast(date: string, time: string): boolean {
  const now = new Date();
  const slotDateTime = new Date(`${date}T${time}`);
  return slotDateTime < now;
}

export function canCancelAppointment(date: string, startTime: string): boolean {
  const now = new Date();
  const appointmentDateTime = new Date(`${date}T${startTime}`);
  const timeDifferenceMinutes = (appointmentDateTime.getTime() - now.getTime()) / (1000 * 60);
  return timeDifferenceMinutes >= 30;
}
