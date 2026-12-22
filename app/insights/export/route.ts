import { buildHistory } from '@/lib/history';

export function GET() {
  const rows = buildHistory();
  const header = 'id,day,hour,lead_days,reminded,status,minutes,service';
  const body = rows.map((r) => [r.id, r.day, r.hour, r.leadDays, r.reminded ? 1 : 0, r.status, r.minutes, r.service].join(',')).join('\n');
  return new Response(`${header}\n${body}\n`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="clinicflow-appointments.csv"',
    },
  });
}
