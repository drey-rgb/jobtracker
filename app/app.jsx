/* JobTracker — main App shell, routing & state */
const { useState, useEffect, useRef } = React;
const STORE_KEY = 'jt_cands_v2';

function loadCands() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return JT.seed;
}

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', section: null },
  { id: 'pipeline', label: 'Pipeline', icon: 'pipeline', section: null },
  { id: 'liste', label: 'Mes candidatures', icon: 'list', section: null },
  { id: 'calendrier', label: 'Calendrier', icon: 'calendar', section: null },
  { id: 'cv', label: 'Mon CV', icon: 'cv', section: null },
  { id: 'settings', label: 'Paramètres', icon: 'settings', section: null }
];
const TITLES = {
  dashboard: 'Dashboard', pipeline: 'Pipeline', liste: 'Mes candidatures', calendrier: 'Calendrier',
  cv: 'Mon CV', settings: 'Paramètres', lettre: 'Lettre de motivation', prepa: "Préparation à l'entretien"
};

function App() {
  const [cands, setCands] = useState(loadCands);
  const [view, setView] = useState('dashboard');
  const [detailId, setDetailId] = useState(null);
  const [formState, setFormState] = useState(null); // null | {editId|null}
  const [aiCand, setAiCand] = useState(null);
  const [assistant, setAssistant] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [toastNode, toast] = useToast();

  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(cands)); } catch (e) {}
  }, [cands]);

  const byId = (id) => cands.find(c => c.id === id);

  function go(v) { setView(v); setSidebarOpen(false); }

  function moveStatus(id, status) {
    setCands(cs => cs.map(c => {
      if (c.id !== id || c.status === status) return c;
      return { ...c, status, history: [...c.history, { s: status, d: new Date().toISOString().slice(0, 10) }] };
    }));
  }

  function saveCand(out, editing) {
    if (editing) {
      setCands(cs => cs.map(c => c.id === out.id ? out : c));
      toast('Candidature mise à jour');
    } else {
      setCands(cs => [out, ...cs]);
      toast('Candidature ajoutée. Bonne chance !');
    }
    setFormState(null);
  }

  function deleteCand(id) {
    setCands(cs => cs.filter(c => c.id !== id));
    if (detailId === id) setDetailId(null);
    toast('Candidature supprimée');
  }

  function addInterview(id, ev) {
    setCands(cs => cs.map(c => c.id === id ? { ...c, interviews: [...(c.interviews || []), ev] } : c));
    toast('Entretien ajouté au calendrier');
  }

  function removeInterview(id, evId) {
    setCands(cs => cs.map(c => c.id === id ? { ...c, interviews: (c.interviews || []).filter(e => e.id !== evId) } : c));
    toast('Entretien retiré');
  }

  function openAI(kind, c) {
    setAiCand(c); setDetailId(null);
    setView(kind === 'lettre' ? 'lettre' : 'prepa');
  }

  const detailCand = detailId ? byId(detailId) : null;

  return (
    <div className="app">
      {/* Sidebar */}
      <div className={'scrim' + (sidebarOpen ? ' show' : '')} onClick={() => setSidebarOpen(false)}></div>
      <aside className={'sidebar' + (sidebarOpen ? ' open' : '')}>
        <a href="../index.html" className="brand jt-logo" style={{ paddingBottom: 16 }}>
          <Logo size={30} /><span className="jt-name">Job<b>Tracker</b></span>
        </a>
        <div className="add-btn">
          <button className="btn btn-primary" onClick={() => setFormState({ editId: null })}><Icon name="plus" size={17} stroke={2.4} /> Ajouter une candidature</button>
        </div>
        <div className="nav-section">Navigation</div>
        {NAV.map(n => (
          <button key={n.id} className={'nav-item' + (view === n.id ? ' active' : '')} onClick={() => go(n.id)}>
            <Icon name={n.icon} size={18} />{n.label}
            {(n.id === 'pipeline' || n.id === 'liste') && <span className="count">{cands.length}</span>}
          </button>
        ))}
        <div className="spacer"></div>
        <div className="nav-section">Aide</div>
        <a className="nav-item" href="../Guide.html"><Icon name="doc" size={18} />Guide utilisateur</a>
        <button className="nav-item" onClick={() => setAssistant(true)}><Icon name="sparkle" size={18} fill />Assistant IA</button>
        <div className="user">
          <span className="av">{JT.user.initials}</span>
          <div className="meta"><b>{JT.user.name}</b><span>{JT.user.formation}</span></div>
          <a href="../Connexion.html" style={{ marginLeft: 'auto', color: 'var(--text-faint)' }} title="Se déconnecter"><Icon name="logout" size={17} /></a>
        </div>
      </aside>

      {/* Main */}
      <div className="main">
        <header className="topbar">
          <button className="hamb" onClick={() => setSidebarOpen(true)}><Icon name="pipeline" size={20} /></button>
          <h1>{TITLES[view]}</h1>
          <div className="spacer"></div>
          <div className="search">
            <Icon name="search" size={16} />
            <input placeholder="Rechercher…" value={query}
              onChange={e => { setQuery(e.target.value); if (view !== 'liste') setView('liste'); }}
              onFocus={() => { if (view !== 'liste') setView('liste'); }} />
          </div>
          <button className="icon-btn" title="Notifications"><Icon name="bell" size={18} /><span className="dot"></span></button>
        </header>

        <div className="content">
          {view === 'dashboard' && <Dashboard cands={cands} onOpen={setDetailId} onNav={go} onAdd={() => setFormState({ editId: null })} />}
          {view === 'pipeline' && <Pipeline cands={cands} onOpen={setDetailId} onMove={moveStatus} onAdd={() => setFormState({ editId: null })} />}
          {view === 'liste' && <ListView cands={cands} q={query} setQ={setQuery} onOpen={setDetailId} onEdit={(id) => setFormState({ editId: id })} onDelete={deleteCand} onAdd={() => setFormState({ editId: null })} />}
          {view === 'calendrier' && <Calendar cands={cands} onOpen={setDetailId} />}
          {view === 'cv' && <CVAnalysis />}
          {view === 'settings' && <Settings toast={toast} />}
          {view === 'lettre' && aiCand && <CoverLetter cand={aiCand} toast={toast} onBack={() => setView('pipeline')} />}
          {view === 'prepa' && aiCand && <InterviewPrep cand={aiCand} onBack={() => setView('pipeline')} />}
        </div>
      </div>

      {/* Detail drawer */}
      {detailCand && (
        <CandidateDetail cand={detailCand} onClose={() => setDetailId(null)}
          onEdit={(id) => { setDetailId(null); setFormState({ editId: id }); }}
          onAI={openAI} onMove={moveStatus} onAddInterview={addInterview} onRemoveInterview={removeInterview} />
      )}

      {/* Add / edit form */}
      {formState && (
        <CandidateForm cand={formState.editId ? byId(formState.editId) : null}
          onClose={() => setFormState(null)} onSave={saveCand} />
      )}

      {/* Assistant */}
      {!assistant && <button className="assistant-fab" onClick={() => setAssistant(true)} title="Assistant IA"><Icon name="sparkle" size={24} fill /></button>}
      <Assistant open={assistant} onClose={() => setAssistant(false)} />

      {toastNode}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
