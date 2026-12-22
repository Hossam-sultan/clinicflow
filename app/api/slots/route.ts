import { NextRequest, NextResponse } from 'next/server';
import { doctorById, serviceById } from '@/lib/catalog';
import { slotsForDay } from '@/lib/availability';
import { listAppointments } from '@/lib/store';

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const doctor = doctorById(p.get('doctor') ?? '');
  const service = serviceById(p.get('service') ?? '');
  const day = p.get('day') ?? '';
  if (!doctor || !service || !/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return NextResponse.json({ error: 'bad parameters' }, { status: 400 });
  }
  const slots = slotsForDay({ doctor, service, day, appointments: listAppointments(), now: new Date() });
  return NextResponse.json({ slots, day, doctor: doctor.id, service: service.id });
}
