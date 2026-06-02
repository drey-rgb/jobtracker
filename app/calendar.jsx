/* JobTracker — Calendar view (interviews) */
const { useState } = React;

const DOW = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

function iso(y, m, d) { return y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + d).slice(-2); }

function collectEvents(cands) {
  const evs = [];
  cands.forEach(c => (c.interviews || []).forEach(iv => {
    evs.push({ ...iv, candId: c.id, company: c.company, role: c.role, color: c.color, initial: c.initial });
  }));
  return evs;
}

function Calendar({ cands, onOpen }) {
  const today = new Date();
  const todayIso = iso(today.getFullYear(), today.getMonth(), today.getDate());
  const [view, setView] = useState({ y: today.getFullYear(), m: today.getMonth() });

  const events = collectEvents(cands);
  const evByDay = {};
  events.forEach(e => { (evByDay[e.date] = evByDay[e.date] || []).push(e); });

  // build 6-week grid (Monday start)
  const first = new Date(view.y, view.m, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(view.y, view.m, 1 - startOffset + i);
    cells.push(d);
  }

  function shift(delta) {
    let m = view.m + delta, y = view.y;
    if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
    setView({ y, m });
  }

  // upcoming (>= today), sorted
  const upcoming = events
    .filter(e => e.date >= todayIso)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  function relWhen(dateStr) {
    const days = Math.round((new Date(dateStr) - new Date(todayIso)) / 86400000);
    if (days === 0) return "Aujourd'hui";
    if (days === 1) return 'Demain';
    if (days < 7) return 'Dans ' + days + ' jours';
    return 'Le ' + fmtDate(dateStr);
  }

  return (
    <div className="content-inner" style={{ maxWidth: 1180 }}>
      <div className="page-head">
        <div>
          <h2>Calendrier des entretiens</h2>
          <p className="sub">{upcoming.length ? upcoming.length + ' entretien' + (upcoming.length > 1 ? 's' : '') + ' à venir.' : 'Aucun entretien planifié pour le moment.'}</p>
        </div>
      </div>

      <div className="cal-layout">
        {/* Calendar grid */}
        <div className="card">
          <div className="cal-head">
            <h3>{MONTHS[view.m]} {view.y}</h3>
            <div className="cal-nav">
              <button onClick={() => shift(-1)} title="Mois précédent"><Icon name="chevRight" size={16} style={{ transform: 'rotate(180deg)' }} /></button>
              <button className="btn btn-subtle btn-sm" style={{ height: 34 }} onClick={() => setView({ y: today.getFullYear(), m: today.getMonth() })}>Aujourd'hui</button>
              <button onClick={() => shift(1)} title="Mois suivant"><Icon name="chevRight" size={16} /></button>
            </div>
          </div>
          <div className="cal-grid">
            <div className="cal-dow">{DOW.map(d => <span key={d}>{d}</span>)}</div>
            <div className="cal-days">
              {cells.map((d, i) => {
                const dIso = iso(d.getFullYear(), d.getMonth(), d.getDate());
                const inMonth = d.getMonth() === view.m;
                const dayEvents = evByDay[dIso] || [];
                return (
                  <div key={i} className={'cal-cell' + (inMonth ? '' : ' other') + (dIso === todayIso ? ' today' : '') + (dayEvents.length ? ' has' : '')}>
                    <span className="dnum">{d.getDate()}</span>
                    {dayEvents.map((e, j) => {
                      const st = JT.statusById(e.type);
                      return (
                        <div key={j} className="cal-ev" style={{ background: st.bg, color: st.fg }} onClick={() => onOpen(e.candId)} title={e.company + ' — ' + st.label}>
                          <span className="t">{e.time}</span><b>{e.company}</b>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="cal-legend">
            <span><span className="d" style={{ background: '#F59E0B' }}></span>Entretien RH</span>
            <span><span className="d" style={{ background: '#A855F7' }}></span>Entretien technique</span>
            <span><span className="d" style={{ background: '#6366F1' }}></span>Entretien final</span>
          </div>
        </div>

        {/* Upcoming panel */}
        <div className="card up-card">
          <div className="card-head"><h3>Prochains entretiens</h3></div>
          {upcoming.length === 0 ? (
            <EmptyState icon="calendar" title="Pas encore d'entretiens" text="Continue à postuler ! Tes entretiens planifiés apparaîtront ici." />
          ) : upcoming.map((e, i) => {
            const st = JT.statusById(e.type);
            const dt = new Date(e.date);
            return (
              <div className="up-item" key={i} onClick={() => onOpen(e.candId)}>
                <div className="up-date">
                  <div className="m">{MONTHS[dt.getMonth()].slice(0, 3)}</div>
                  <div className="d">{dt.getDate()}</div>
                </div>
                <div className="up-info">
                  <b>{e.company}</b>
                  <div className="meta">{e.role}</div>
                  <div className="when"><Icon name="calendar" size={13} /> {relWhen(e.date)} · {e.time} · <span style={{ color: st.fg }}>{st.label}</span></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
window.Calendar = Calendar;
