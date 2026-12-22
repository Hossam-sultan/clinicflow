import type { Doctor, Service } from './types';
export const SERVICES: Service[] = [
  { id: 'checkup', name: 'Check-up & cleaning', minutes: 30, price: 350, description: 'Examination, scaling and polish with a hygiene plan.' },
  { id: 'filling', name: 'Composite filling', minutes: 45, price: 700, description: 'Tooth-coloured filling for a cavity, single visit.' },
  { id: 'root-canal', name: 'Root canal (first visit)', minutes: 60, price: 1800, description: 'Cleaning and shaping of the canal, temporary dressing.' },
  { id: 'extraction', name: 'Extraction', minutes: 45, price: 900, description: 'Simple extraction with local anaesthetic and aftercare.' },
  { id: 'crown', name: 'Crown fitting', minutes: 60, price: 3200, description: 'Preparation, impression and fitting of a ceramic crown.' },
];
export const DOCTORS: Doctor[] = [
  { id: 'dr-hana', name: 'Dr. Hana Farouk', title: 'General dentistry', services: ['checkup', 'filling', 'extraction'], workdays: [0, 1, 2, 3, 4], startMinute: 600, endMinute: 1080, breakStart: 780, breakEnd: 840, bufferMinutes: 10 },
  { id: 'dr-karim', name: 'Dr. Karim Adel', title: 'Endodontics', services: ['root-canal', 'crown', 'checkup'], workdays: [1, 3, 5], startMinute: 720, endMinute: 1200, breakStart: 900, breakEnd: 930, bufferMinutes: 15 },
  { id: 'dr-salma', name: 'Dr. Salma Nabil', title: 'Restorative dentistry', services: ['checkup', 'crown', 'filling'], workdays: [0, 2, 4, 6], startMinute: 540, endMinute: 900, breakStart: 720, breakEnd: 765, bufferMinutes: 10 },
];
export const serviceById = (id: string) => SERVICES.find((s) => s.id === id);
export const doctorById = (id: string) => DOCTORS.find((d) => d.id === id);
