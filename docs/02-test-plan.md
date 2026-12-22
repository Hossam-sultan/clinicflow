# Test plan and defect log — ClinicFlow

## Strategy
| Layer | What it checks | Tool |
| --- | --- | --- |
| Unit — availability | working days, breaks, buffer, lead time, clashes | vitest |
| Unit — booking | phone formats, name validation, double booking, unique codes | vitest |
| Unit — reminders | 48h/3h generation, skip when too late, due-only queue | vitest |
| Unit — analysis | no-show rate, reminder effect, lead-time gradient | vitest |
| Build | type check and production build | next build |
| Manual | booking flow end to end, reception status changes, insights render | browser |

Run: `npm test` (13 tests), `npm run build`.

## Exit criteria
All tests green, production build clean, and a real booking completed in the browser producing a reference code.

## Defect log
| # | Severity | Title | Steps | Expected | Actual | State |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | High | Today shows an empty slot list after closing time | Open the booking page after 18:00 | First day with availability is shown | Today selected, "no free slots" shown | Fixed — page now opens on the first day that has a slot |
| 2 | Medium | Doctor list ignored the chosen treatment | Choose "Root canal" | Only dentists who perform it are offered | Default dentist could not perform the treatment | Fixed — default dentist is derived from the treatment |
| 3 | Low | Slot grid showed times without the buffer | Book two appointments back to back | Second slot starts after the buffer | Slots were spaced by treatment length only | Fixed — step is treatment + buffer |

## What is not covered
Concurrency (two tabs submitting the same slot at the same instant), timezone changes for a clinic outside Cairo, and the WhatsApp delivery itself. The first is a known limitation of the in-memory store and is listed in the brief as v2 work.
