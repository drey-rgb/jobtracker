/* JobTracker — Dashboard view */
function Dashboard({ cands, onOpen, onNav, onAdd }) {
  const total = cands.length;
  const interviews = cands.filter(c => c.history.some(h => JT.INTERVIEW_STATUSES.includes(h.s))).length;
  const refus = cands.filter(c => c.status === 'refusee').length;
  const acceptees = cands.filter(c => c.status === 'acceptee').length;

  // weekly series from history events
  const weeks = 6;
  const buckets = new Array(weeks).fill(0);
  const labels = [];
  const now = Date.now();
  for (let i = 0; i < weeks; i++) {
    const d = new Date(now - (weeks - 1 - i) * 7 * 86400000);
    labels.push(('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2));
  }
  cands.forEach(c => c.history.forEach(h => {
    const diff = Math.floor((now - new Date(h.d).getTime()) / (7 * 86400000));
    if (diff >= 0 && diff < weeks) buckets[weeks - 1 - diff]++;
  }));
  const maxB = Math.max(1, ...buckets);

  const recent = [...cands].sort((a, b) => (b.history[b.history.length - 1].d).localeCompare(a.history[a.history.length - 1].d)).slice(0, 5);

  const kpis = [
    { num: total, lbl: 'Candidatures', ic: 'briefcase', bg: 'var(--primary-soft)', fg: 'var(--primary-hover)', trend: '+3 cette semaine', tcolor: 'var(--success)' },
    { num: interviews, lbl: 'Entretiens obtenus', ic: 'calendar', bg: 'var(--accent-soft)', fg: 'var(--accent)', trend: interviews ? 'En bonne voie' : null, tcolor: 'var(--success)' },
    { num: refus, lbl: 'Refus reçus', ic: 'x', bg: 'var(--danger-soft)', fg: 'var(--danger)', trend: 'Ça fait partie du jeu', tcolor: 'var(--text-muted)' },
    { num: acceptees, lbl: 'Offres acceptées', ic: 'check', bg: 'var(--success-soft)', fg: 'var(--success)', trend: acceptees ? '🎉 Bravo !' : null, tcolor: 'var(--success)' }
  ];

  return (
    <div className="content-inner">
      <div className="page-head">
        <div>
          <h2>Bonjour {JT.user.name.split(' ')[0]} 👋</h2>
          <p className="sub">Voici où en est ta recherche d'alternance aujourd'hui.</p>
        </div>
        <div className="actions">
          <button className="btn btn-primary" onClick={onAdd}><Icon name="plus" size={17} stroke={2.4} /> Ajouter une candidature</button>
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        {kpis.map((k, i) => (
          <div className="kpi-card" key={i}>
            <div className="top">
              <div className="ic" style={{ background: k.bg, color: k.fg }}><Icon name={k.ic} size={20} stroke={k.ic === 'check' || k.ic === 'x' ? 2.6 : 2} /></div>
              {k.trend && <span className="trend" style={{ color: k.tcolor, background: 'var(--surface)' }}>{k.trend}</span>}
            </div>
            <div className="num">{k.num}</div>
            <div className="lbl">{k.lbl}</div>
          </div>
        ))}
      </div>

      <div className="dash-2col">
        {/* Chart */}
        <div className="card">
          <div className="card-head">
            <h3>Évolution de ton activité</h3>
            <span className="muted" style={{ fontSize: 13 }}>6 dernières semaines</span>
          </div>
          <div className="chart">
            <div className="bars">
              {buckets.map((v, i) => (
                <div className="bg" key={i}>
                  <div className="col-track">
                    <div className="fill" data-v={v + ' évén.'} style={{ height: (v / maxB * 100) + '%', minHeight: 4 }}></div>
                  </div>
                  <span className="xlbl">{labels[i]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Roadmap */}
        <div className="roadmap">
          <span className="tag">Bientôt disponible</span>
          <h3>Encore plus d'IA pour t'accompagner</h3>
          <div className="rl"><Icon name="doc" size={17} /> Générateur de lettres de motivation <span className="soon">Bientôt</span></div>
          <div className="rl"><Icon name="mic" size={17} /> Préparation aux entretiens <span className="soon">Bientôt</span></div>
          <div className="rl"><Icon name="cv" size={17} /> Analyse de CV <span className="soon">Bientôt</span></div>
        </div>
      </div>

      {/* Recent */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-head">
          <h3>Dernières candidatures</h3>
          <span className="link" onClick={() => onNav('liste')}>Tout voir →</span>
        </div>
        {recent.length === 0 ? (
          <EmptyState icon="briefcase" title="Aucune candidature encore" text="Lance-toi, c'est le premier pas qui compte." action={<button className="btn btn-primary" onClick={onAdd}><Icon name="plus" size={16} /> Ajouter ma première candidature</button>} />
        ) : recent.map(c => (
          <div className="recent-row" key={c.id} onClick={() => onOpen(c.id)}>
            <CoChip c={c} />
            <div className="info">
              <b>{c.company}</b>
              <span>{c.role} · {c.location}</span>
            </div>
            <StatusBadge status={c.status} />
            <span className="date">{relDate(c.history[c.history.length - 1].d)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
window.Dashboard = Dashboard;
