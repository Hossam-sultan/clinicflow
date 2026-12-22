import { bookAppointment } from './actions';
import { DOCTORS, SERVICES, doctorById, serviceById } from '@/lib/catalog';
import { nextDays, slotsForDay } from '@/lib/availability';
import { listAppointments } from '@/lib/store';
import { formatDay, formatTime } from '@/lib/time';

type Params = { doctor?: string; service?: string; day?: string; slot?: string; error?: string };

export default async function Page({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const serviceId = sp.service && serviceById(sp.service) ? sp.service : 'checkup';
  const service = serviceById(serviceId)!;
  const doctorId = sp.doctor && doctorById(sp.doctor) ? sp.doctor : DOCTORS.find((d) => d.services.includes(serviceId))!.id;
  const doctor = doctorById(doctorId)!;
  const now = new Date();
  const days = nextDays(now, 14);
  const appointments = listAppointments();
  const explicitDay = sp.day && days.includes(sp.day) ? sp.day : null;
  let day = explicitDay ?? days[0];
  if (!explicitDay) {
    const firstOpen = days.find((d) => slotsForDay({ doctor, service, day: d, appointments, now }).length > 0);
    if (firstOpen) day = firstOpen;
  }
  const slots = slotsForDay({ doctor, service, day, appointments, now });
  const chosen = slots.find((s) => s.startISO === sp.slot);
  const link = (patch: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    q.set('service', serviceId); q.set('doctor', doctorId); q.set('day', day);
    for (const [k, v] of Object.entries(patch)) { if (v === undefined) q.delete(k); else q.set(k, v); }
    return `/?${q.toString()}`;
  };

  return (
    <div style={{ paddingTop: 34 }}>
      <h1>Book a dental appointment</h1>
      <p className="lede">Pick a treatment, choose a dentist, and take a slot that is genuinely free — the list is built from each doctor&apos;s own hours, breaks and booked appointments.</p>

      <div className="steps">
        <div className="step"><b>1 · Treatment</b>{service.name} · {service.minutes} min</div>
        <div className="step"><b>2 · Dentist</b>{doctor.name} · {doctor.title}</div>
        <div className="step"><b>3 · Time</b>{chosen ? `${formatDay(chosen.startISO)} at ${formatTime(chosen.startISO)}` : 'Choose a slot below'}</div>
      </div>

      {sp.error ? <div className="err">{sp.error}</div> : null}

      <div className="card">
        <h2>Treatment</h2>
        <div className="chips">
          {SERVICES.map((s) => (
            <a key={s.id} className="chip" data-active={s.id === serviceId} href={`/?service=${s.id}&day=${day}`}>
              {s.name}<small>{s.minutes} min · EGP {s.price}</small>
            </a>
          ))}
        </div>

        <h2>Dentist</h2>
        <div className="chips">
          {DOCTORS.filter((d) => d.services.includes(serviceId)).map((d) => (
            <a key={d.id} className="chip" data-active={d.id === doctorId} href={link({ doctor: d.id, slot: undefined })}>
              {d.name}<small>{d.title}</small>
            </a>
          ))}
        </div>

        <h2>Day</h2>
        <div className="chips">
          {days.map((d) => (
            <a key={d} className="chip" data-active={d === day} href={link({ day: d, slot: undefined })}>
              {formatDay(`${d}T09:00:00+02:00`)}<small>{d === days[0] ? 'today' : ''}</small>
            </a>
          ))}
        </div>

        <h2>Available times</h2>
        {slots.length === 0 ? (
          <p className="empty">No free slots for {doctor.name} on this day. Try another day or another dentist.</p>
        ) : (
          <div className="slots">
            {slots.map((s) => (
              <a key={s.startISO} className="slot" data-active={s.startISO === sp.slot} href={link({ slot: s.startISO })}>{s.label}</a>
            ))}
          </div>
        )}
      </div>

      {chosen ? (
        <div className="card" style={{ marginTop: 16 }}>
          <h2>Your details</h2>
          <p className="note">Booking {service.name} with {doctor.name} on {formatDay(chosen.startISO)} at {formatTime(chosen.startISO)}.</p>
          <form action={bookAppointment}>
            <input type="hidden" name="service" value={serviceId} />
            <input type="hidden" name="doctor" value={doctorId} />
            <input type="hidden" name="day" value={day} />
            <input type="hidden" name="startISO" value={chosen.startISO} />
            <input type="hidden" name="endISO" value={chosen.endISO} />
            <label htmlFor="name">Patient name</label>
            <input id="name" name="name" placeholder="Full name as it should appear on the file" required />
            <label htmlFor="phone">Mobile number</label>
            <input id="phone" name="phone" placeholder="01012345678" inputMode="tel" required />
            <button className="primary" type="submit">Confirm booking</button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
