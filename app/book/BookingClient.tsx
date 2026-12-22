'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { bookAppointment } from '../actions';
import type { Doctor, Service, Slot } from '@/lib/types';

type Props = { services: Service[]; doctors: Doctor[]; days: string[] };

const dayLabel = (day: string) =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Africa/Cairo' }).format(new Date(`${day}T09:00:00+02:00`));

export default function BookingClient({ services, doctors, days }: Props) {
  const [serviceId, setServiceId] = useState(services[0].id);
  const eligible = useMemo(() => doctors.filter((d) => d.services.includes(serviceId)), [doctors, serviceId]);
  const [doctorId, setDoctorId] = useState(eligible[0]?.id ?? doctors[0].id);
  const [day, setDay] = useState(days[0]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [slot, setSlot] = useState<string | null>(null);

  useEffect(() => {
    if (!eligible.some((d) => d.id === doctorId)) setDoctorId(eligible[0]?.id ?? doctors[0].id);
  }, [eligible, doctorId, doctors]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetch(`/api/slots?doctor=${doctorId}&service=${serviceId}&day=${day}`)
      .then((r) => r.json())
      .then((data: { slots?: Slot[] }) => { if (alive) { setSlots(data.slots ?? []); setLoading(false); } })
      .catch(() => { if (alive) { setSlots([]); setLoading(false); } });
    return () => { alive = false; };
  }, [doctorId, serviceId, day]);

  const service = services.find((s) => s.id === serviceId)!;
  const doctor = doctors.find((d) => d.id === doctorId)!;
  const chosen = slots.find((s) => s.startISO === slot);

  const onService = useCallback((id: string) => { setServiceId(id); setSlot(null); }, []);
  const onDoctor = useCallback((id: string) => { setDoctorId(id); setSlot(null); }, []);
  const onDay = useCallback((d: string) => { setDay(d); setSlot(null); }, []);

  return (
    <div style={{ paddingTop: 34 }}>
      <h1>Book a dental appointment</h1>
      <p className="lede">Pick a treatment, choose a dentist, and take a slot that is genuinely free — the list is built from each doctor&apos;s own hours, breaks and booked appointments.</p>

      <div className="steps">
        <div className="step"><b>1 · Treatment</b>{service.name} · {service.minutes} min</div>
        <div className="step"><b>2 · Dentist</b>{doctor.name} · {doctor.title}</div>
        <div className="step"><b>3 · Time</b>{chosen ? `${dayLabel(day)} at ${chosen.label}` : 'Choose a slot below'}</div>
      </div>

      <div className="card">
        <h2>Treatment</h2>
        <div className="chips">
          {services.map((s) => (
            <button key={s.id} type="button" className="chip" data-active={s.id === serviceId} onClick={() => onService(s.id)}>
              {s.name}<small>{s.minutes} min · EGP {s.price}</small>
            </button>
          ))}
        </div>

        <h2>Dentist</h2>
        <div className="chips">
          {eligible.map((d) => (
            <button key={d.id} type="button" className="chip" data-active={d.id === doctorId} onClick={() => onDoctor(d.id)}>
              {d.name}<small>{d.title}</small>
            </button>
          ))}
        </div>

        <h2>Day</h2>
        <div className="chips">
          {days.map((d) => (
            <button key={d} type="button" className="chip" data-active={d === day} onClick={() => onDay(d)}>
              {dayLabel(d)}<small>{d === days[0] ? 'today' : ''}</small>
            </button>
          ))}
        </div>

        <h2>Available times</h2>
        {loading ? (
          <p className="empty">Loading times…</p>
        ) : slots.length === 0 ? (
          <p className="empty">No free slots for {doctor.name} on this day. Try another day or another dentist.</p>
        ) : (
          <div className="slots">
            {slots.map((s) => (
              <button key={s.startISO} type="button" className="slot" data-active={s.startISO === slot} onClick={() => setSlot(s.startISO)}>{s.label}</button>
            ))}
          </div>
        )}
      </div>

      {chosen ? (
        <div className="card" style={{ marginTop: 16 }}>
          <h2>Your details</h2>
          <p className="note">Booking {service.name} with {doctor.name} on {dayLabel(day)} at {chosen.label}.</p>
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
