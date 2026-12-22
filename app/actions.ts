'use server';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createBooking, setStatus } from '@/lib/store';

export async function bookAppointment(formData: FormData) {
  const result = createBooking({
    patientName: String(formData.get('name') || ''),
    phone: String(formData.get('phone') || ''),
    serviceId: String(formData.get('service') || ''),
    doctorId: String(formData.get('doctor') || ''),
    startISO: String(formData.get('startISO') || ''),
    endISO: String(formData.get('endISO') || ''),
    now: new Date(),
  });
  if (!result.ok) {
    const params = new URLSearchParams({
      doctor: String(formData.get('doctor') || ''),
      service: String(formData.get('service') || ''),
      day: String(formData.get('day') || ''),
      error: result.errors.join(' '),
    });
    redirect(`/?${params.toString()}`);
  }
  const jar = await cookies();
  jar.set('lastBooking', JSON.stringify({
    code: result.appointment.code,
    patientName: result.appointment.patientName,
    phone: result.appointment.phone,
    serviceId: result.appointment.serviceId,
    doctorId: result.appointment.doctorId,
    startISO: result.appointment.startISO,
    reminders: result.appointment.reminders,
  }), { httpOnly: true, sameSite: 'lax', maxAge: 3600, path: '/' });
  redirect(`/confirmed?code=${result.appointment.code}`);
}

export async function updateStatus(formData: FormData) {
  setStatus(String(formData.get('id')), String(formData.get('status')) as 'arrived' | 'no_show' | 'completed' | 'cancelled');
  redirect('/reception');
}
