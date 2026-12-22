import { cookies } from 'next/headers';
import { listAppointments } from '@/lib/store';
import { doctorById, serviceById } from '@/lib/catalog';
import { formatDay, formatTime } from '@/lib/time';

export default async function Confirmed({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code } = await searchParams;
  let appointment = listAppointments().find((a) => a.code === code);
  if (!appointment) {
    const raw = (await cookies()).get('lastBooking')?.value;
    if (raw) {
      try {
        const saved = JSON.parse(raw);
        if (saved.code === code) appointment = saved;
      } catch { /* ignore a malformed cookie */ }
    }
  }
  if (!appointment) {
    return <div style={{ paddingTop: 34 }}><h1>Booking not found</h1><p className="lede">Check the code in your message, or book again from the home page.</p></div>;
  }
  const doctor = doctorById(appointment.doctorId)!;
  const service = serviceById(appointment.serviceId)!;
  return (
    <div style={{ paddingTop: 34, maxWidth: 680 }}>
      <h1>You&apos;re booked.</h1>
      <p className="lede">Your reference is <b>{appointment.code}</b>. Show it at reception.</p>
      <div className="card">
        <table><tbody>
          <tr><th>Patient</th><td>{appointment.patientName}</td></tr>
          <tr><th>Treatment</th><td>{service.name} · {service.minutes} minutes · EGP {service.price}</td></tr>
          <tr><th>Dentist</th><td>{doctor.name} — {doctor.title}</td></tr>
          <tr><th>When</th><td>{formatDay(appointment.startISO)} at {formatTime(appointment.startISO)}</td></tr>
        </tbody></table>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h2>Reminders</h2>
        <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--body)', fontSize: 14.5 }}>
          {appointment.reminders.map((r) => (
            <li key={r.id}>
              {r.kind === '48h' ? '48 hours before' : '3 hours before'} — {r.status === 'skipped' ? 'not needed for this booking' : `WhatsApp to ${appointment.phone}`}
            </li>
          ))}
        </ul>
        <p className="note">Reminders are queued automatically. Cancel at least 24 hours ahead so the slot can go to another patient.</p>
      </div>
    </div>
  );
}
