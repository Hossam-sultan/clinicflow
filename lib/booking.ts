import { buildReminders } from './reminders';
import type { Appointment } from './types';

export type BookingInput = { patientName: string; phone: string; serviceId: string; doctorId: string; startISO: string; endISO: string; now: Date; seq: number };

export function normalisePhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, '').replace(/^\+?20/, '0').replace(/^0020/, '0');
  return digits;
}

export function validatePhone(raw: string): string | null {
  const p = normalisePhone(raw);
  if (!/^01[0125]\d{8}$/.test(p)) return 'Enter an Egyptian mobile number, for example 01012345678.';
  return null;
}

export function validateName(raw: string): string | null {
  const n = raw.trim();
  if (n.length < 3) return 'Please enter the patient name as it should appear on the file.';
  if (n.length > 60) return 'That name is too long.';
  return null;
}

export function makeCode(seq: number): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let n = seq * 7919 + 104729;
  let out = '';
  for (let i = 0; i < 5; i++) { out += alphabet[n % alphabet.length]; n = Math.floor(n / alphabet.length); }
  return `CF-${out}`;
}

export function overlaps(a: { startISO: string; endISO: string }, b: { startISO: string; endISO: string }): boolean {
  return Date.parse(a.startISO) < Date.parse(b.endISO) && Date.parse(a.endISO) > Date.parse(b.startISO);
}

export function book(input: BookingInput, existing: Appointment[]): { ok: true; appointment: Appointment } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const nameError = validateName(input.patientName);
  if (nameError) errors.push(nameError);
  const phoneError = validatePhone(input.phone);
  if (phoneError) errors.push(phoneError);
  if (Date.parse(input.startISO) <= input.now.getTime()) errors.push('That slot is in the past.');

  const clash = existing.some((a) => a.doctorId === input.doctorId && a.status !== 'cancelled' && overlaps(input, a));
  if (clash) errors.push('That slot was just taken. Pick another time.');

  if (errors.length) return { ok: false, errors };

  const appointment: Appointment = {
    id: `apt_${String(input.seq).padStart(4, '0')}`,
    code: makeCode(input.seq),
    patientName: input.patientName.trim(),
    phone: normalisePhone(input.phone),
    serviceId: input.serviceId,
    doctorId: input.doctorId,
    startISO: input.startISO,
    endISO: input.endISO,
    status: 'booked',
    createdAtISO: input.now.toISOString(),
    source: 'online',
    reminders: [],
  };
  appointment.reminders = buildReminders(appointment, input.now);
  return { ok: true, appointment };
}
