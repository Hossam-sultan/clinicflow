export type Service = { id: string; name: string; minutes: number; price: number; description: string };
export type Doctor = { id: string; name: string; title: string; services: string[]; workdays: number[]; startMinute: number; endMinute: number; breakStart: number; breakEnd: number; bufferMinutes: number };
export type AppointmentStatus = 'booked' | 'arrived' | 'completed' | 'no_show' | 'cancelled';
export type Reminder = { id: string; appointmentId: string; kind: '48h' | '3h'; channel: 'whatsapp' | 'sms'; sendAtISO: string; status: 'pending' | 'sent' | 'skipped' | 'failed' };
export type Appointment = { id: string; code: string; patientName: string; phone: string; serviceId: string; doctorId: string; startISO: string; endISO: string; status: AppointmentStatus; createdAtISO: string; source: 'online' | 'phone' | 'walk_in'; reminders: Reminder[] };
export type Slot = { startISO: string; endISO: string; label: string };
