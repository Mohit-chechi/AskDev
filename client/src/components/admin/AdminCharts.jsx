import React, { useId, useState } from 'react';
import './admin.css';

const number = (value) => Number(value || 0).toLocaleString();
const dateLabel = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export function ActivityChart({ rows = [], mode = 'activity' }) {
  const gradientId = useId().replace(/:/g, '');
  const [hover, setHover] = useState(null);
  const signup = mode === 'signups';
  const values = rows.map((r) => signup ? r.signups : r.posts);
  const secondary = rows.map((r) => r.answers + r.comments);
  const max = Math.max(4, ...values, ...(signup ? [] : secondary));
  const ceiling = Math.ceil(max / 4) * 4;
  const width = 720, height = 230, left = 32, right = 12, top = 20, bottom = 34;
  const x = (i) => left + i * (width - left - right) / Math.max(1, rows.length - 1);
  const y = (v) => height - bottom - v / ceiling * (height - top - bottom);
  const line = (series) => series.map((v, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(v)}`).join(' ');
  const indices = [...new Set(Array.from({ length: Math.min(7, rows.length) }, (_, i) => Math.round(i * (rows.length - 1) / Math.max(1, Math.min(7, rows.length) - 1))))];
  const active = hover == null ? null : rows[hover];
  return <div className="ad-chart">
    <div className="ad-chart-readout" aria-live="polite">
      {active ? <><strong>{dateLabel(active.date)}</strong><span>{signup ? `${number(active.signups)} new accounts` : `${number(active.posts)} posts · ${number(active.answers + active.comments)} replies & comments`}</span></> : <span>Hover over the chart to inspect a day</span>}
    </div>
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={signup ? 'Daily account registrations' : 'Daily posts, answers, and comments'} onMouseLeave={() => setHover(null)} onMouseMove={(e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const pixel = (e.clientX - rect.left) * width / rect.width;
      setHover(Math.max(0, Math.min(rows.length - 1, Math.round((pixel - left) / (width - left - right) * (rows.length - 1)))));
    }}>
      <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity=".22" /><stop offset="100%" stopColor="#10b981" stopOpacity="0" /></linearGradient></defs>
      {[0, 1, 2, 3, 4].map((i) => <g key={i}><line x1={left} x2={width - right} y1={y(i * ceiling / 4)} y2={y(i * ceiling / 4)} className="ad-grid-line" strokeDasharray="4 5" /><text x={left - 10} y={y(i * ceiling / 4) + 4} textAnchor="end" className="ad-axis">{i * ceiling / 4}</text></g>)}
      {rows.length > 0 && <><path d={`${line(values)} L ${x(rows.length - 1)} ${y(0)} L ${x(0)} ${y(0)} Z`} fill={`url(#${gradientId})`} /><path d={line(values)} fill="none" stroke="#059669" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {!signup && <path d={line(secondary)} fill="none" stroke="#818cf8" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}</>}
      {indices.map((i) => <text key={i} x={x(i)} y={height - 9} textAnchor={i === 0 ? 'start' : i === rows.length - 1 ? 'end' : 'middle'} className="ad-axis">{dateLabel(rows[i].date)}</text>)}
      {active && <g><line x1={x(hover)} x2={x(hover)} y1={top} y2={y(0)} stroke="#94a3b8" strokeDasharray="3 4" /><circle cx={x(hover)} cy={y(values[hover])} r="5" fill="#059669" stroke="white" strokeWidth="3" /></g>}
    </svg>
    <div className="ad-legend"><span><i style={{ background: '#059669' }} />{signup ? 'New accounts' : 'Posts'}</span>{!signup && <span><i style={{ background: '#818cf8' }} />Answers & comments</span>}<span className="ad-muted">Daily · IST</span></div>
    <details className="ad-chart-data"><summary>View chart data</summary><div className="ad-table-scroll"><table><thead><tr><th>Date</th><th>Posts</th><th>Answers</th><th>Comments</th><th>Signups</th></tr></thead><tbody>{rows.map((r) => <tr key={r.date}><td>{r.date}</td><td>{r.posts}</td><td>{r.answers}</td><td>{r.comments}</td><td>{r.signups}</td></tr>)}</tbody></table></div></details>
  </div>;
}

const PALETTE = ['#10b981', '#6366f1', '#f59e0b', '#38bdf8', '#ec4899', '#a78bfa', '#94a3b8', '#f97316'];
export function PostMix({ rows = [] }) {
  const total = rows.reduce((n, r) => n + r.count, 0);
  let offset = 0;
  return <div className="ad-mix">
    <div className="ad-donut"><svg viewBox="0 0 160 160" role="img" aria-label={`Post types: ${rows.map((r) => `${r.name} ${r.count}`).join(', ') || 'No posts'}`}>
      <circle cx="80" cy="80" r="61" fill="none" className="ad-donut-track" strokeWidth="17" />
      {rows.map((r, i) => { const start = offset; offset += total ? r.count / total * 100 : 0; return <circle key={r.name} cx="80" cy="80" r="61" pathLength="100" fill="none" stroke={PALETTE[i % PALETTE.length]} strokeWidth="17" strokeDasharray={`${total ? r.count / total * 100 : 0} 100`} strokeDashoffset={-start} transform="rotate(-90 80 80)"><title>{r.name}: {r.count}</title></circle>; })}
    </svg><div><strong>{number(total)}</strong><span>posts in range</span></div></div>
    <div className="ad-mix-list">{rows.length ? rows.map((r, i) => <div key={r.name}><span><i style={{ background: PALETTE[i % PALETTE.length] }} />{r.name}</span><strong>{number(r.count)} <small>{Math.round(r.count / total * 100)}%</small></strong></div>) : <p className="ad-muted">No posts in this period.</p>}</div>
  </div>;
}

export function HourChart({ rows = [] }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  const peak = rows.reduce((best, row) => row.count > best.count ? row : best, { hour: 0, count: 0 });
  return <div>
    <div className="ad-hour-bars" role="img" aria-label={`Activity by hour in India Standard Time. ${peak.count ? `Busiest hour: ${peak.hour}:00, ${peak.count} posts, answers and comments.` : 'No activity in this period.'}`}>
      {rows.map((r) => <div key={r.hour} title={`${String(r.hour).padStart(2, '0')}:00 IST · ${r.count} contributions`}><div style={{ height: `${r.count / max * 100}%`, background: r.count && r.count === peak.count ? '#059669' : '#a7f3d0' }} /></div>)}
    </div><div className="ad-hour-axis"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div>
    <p className="ad-chart-note">{peak.count ? <>Most contributions at <strong>{String(peak.hour).padStart(2, '0')}:00–{String(peak.hour).padStart(2, '0')}:59 IST</strong> ({peak.count}).</> : 'No contributions in the selected period.'} Based on posting activity, not online presence.</p>
  </div>;
}
