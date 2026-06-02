/* JobTracker — Settings + AI Assistant chat */
const { useState, useEffect, useRef } = React;

function Settings({ toast }) {
  const [prefs, setPrefs] = useState({ relances: true, hebdo: true, entretiens: true, news: false });
  const toggle = (k) => setPrefs(p => ({ ...p, [k]: !p[k] }));

  return (
    <div className="content-inner" style={{ maxWidth: 820 }}>
      <div className="page-head"><div><h2>Paramètres</h2><p className="sub">Gère ton compte, ton abonnement et tes préférences.</p></div></div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="set-section">
          <h4>Profil</h4>
          <p className="d">Tes informations personnelles.</p>
          <div className="fld-row">
            <div className="fld"><label>Prénom &amp; nom</label><input defaultValue={JT.user.name} /></div>
            <div className="fld"><label>Email</label><input defaultValue="emma.martin@email.com" /></div>
          </div>
          <div className="fld"><label>Formation actuelle</label><input defaultValue={JT.user.formation} /></div>
          <button className="btn btn-primary btn-sm" onClick={() => toast('Profil mis à jour')}>Enregistrer</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="set-section" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h4>Abonnement</h4>
            <p className="d" style={{ marginBottom: 0 }}>Tu es actuellement sur le plan <b style={{ color: 'var(--text)' }}>{JT.user.plan}</b>.</p>
          </div>
          <a className="btn btn-primary" href="../Tarifs.html"><Icon name="sparkle" size={16} fill /> Passer au Premium</a>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="set-section">
          <h4>Notifications</h4>
          <p className="d">Choisis ce dont tu veux être prévenu.</p>
          {[
            ['relances', 'Rappels de relance', 'Quand une candidature stagne depuis trop longtemps.'],
            ['entretiens', 'Rappels d\'entretien', 'La veille de chaque entretien programmé.'],
            ['hebdo', 'Récap hebdomadaire', 'Ton activité de la semaine, chaque lundi.'],
            ['news', 'Conseils & actus', 'Articles du blog et nouveautés produit.']
          ].map(([k, t, d]) => (
            <div className="set-row" key={k}>
              <div className="label"><b>{t}</b><p>{d}</p></div>
              <button className={'toggle' + (prefs[k] ? ' on' : '')} onClick={() => toggle(k)} aria-label={t}></button>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="set-section">
          <h4>Données &amp; confidentialité</h4>
          <p className="d">Tes données t'appartiennent.</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-ghost btn-sm" onClick={() => toast('Export préparé')}><Icon name="download" size={15} /> Exporter mes données</button>
            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)', borderColor: 'var(--danger-soft)' }}><Icon name="trash" size={15} /> Supprimer mon compte</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ AI Assistant chat ============ */
const ASSISTANT_REPLIES = {
  "Comment puis-je améliorer ma recherche ?": "D'après ton pipeline, 2 candidatures sont au statut « Candidature envoyée » depuis plus de 5 jours (Datadog, Alan). Une relance ciblée pourrait les faire avancer. Pense aussi à varier tes sources : Welcome to the Jungle et Hellowork publient beaucoup d'alternances data en ce moment.",
  "Quelles candidatures relancer ?": "Je te suggère de relancer en priorité :\n• Datadog — envoyée il y a 5 jours, aucune réponse.\n• Alan — à postuler depuis 3 jours, ne tarde pas.\nUn message court et personnalisé, en rappelant ta motivation, fonctionne mieux qu'une relance générique.",
  "Sur quels secteurs me concentrer ?": "Ton profil Data & IA est très recherché. Les scale-ups françaises (Aircall, Pennylane, Qonto) recrutent beaucoup d'alternants data. Cible aussi les entreprises qui valorisent le no-code : c'est un vrai différenciateur sur ton CV.",
  "Comment préparer mon prochain entretien ?": "Tu as un entretien RH chez Aircall. Ouvre la fiche de la candidature puis « Me préparer à cet entretien » : tu y trouveras 10 questions probables avec des conseils STAR, une checklist sur l'entreprise et un espace de notes. Prépare surtout 3 questions à poser au recruteur."
};
const ASSISTANT_DEFAULT = "Bonne question ! Je peux analyser tes candidatures, te suggérer des relances, identifier les entreprises les plus pertinentes et te conseiller pour tes entretiens. Choisis une suggestion ci-dessous ou pose-moi ta question.";

function Assistant({ open, onClose }) {
  const [msgs, setMsgs] = useState([{ from: 'bot', text: "Salut Emma 👋 Je suis ton assistant JobTracker. Comment puis-je t'aider dans ta recherche aujourd'hui ?" }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bodyRef = useRef();
  const suggestions = Object.keys(ASSISTANT_REPLIES);

  useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight; }, [msgs, typing]);

  function ask(text) {
    if (!text.trim()) return;
    setMsgs(m => [...m, { from: 'user', text }]); setInput(''); setTyping(true);
    setTimeout(() => {
      const reply = ASSISTANT_REPLIES[text] || ASSISTANT_DEFAULT;
      setTyping(false);
      setMsgs(m => [...m, { from: 'bot', text: reply }]);
    }, 1100);
  }

  if (!open) return null;
  return (
    <div className="chat-panel">
      <div className="chat-head">
        <span className="av"><Icon name="sparkle" size={18} fill /></span>
        <div><b>Assistant JobTracker</b><span><span style={{ width: 7, height: 7, borderRadius: '50%', background: '#6ee7b7', display: 'inline-block' }}></span> En ligne · démo</span></div>
        <button className="x" onClick={onClose}><Icon name="x" size={16} /></button>
      </div>
      <div className="chat-body" ref={bodyRef}>
        {msgs.map((m, i) => <div className={'msg ' + m.from} key={i} style={{ whiteSpace: 'pre-line' }}>{m.text}</div>)}
        {typing && <div className="msg bot"><div className="typing"><span></span><span></span><span></span></div></div>}
      </div>
      <div className="chat-suggest">
        {suggestions.map((s, i) => <button key={i} onClick={() => ask(s)}>{s}</button>)}
      </div>
      <div className="chat-input">
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && ask(input)} placeholder="Pose ta question…" />
        <button onClick={() => ask(input)}><Icon name="send" size={17} /></button>
      </div>
    </div>
  );
}

window.Settings = Settings;
window.Assistant = Assistant;
