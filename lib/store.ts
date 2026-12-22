import { book, type BookingInput } from './booking';
import { buildReminders } from './reminders';
import { dayKey, zonedToDate } from './time';
import type { Appointment } from './types';

type Store = { appointments: Appointment[]; seq: number };
const globalStore = globalThis as unknown as { __clinicflow?: Store };

function seed(): Store {
  const now = new Date();
  const today = dayKey(now);
  const at = (minute: number) => {
    const d = zonedToDate(today, minute);
    return { startISO: d.toISOString(), endISO: new Date(d.getTime() + 30 * 60000).toISOString() };
  };
  const rows: Array<[string, string, string, string, number, Appointment['status']]> = [
    ['Mariam Adel', '01012345678', 'checkup', 'dr-hana', 600, 'completed'],
    ['Youssef Sami', '01198765432', 'filling', 'dr-hana', 660, 'arrived'],
    ['Nour Hassan', '01234567890', 'checkup', 'dr-salma', 570, 'booked'],
  ];
  const appointments: Appointment[] = rows.map(([patientName, phone, serviceId, doctorId, minute, status], i) => {
    const slot = at(minute);
    const base: Appointment = {
      id: `apt_${String(i + 1).padStart(4, '0')}`,
      code: `CF-${['K7M2Q', 'P4X9R', 'T8N3W'][i]}`,
      patientName, phone, serviceId, doctorId,
      startISO: slot.startISO, endISO: slot.endISO,
      status, createdAtISO: new Date(now.getTime() - 3 * 86400000).toISOString(),
      source: i === 2 ? 'phone' : 'online', reminders: [],
    };
    base.reminders = buildReminders(base, new Date(now.getTime() - 4 * 86400000));
    return base;
  });
  return { appointments, seq: 4 };
}

function getStore(): Store {
  if (!globalStore.__clinicflow) globalStore.__clinicflow = seed();
  return globalStore.__clinicflow;
}

export function listAppointments(): Appointment[] {
  return [...getStore().appointments].sort((a, b) => Date.parse(a.startISO) - Date.parse(b.startISO));
}

export function createBooking(input: Omit<BookingInput, 'seq'>) {
  const store = getStore();
  const result = book({ ...input, seq: store.seq }, store.appointments);
  if (result.ok) { store.appointments.push(result.appointment); store.seq += 1; }
  return result;
}

export function setStatus(id: string, status: Appointment['status']): Appointment | undefined {
  const store = getStore();
  const appt = store.appointments.find((a) => a.id === id);
  if (!appt) return undefined;
  appt.status = status;
  if (status === 'cancelled') appt.reminders = appt.reminders.map((r) => (r.status === 'pending' ? { ...r, status: 'skipped' as const } : r));
  return appt;
}

export function markReminderSent(id: string): boolean {
  for (const a of getStore().appointments) {
    const r = a.reminders.find((x) => x.id === id);
    if (r && r.status === 'pending') { r.status = 'sent'; return true; }
  }
  return false;
}
