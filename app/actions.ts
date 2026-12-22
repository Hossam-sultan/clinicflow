'use server';
import { redirect } from 'next/navigation';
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
  redirect(`/confirmed?code=${result.appointment.code}`);
}

export async function updateStatus(formData: FormData) {
  setStatus(String(formData.get('id')), String(formData.get('status')) as 'arrived' | 'no_show' | 'completed' | 'cancelled');
  redirect('/reception');
}
