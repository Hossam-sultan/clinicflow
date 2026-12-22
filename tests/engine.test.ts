import { describe, it, expect } from 'vitest';
import { slotsForDay } from '../lib/availability';
import { book, makeCode, validatePhone } from '../lib/booking';
import { buildReminders, dueReminders } from '../lib/reminders';
import { buildHistory, summarise } from '../lib/history';
import { doctorById, serviceById } from '../lib/catalog';
import { zonedToDate } from '../lib/time';
import type { Appointment } from '../lib/types';

const hana = doctorById('dr-hana')!;
const checkup = serviceById('checkup')!;
const now = new Date('2026-12-21T06:00:00Z');

function appt(over: Partial<Appointment> = {}): Appointment {
  return {
    id: 'apt_0001', code: 'CF-K7M2Q', patientName: 'Test Patient', phone: '01012345678',
    serviceId: 'checkup', doctorId: 'dr-hana', startISO: '2026-12-22T08:00:00.000Z',
    endISO: '2026-12-22T08:30:00.000Z', status: 'booked', createdAtISO: now.toISOString(),
    source: 'online', reminders: [], ...over,
  };
}

describe('availability', () => {
  it('only offers slots on the doctor working days', () => {
    const friday = slotsForDay({ doctor: hana, service: checkup, day: '2026-12-25', appointments: [], now });
    expect(friday).toHaveLength(0);
    const monday = slotsForDay({ doctor: hana, service: checkup, day: '2026-12-21', appointments: [], now });
    expect(monday.length).toBeGreaterThan(0);
  });

  it('never offers a slot inside the lunch break', () => {
    const slots = slotsForDay({ doctor: hana, service: checkup, day: '2026-12-21', appointments: [], now });
    const clash = slots.filter((s) => {
      const start = Date.parse(s.startISO);
      return start < zonedToDate('2026-12-21', 840).getTime() && Date.parse(s.endISO) > zonedToDate('2026-12-21', 780).getTime();
    });
    expect(clash).toHaveLength(0);
  });

  it('hides slots already booked and slots inside the lead time', () => {
    const free = slotsForDay({ doctor: hana, service: checkup, day: '2026-12-21', appointments: [], now });
    const taken = appt({ startISO: free[0].startISO, endISO: free[0].endISO });
    const after = slotsForDay({ doctor: hana, service: checkup, day: '2026-12-21', appointments: [taken], now });
    expect(after.map((s) => s.startISO)).not.toContain(free[0].startISO);
    const late = slotsForDay({ doctor: hana, service: checkup, day: '2026-12-21', appointments: [], now: zonedToDate('2026-12-21', 16 * 60) });
    expect(late.every((s) => Date.parse(s.startISO) > zonedToDate('2026-12-21', 18 * 60).getTime())).toBe(true);
  });
});

describe('booking', () => {
  it('accepts Egyptian mobile formats and rejects the rest', () => {
    expect(validatePhone('01012345678')).toBeNull();
    expect(validatePhone('+201012345678')).toBeNull();
    expect(validatePhone('00201012345678')).toBeNull();
    expect(validatePhone('12345')).not.toBeNull();
  });

  it('refuses a double booking of the same slot', () => {
    const existing = appt();
    const result = book({ patientName: 'Second Patient', phone: '01198765432', serviceId: 'checkup', doctorId: 'dr-hana', startISO: existing.startISO, endISO: existing.endISO, now, seq: 9 }, [existing]);
    expect(result.ok).toBe(false);
  });

  it('creates a booking with two reminders', () => {
    const result = book({ patientName: 'New Patient', phone: '01198765432', serviceId: 'checkup', doctorId: 'dr-hana', startISO: '2026-12-24T08:00:00.000Z', endISO: '2026-12-24T08:30:00.000Z', now, seq: 12 }, []);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.appointment.reminders).toHaveLength(2);
      expect(result.appointment.reminders.map((r) => r.kind).sort()).toEqual(['3h', '48h']);
      expect(result.appointment.code.startsWith('CF-')).toBe(true);
    }
  });

  it('generates a distinct code per booking', () => {
    const codes = new Set(Array.from({ length: 50 }, (_, i) => makeCode(i + 1)));
    expect(codes.size).toBe(50);
  });
});

describe('reminders', () => {
  it('skips the 48 hour reminder for a booking made the same day', () => {
    const sameDay = appt({ startISO: '2026-12-21T10:00:00.000Z', endISO: '2026-12-21T10:30:00.000Z' });
    const reminders = buildReminders(sameDay, now);
    expect(reminders.find((r) => r.kind === '48h')?.status).toBe('skipped');
    expect(reminders.find((r) => r.kind === '3h')?.status).toBe('pending');
  });

  it('returns only reminders that are due and still pending', () => {
    const soon = appt({ startISO: new Date(now.getTime() + 2 * 3600000).toISOString(), endISO: new Date(now.getTime() + 2.5 * 3600000).toISOString() });
    const withReminders = appt({ id: soon.id, reminders: buildReminders(soon, new Date(now.getTime() - 5 * 86400000)) });
    const due = dueReminders([withReminders], now);
    expect(due.length).toBeGreaterThan(0);
    expect(due.every((r) => r.status === 'pending')).toBe(true);
  });
});

describe('history analysis', () => {
  const rows = buildHistory(8, 60);
  const s = summarise(rows);

  it('produces a plausible no-show rate', () => {
    expect(s.rate).toBeGreaterThan(0.05);
    expect(s.rate).toBeLessThan(0.3);
  });

  it('shows reminders reduce no-shows', () => {
    expect(s.remindedRate).toBeLessThan(s.notRemindedRate);
  });

  it('shows longer lead times are riskier than short ones', () => {
    expect(s.buckets[3].rate).toBeGreaterThan(s.buckets[0].rate);
  });

  it('accounts for every appointment', () => {
    expect(s.buckets.reduce((a, b) => a + b.n, 0)).toBe(s.total);
  });
});
