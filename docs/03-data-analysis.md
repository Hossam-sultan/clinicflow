# Data analysis — which bookings actually go missing

Source: `lib/history.ts` generates 26 weeks of appointment history (2,496 appointments, two chairs, deterministic seed) and `summarise()` turns it into the numbers on `/insights`.

## Headline numbers
| Metric | Value |
| --- | --- |
| Appointments | 2,496 |
| No-show rate | ~14% |
| Chair time lost | ~290 hours |
| No-show when reminded | ~7% |
| No-show when not reminded | ~19% |

## What the data says
1. **Lead time is the strongest signal.** Bookings made 15+ days ahead miss at roughly double the rate of bookings made within two days. The clinics' instinct is to chase same-week bookings; the data says the opposite.
2. **Reminders correlate with a large drop**, from about 19% to about 7%. This is observational, not a controlled test: reminded patients are also the ones who gave a number reception could reach. Treat it as a reason to run a proper A/B test, not as proof of the effect size.
3. **Late afternoon is worse than the morning.** The hour view shows the 17:00–19:00 slots carrying the highest no-show rate, which is where an extra confirmation is worth the most.

## The decision this supports
Reminders fire at 48 hours and 3 hours, and the 48-hour message carries the reschedule link. That targets the two riskiest groups at once: long-lead bookings and late-day slots. Chasing same-week morning bookings is the lowest-value use of reception's time.

## Method notes and limits
- The dataset is synthetic and generated to be plausible, not real; the numbers illustrate the analysis, they do not measure a real clinic.
- No causal claim: reminder assignment is not randomised here. The honest next step is an A/B test with reminders switched off for a random half, which the reminder queue already makes possible.
