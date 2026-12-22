import { buildHistory, summarise } from '@/lib/history';

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

export default function Insights() {
  const s = summarise(buildHistory());
  const maxRate = Math.max(...s.buckets.map((b) => b.rate));
  const maxHour = Math.max(...s.byHour.map((x) => x.rate), 0.01);
  return (
    <div style={{ paddingTop: 34 }}>
      <h1>What the last six months say</h1>
      <p className="lede">{s.total.toLocaleString('en-GB')} appointments across two chairs. The question is not how many people miss appointments — it is which bookings are worth chasing.</p>
      <div className="kpis">
        <div className="kpi"><b>{pct(s.rate)}</b><span>no-show rate</span></div>
        <div className="kpi"><b>{Math.round(s.lostHours)}h</b><span>chair time lost</span></div>
        <div className="kpi"><b>{pct(s.remindedRate)}</b><span>no-show when reminded</span></div>
        <div className="kpi"><b>{pct(s.notRemindedRate)}</b><span>no-show when not</span></div>
      </div>
      <div className="card">
        <h2>No-show rate by how far ahead the booking was made</h2>
        <div className="bars">
          {s.buckets.map((b) => (
            <div className="bar-row" key={b.label}>
              <span>{b.label}</span>
              <div className="bar"><i style={{ width: `${(b.rate / maxRate) * 100}%` }} /></div>
              <span>{pct(b.rate)}</span>
            </div>
          ))}
        </div>
        <p className="note">Bookings made more than two weeks ahead are the riskiest, and they are the ones nobody thinks to confirm.</p>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h2>No-show rate by appointment hour</h2>
        <div className="bars">
          {s.byHour.map((h) => (
            <div className="bar-row" key={h.label}>
              <span>{h.label}</span>
              <div className="bar"><i style={{ width: `${(h.rate / maxHour) * 100}%` }} /></div>
              <span>{pct(h.rate)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h2>The decision this supports</h2>
        <p style={{ color: 'var(--body)', margin: 0 }}>
          Reminded bookings miss at {pct(s.remindedRate)} against {pct(s.notRemindedRate)} for the rest, and the 15+ day bookings are the worst group.
          The reminder queue therefore fires at 48 hours and again at 3 hours, and the 48-hour message carries the reschedule link: that is where the
          recovered chair time is, not in chasing same-week bookings that mostly turn up anyway.
        </p>
      </div>
    </div>
  );
}
