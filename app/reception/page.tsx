import { updateStatus } from '../actions';
import { listAppointments } from '@/lib/store';
import { doctorById, serviceById } from '@/lib/catalog';
import { dueReminders } from '@/lib/reminders';
import { dayKey, formatTime } from '@/lib/time';

const LABEL: Record<string, string> = { booked: 'Booked', arrived: 'Arrived', completed: 'Completed', no_show: 'No-show', cancelled: 'Cancelled' };

export default async function Reception() {
  const now = new Date();
  const today = dayKey(now);
  const all = listAppointments();
  const todays = all.filter((a) => dayKey(new Date(a.startISO)) === today);
  const due = dueReminders(all, now);
  const pending = all.flatMap((a) => a.reminders).filter((r) => r.status === 'pending').length;
  return (
    <div style={{ paddingTop: 34 }}>
      <h1>Reception</h1>
      <p className="lede">Today&apos;s chair list, with the reminder queue behind it.</p>
      <div className="kpis">
        <div className="kpi"><b>{todays.length}</b><span>appointments today</span></div>
        <div className="kpi"><b>{todays.filter((a) => a.status === 'no_show').length}</b><span>marked no-show</span></div>
        <div className="kpi"><b>{due.length}</b><span>reminders due now</span></div>
        <div className="kpi"><b>{pending}</b><span>reminders queued</span></div>
      </div>
      <table>
        <thead><tr><th>Time</th><th>Patient</th><th>Treatment</th><th>Dentist</th><th>Status</th><th>Update</th></tr></thead>
        <tbody>
          {todays.map((a) => (
            <tr key={a.id}>
              <td style={{ fontVariantNumeric: 'tabular-nums' }}>{formatTime(a.startISO)}</td>
              <td>{a.patientName}<div style={{ color: 'var(--muted)', fontSize: 12.5 }}>{a.code} · {a.phone}</div></td>
              <td>{serviceById(a.serviceId)?.name}</td>
              <td>{doctorById(a.doctorId)?.name}</td>
              <td><span className={`badge b-${a.status}`}>{LABEL[a.status]}</span></td>
              <td>
                {(['arrived', 'completed', 'no_show', 'cancelled'] as const).map((s) => (
                  <form key={s} action={updateStatus} style={{ display: 'inline' }}>
                    <input type="hidden" name="id" value={a.id} />
                    <input type="hidden" name="status" value={s} />
                    <button className="ghost" type="submit">{LABEL[s]}</button>
                  </form>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="card" style={{ marginTop: 18 }}>
        <h2>Reminder queue</h2>
        {due.length === 0 ? <p className="note">Nothing due right now.</p> : (
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14.5, color: 'var(--body)' }}>
            {due.map((r) => {
              const a = all.find((x) => x.id === r.appointmentId);
              return <li key={r.id}>{a?.patientName} — {r.kind === '48h' ? '48h' : '3h'} reminder, was due {formatTime(r.sendAtISO)}</li>;
            })}
          </ul>
        )}
        <p className="note">In production these go out over WhatsApp Business API; the queue and its timing are the part that matters here.</p>
      </div>
    </div>
  );
}
