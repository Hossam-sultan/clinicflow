import Link from 'next/link';
import { buildHistory, summarise } from '@/lib/history';

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const money = (n: number) => `EGP ${n.toLocaleString('en-GB')}`;

export default async function Insights({ searchParams }: { searchParams: Promise<{ weeks?: string }> }) {
  const sp = await searchParams;
  const weeks = Number(sp.weeks) === 52 ? 52 : Number(sp.weeks) === 12 ? 12 : 26;
  const s = summarise(buildHistory(weeks));
  const maxRate = Math.max(...s.buckets.map((b) => b.rate));
  const maxHour = Math.max(...s.byHour.map((x) => x.rate), 0.01);
  const maxService = Math.max(...s.byService.map((x) => x.revenue), 1);
  const link = (w: number) => `/insights?weeks=${w}`;

  return (
    <div style={{ paddingTop: 34 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
        <h1 style={{ marginBottom: 4 }}>Clinic dashboard</h1>
        <span style={{ background: '#0f766e', color: '#fff', borderRadius: 999, padding: '4px 10px', fontSize: 11, letterSpacing: '.08em', textTransform: 'uppercase' }}>Sample data</span>
      </div>
      <p className="lede">{s.total.toLocaleString('en-GB')} appointments across two chairs over the last {weeks} weeks. The question is not how many people miss appointments — it is which bookings are worth chasing.</p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        {[12, 26, 52].map((w) => (
          <Link key={w} className="chip" data-active={w === weeks} href={link(w)}>{w} weeks</Link>
        ))}
        <Link className="chip" href="/insights/export">Export CSV</Link>
      </div>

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
        <h2>Revenue by treatment (attended appointments)</h2>
        <div className="bars">
          {s.byService.map((x) => (
            <div className="bar-row" key={x.id}>
              <span>{x.id}</span>
              <div className="bar"><i style={{ width: `${(x.revenue / maxService) * 100}%` }} /></div>
              <span>{money(x.revenue)}</span>
            </div>
          ))}
        </div>
        <p className="note">Crowns carry the revenue despite being the least frequent booking, which is why a no-show on a crown costs far more than one on a check-up.</p>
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
