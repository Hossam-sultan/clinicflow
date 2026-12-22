import BookingClient from './book/BookingClient';
import { DOCTORS, SERVICES } from '@/lib/catalog';
import { nextDays } from '@/lib/availability';

export default function Page() {
  const days = nextDays(new Date(), 14);
  return <BookingClient services={SERVICES} doctors={DOCTORS} days={days} />;
}
