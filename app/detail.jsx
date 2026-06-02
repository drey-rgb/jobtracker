/* JobTracker — Candidate detail drawer + add/edit form */
const { useState, useEffect, useRef } = React;

function CandidateDetail({ cand, onClose, onEdit, onAI, onMove, onAddInterview, onRemoveInterview }) {
  const c = cand;
  const isInterview = JT.INTERVIEW_STATUSES.includes(c.status);
  const tl = [...c.history];
  const [ivDate, setIvDate] = useState('');
  const [ivTime, setIvTime] = useState('10:00');
  const [ivType, setIvType] = useState(isInterview ? c.status : 'rh');

  function addIv() {
    if (!ivDate) return;
    onAddInterview(c.id, { id: 'e' + Date.now(), date: ivDate, time: ivTime, type: ivType });
    setIvDate('');
  }
  const interviews = [...(c.interviews || [])].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  return (
    <Modal title="Détail de la candidature" onClose={onClose} drawer
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Fermer</button>
        <button className="btn btn-primary" onClick={() => onEdit(c.id)}><Icon name="edit" size={16} /> Modifier</button>
      </>}>
      <div className="detail-head" style={{ padding: 0, border: 'none', marginBottom: 20 }}>
        <CoChip c={c} size="lg" />
        <div className="hmeta">
          <h2>{c.role}</h2>
          <p className="sub">{c.company} · {c.location}</p>
          <div style={{ marginTop: 10 }}><StatusBadge status={c.status} /></div>
        </div>
      </div>

      {/* AI actions */}
      <div className="ai-actions">
        <button className="btn btn-primary" onClick={() => onAI('lettre', c)}>
          <Icon name="sparkle" size={17} fill /> Générer une lettre de motivation
        </button>
        <button className="btn btn-ghost" disabled={!isInterview} onClick={() => isInterview && onAI('prepa', c)}>
          <Icon name="mic" size={17} /> Me préparer à cet entretien
          {!isInterview && <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-faint)' }}>dès l'entretien RH</span>}
        </button>
      </div>

      {/* infos */}
      <div className="card card-pad" style={{ marginBottom: 18 }}>
        <div className="info-row"><span className="k">Entreprise</span><span className="v">{c.company}</span></div>
        <div className="info-row"><span className="k">Poste</span><span className="v">{c.role}</span></div>
        <div className="info-row"><span className="k">Localisation</span><span className="v">{c.location}</span></div>
        <div className="info-row"><span className="k">Rémunération</span><span className="v">{c.salary || '—'}</span></div>
        <div className="info-row"><span className="k">Date de candidature</span><span className="v">{fmtDate(c.date)}</span></div>
        <div className="info-row"><span className="k">Offre</span><span className="v">{c.url ? <a href={c.url} target="_blank" rel="noopener">Voir l'annonce ↗</a> : '—'}</span></div>
      </div>

      {/* quick status change */}
      <div className="fld">
        <label>Changer de statut</label>
        <select value={c.status} onChange={e => onMove(c.id, e.target.value)}>
          {JT.STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>

      {/* interviews scheduler */}
      <div style={{ marginBottom: 22 }}>
        <h4 style={{ fontSize: 14, marginBottom: 10 }}>Entretiens planifiés</h4>
        {interviews.length > 0 && (
          <div className="iv-list">
            {interviews.map(iv => {
              const st = JT.statusById(iv.type);
              return (
                <div className="iv-row" key={iv.id}>
                  <span className="d" style={{ background: st.color }}></span>
                  <span><b>{st.label}</b> · {fmtDate(iv.date)} à {iv.time}</span>
                  <button className="rm" title="Retirer" onClick={() => onRemoveInterview(c.id, iv.id)}><Icon name="trash" size={15} /></button>
                </div>
              );
            })}
          </div>
        )}
        <div className="iv-add">
          <div className="fld" style={{ margin: 0 }}><label>Date</label><input type="date" value={ivDate} onChange={e => setIvDate(e.target.value)} /></div>
          <div className="fld" style={{ margin: 0 }}><label>Heure</label><input type="time" value={ivTime} onChange={e => setIvTime(e.target.value)} /></div>
          <div className="fld" style={{ margin: 0 }}><label>Type</label>
            <select value={ivType} onChange={e => setIvType(e.target.value)}>
              {JT.INTERVIEW_STATUSES.map(s => <option key={s} value={s}>{JT.statusById(s).label}</option>)}
            </select>
          </div>
          <button className="btn btn-primary btn-sm" style={{ height: 40 }} onClick={addIv} disabled={!ivDate}><Icon name="plus" size={15} /> Ajouter</button>
        </div>
      </div>

      {/* comment */}
      {c.comment && (
        <div style={{ marginBottom: 22 }}>
          <h4 style={{ fontSize: 14, marginBottom: 8 }}>Mes notes</h4>
          <div className="card card-pad" style={{ background: 'var(--surface)', fontSize: 14, color: 'var(--text)', lineHeight: 1.6 }}>{c.comment}</div>
        </div>
      )}

      {/* timeline */}
      <h4 style={{ fontSize: 14, marginBottom: 14 }}>Historique des statuts</h4>
      <div className="timeline">
        {tl.map((h, i) => {
          const s = JT.statusById(h.s);
          const isCur = i === tl.length - 1;
          return (
            <div className={'tl-item' + (isCur ? ' cur' : '')} key={i}>
              <span className="dot" style={{ background: s.color }}></span>
              <b>{s.label}</b>
              <span>{fmtDate(h.d)}</span>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

const FORM_COLORS = ['#6366F1', '#A855F7', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#818CF8', '#EC4899'];

function CandidateForm({ cand, onClose, onSave }) {
  const editing = !!cand;
  const [f, setF] = useState(cand ? { ...cand } : {
    company: '', role: '', url: '', location: '', salary: '', date: new Date().toISOString().slice(0, 10),
    status: 'a_postuler', comment: ''
  });
  const [ivDate, setIvDate] = useState('');
  const [ivTime, setIvTime] = useState('10:00');
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const valid = f.company.trim() && f.role.trim();
  const isInterview = JT.INTERVIEW_STATUSES.includes(f.status);

  function save() {
    if (!valid) return;
    let out;
    if (editing) {
      out = { ...cand, ...f };
      if (cand.status !== f.status) {
        out.history = [...cand.history, { s: f.status, d: new Date().toISOString().slice(0, 10) }];
      }
    } else {
      const initial = f.company.trim()[0].toUpperCase();
      out = {
        ...f,
        id: 'c' + Date.now(),
        color: FORM_COLORS[Math.floor(Math.random() * FORM_COLORS.length)],
        initial,
        history: [{ s: f.status, d: f.date || new Date().toISOString().slice(0, 10) }]
      };
    }
    // optional interview scheduled from the form
    if (isInterview && ivDate) {
      const ev = { id: 'e' + Date.now(), date: ivDate, time: ivTime, type: f.status };
      out.interviews = [...(out.interviews || []), ev];
    }
    onSave(out, editing);
  }

  return (
    <Modal title={editing ? 'Modifier la candidature' : 'Ajouter une candidature'} onClose={onClose}
      footer={<>
        <button className="btn btn-ghost" onClick={onClose}>Annuler</button>
        <button className="btn btn-primary" onClick={save} disabled={!valid}>{editing ? 'Enregistrer' : 'Ajouter la candidature'}</button>
      </>}>
      <div className="fld-row">
        <div className="fld"><label>Nom de l'entreprise *</label><input value={f.company} onChange={e => set('company', e.target.value)} placeholder="Ex : Aircall" /></div>
        <div className="fld"><label>Intitulé du poste *</label><input value={f.role} onChange={e => set('role', e.target.value)} placeholder="Ex : Data Analyst" /></div>
      </div>
      <div className="fld"><label>Lien vers l'offre</label><input value={f.url} onChange={e => set('url', e.target.value)} placeholder="https://…" /></div>
      <div className="fld-row">
        <div className="fld"><label>Localisation</label><input value={f.location} onChange={e => set('location', e.target.value)} placeholder="Ex : Paris" /></div>
        <div className="fld"><label>Salaire / rémunération</label><input value={f.salary} onChange={e => set('salary', e.target.value)} placeholder="Ex : 1 300 €/mois" /></div>
      </div>
      <div className="fld-row">
        <div className="fld"><label>Date de candidature</label><input type="date" value={f.date} onChange={e => set('date', e.target.value)} /></div>
        <div className="fld"><label>Statut</label>
          <select value={f.status} onChange={e => set('status', e.target.value)}>
            {JT.STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
      </div>
      {isInterview && (
        <div className="iv-formblock">
          <div className="iv-formblock-head">
            <span className="d" style={{ background: JT.statusById(f.status).color }}></span>
            <b>Planifier l'entretien</b>
            <span className="opt">optionnel</span>
          </div>
          <p className="iv-formblock-hint">Renseigne la date pour l'ajouter automatiquement à ton calendrier.</p>
          <div className="fld-row" style={{ marginBottom: 0 }}>
            <div className="fld" style={{ margin: 0 }}><label>Date de l'entretien</label><input type="date" value={ivDate} onChange={e => setIvDate(e.target.value)} /></div>
            <div className="fld" style={{ margin: 0 }}><label>Heure</label><input type="time" value={ivTime} onChange={e => setIvTime(e.target.value)} /></div>
          </div>
        </div>
      )}
      <div className="fld" style={{ marginTop: 16 }}><label>Commentaire libre</label><textarea value={f.comment} onChange={e => set('comment', e.target.value)} placeholder="Notes personnelles, contacts, ressenti…" /></div>
    </Modal>
  );
}

window.CandidateDetail = CandidateDetail;
window.CandidateForm = CandidateForm;
