import type { AppointmentStatus } from './types';

export type HistoryRow = { id: string; day: string; hour: number; leadDays: number; reminded: boolean; status: AppointmentStatus; minutes: number; service: string };

function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function buildHistory(weeks = 26, perWeek = 96, seed = 7): HistoryRow[] {
  const rand = rng(seed);
  const rows: HistoryRow[] = [];
  const start = Date.UTC(2026, 5, 1);
  for (let w = 0; w < weeks; w++) {
    for (let i = 0; i < perWeek; i++) {
      const dayIdx = Math.floor(rand() * 6);
      const day = new Date(start + (w * 7 + dayIdx) * 86400000).toISOString().slice(0, 10);
      const hour = 9 + Math.floor(rand() * 9);
      const leadDays = Math.min(21, Math.floor(Math.pow(rand(), 2) * 21));
      const reminded = rand() < 0.72;
      const baseNoShow = 0.1 + Math.min(0.22, leadDays * 0.016);
      const p = reminded ? baseNoShow * 0.55 : baseNoShow;
      const roll = rand();
      const status: AppointmentStatus = roll < p ? 'no_show' : 'completed';
      const services = ['checkup', 'filling', 'root-canal', 'extraction', 'crown'];
      const service = services[Math.floor(rand() * services.length)];
      const minutes = service === 'checkup' ? 30 : service === 'filling' || service === 'extraction' ? 45 : 60;
      rows.push({ id: `h_${w}_${i}`, day, hour, leadDays, reminded, status, minutes, service });
    }
  }
  return rows;
}

export function summarise(rows: HistoryRow[]) {
  const total = rows.length;
  const noShows = rows.filter((r) => r.status === 'no_show').length;
  const rate = (xs: HistoryRow[]) => (xs.length ? xs.filter((r) => r.status === 'no_show').length / xs.length : 0);
  const buckets = [
    { label: '0–2 days', test: (r: HistoryRow) => r.leadDays <= 2 },
    { label: '3–7 days', test: (r: HistoryRow) => r.leadDays >= 3 && r.leadDays <= 7 },
    { label: '8–14 days', test: (r: HistoryRow) => r.leadDays >= 8 && r.leadDays <= 14 },
    { label: '15+ days', test: (r: HistoryRow) => r.leadDays >= 15 },
  ].map((b) => ({ label: b.label, n: rows.filter(b.test).length, rate: rate(rows.filter(b.test)) }));
  const byHour = Array.from({ length: 9 }, (_, i) => 9 + i).map((h) => ({ label: `${String(h).padStart(2, '0')}:00`, n: rows.filter((r) => r.hour === h).length, rate: rate(rows.filter((r) => r.hour === h)) }));
  const reminded = rows.filter((r) => r.reminded);
  const notReminded = rows.filter((r) => !r.reminded);
  const chairMinutes = rows.reduce((s, r) => s + r.minutes, 0);
  const lostMinutes = rows.filter((r) => r.status === 'no_show').reduce((s, r) => s + r.minutes, 0);
  const prices: Record<string, number> = { checkup: 350, filling: 700, 'root-canal': 1800, extraction: 900, crown: 3200 };
  const byService = ['checkup', 'filling', 'root-canal', 'extraction', 'crown'].map((id) => {
    const rowsFor = rows.filter((r) => r.service === id && r.status !== 'no_show');
    return { id, n: rowsFor.length, revenue: rowsFor.length * (prices[id] ?? 0) };
  });
  return {
    total, noShows, rate: total ? noShows / total : 0, byService,
    remindedRate: rate(reminded), notRemindedRate: rate(notReminded),
    buckets, byHour,
    chairHours: chairMinutes / 60, lostHours: lostMinutes / 60,
    utilisation: 1 - lostMinutes / chairMinutes,
  };
}
