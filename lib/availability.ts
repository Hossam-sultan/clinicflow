import { zonedToDate, weekday } from './time';
import type { Appointment, Doctor, Service, Slot } from './types';

const LEAD_TIME_MINUTES = 120;

export function slotsForDay(opts: {
  doctor: Doctor; service: Service; day: string; appointments: Appointment[]; now: Date; leadMinutes?: number;
}): Slot[] {
  const { doctor, service, day, appointments, now } = opts;
  const lead = opts.leadMinutes ?? LEAD_TIME_MINUTES;
  const midday = zonedToDate(day, 12 * 60);
  if (!doctor.workdays.includes(weekday(midday))) return [];
  if (!doctor.services.includes(service.id)) return [];

  const taken = appointments
    .filter((a) => a.doctorId === doctor.id && a.status !== 'cancelled')
    .map((a) => [Date.parse(a.startISO), Date.parse(a.endISO)] as const);

  const earliest = now.getTime() + lead * 60000;
  const slots: Slot[] = [];
  const step = service.minutes + doctor.bufferMinutes;

  for (let m = doctor.startMinute; m + service.minutes <= doctor.endMinute; m += step) {
    const start = zonedToDate(day, m);
    const end = new Date(start.getTime() + service.minutes * 60000);
    if (m < doctor.breakEnd && m + service.minutes > doctor.breakStart) continue;
    if (start.getTime() < earliest) continue;
    const clash = taken.some(([s, e]) => start.getTime() < e && end.getTime() > s);
    if (clash) continue;
    slots.push({ startISO: start.toISOString(), endISO: end.toISOString(), label: new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false }).format(start) });
  }
  return slots;
}

export function nextDays(from: Date, count: number): string[] {
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' });
  const base = fmt.format(from);
  const [y, mo, d] = base.split('-').map(Number);
  return Array.from({ length: count }, (_, i) => new Date(Date.UTC(y, mo - 1, d + i)).toISOString().slice(0, 10));
}
