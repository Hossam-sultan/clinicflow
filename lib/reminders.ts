import type { Appointment, Reminder } from './types';

const HOUR = 3600000;

export function buildReminders(appointment: Appointment, now: Date): Reminder[] {
  const start = Date.parse(appointment.startISO);
  const out: Reminder[] = [];
  const plan: Array<{ kind: '48h' | '3h'; offset: number }> = [
    { kind: '48h', offset: 48 * HOUR },
    { kind: '3h', offset: 3 * HOUR },
  ];
  for (const p of plan) {
    const sendAt = start - p.offset;
    const tooLate = sendAt <= now.getTime();
    out.push({
      id: `${appointment.id}_${p.kind}`,
      appointmentId: appointment.id,
      kind: p.kind,
      channel: 'whatsapp',
      sendAtISO: new Date(sendAt).toISOString(),
      status: tooLate ? 'skipped' : 'pending',
    });
  }
  return out;
}

export function dueReminders(appointments: Appointment[], now: Date): Reminder[] {
  return appointments
    .filter((a) => a.status === 'booked')
    .flatMap((a) => a.reminders)
    .filter((r) => r.status === 'pending' && Date.parse(r.sendAtISO) <= now.getTime())
    .sort((a, b) => Date.parse(a.sendAtISO) - Date.parse(b.sendAtISO));
}
