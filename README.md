# ClinicFlow — dental clinic booking with patient reminders

**Online booking that only offers slots a dentist can actually take, plus a reminder queue aimed at the bookings most likely to be missed.**

| Discipline | Where it is | What it shows |
| --- | --- | --- |
| **Software engineering** | `app/`, `lib/` | Next.js 15 + TypeScript: availability engine, booking rules, reminder queue, reception workflow, analysis page. Server actions, no client-side state library. |
| **Software testing** | `tests/engine.test.ts`, `docs/02-test-plan.md` | 13 vitest tests across availability, booking, reminders and analysis, plus a written test plan and a defect log with three real bugs found and fixed while building. |
| **Product ownership** | `docs/01-product-brief.md` | Users, four user stories with acceptance criteria, scope decisions with reasoning, and an explicit not-in-v1 list. |
| **Data analysis** | `docs/03-data-analysis.md`, `app/insights` | No-show rate by lead time and hour, reminded versus not, chair time lost, and the decision it supports — with the causal limits stated. |

## Run it
```bash
npm install
npm test        # 13 tests
npm run dev     # http://localhost:3000
npm run build
```

## How availability is computed
Each dentist has working days, a start and end time, a break and a per-appointment buffer. A slot exists only if it fits before the end of the shift, does not overlap the break, does not clash with a booked appointment, and is at least two hours away. Nothing is stored as "free" — it is derived, so it cannot go stale.

## Pages
- `/` book: treatment → dentist → day → slot → patient details.
- `/confirmed?code=…` confirmation with the reminder plan.
- `/reception` today's list, status changes, reminder queue.
- `/insights` the no-show analysis.

Built by Hossam Sultan.
