# Product brief — ClinicFlow

**One line:** online booking for a dental clinic that only offers slots which are genuinely free, and that chases the bookings most likely to be missed.

## The problem
A two-chair practice in Cairo books by phone and WhatsApp. Reception cannot see a dentist's real free time without calling across the corridor, so double bookings happen and slots sit empty. The expensive failure is the no-show: a booked chair, a prepared surgery, and nobody arrives.

## Users
- **Patient** — books from a phone, wants a time that is real and a reminder they can trust.
- **Reception** — needs today's list, a fast way to mark arrivals and no-shows, and visibility of what is queued to go out.
- **Practice owner** — needs to know which appointments are worth chasing and what the missed ones cost.

## User stories and acceptance criteria
**US-1 Booking shows only real availability**
- Slots come from each dentist's working days, start and end times, break and per-appointment buffer.
- A slot already booked for that dentist is never offered.
- A slot inside the 2-hour lead time is never offered.
- A treatment the dentist does not perform is never offered.

**US-2 A booking cannot double-book a chair**
- Two patients submitting the same slot: the second gets a clear error and the slot list refreshes.
- The patient receives a reference code and a confirmation with the treatment, dentist, time and price.

**US-3 Reminders are queued automatically**
- Every new booking gets a 48-hour and a 3-hour reminder.
- A booking made inside 48 hours does not get a stale 48-hour reminder; it is marked skipped.
- Cancelling an appointment cancels its pending reminders.
- Reception can see what is due now.

**US-4 The no-show analysis drives the reminder policy**
- The insights page shows no-show rate by lead time and by hour, with the reminded versus not-reminded comparison.
- The policy in the product (48h + 3h) is traceable to those numbers, not to a hunch.

## Scope decisions
| Decision | Why |
| --- | --- |
| Reminders queued, not sent | Sending needs a WhatsApp Business account and a paid provider; the queue, timing and cancellation rules are the product logic worth showing. |
| In-memory store behind a small repository API | Keeps the demo dependency-free; swapping in Postgres is one file. Documented, not hidden. |
| No patient login | Booking is by phone number and reference code, which is how these clinics actually work. |
| Two-hour lead time | Long enough for the surgery to prepare, short enough not to waste same-day gaps. |

## Not in v1
Recurring appointments, insurance, payments, multi-branch, and SMS fallback when WhatsApp fails.
