/* JobTracker — AI views: cover letter, interview prep, CV analysis */
const { useState, useEffect, useRef } = React;

/* ============ Cover letter generator ============ */
function buildLetter(company, role, formation, skills, ton) {
  const tonLine = {
    professionnel: "Je me permets de vous adresser ma candidature",
    dynamique: "C'est avec enthousiasme que je vous adresse ma candidature",
    créatif: "Permettez-moi de sortir du cadre habituel pour vous présenter ma candidature"
  }[ton] || "Je me permets de vous adresser ma candidature";
  const sk = skills && skills.trim() ? skills.trim() : "l'analyse de données, le SQL et la rigueur produit";
  return `Madame, Monsieur,

${tonLine} au poste de ${role} au sein de ${company}.

Actuellement en ${formation || 'Master Data & IA'}, je recherche une alternance qui me permette de mettre en pratique mes compétences tout en contribuant à des projets concrets. Le positionnement de ${company} et la qualité de ses produits correspondent précisément à l'environnement dans lequel je souhaite évoluer.

Au fil de mes projets, j'ai développé une vraie aisance autour de ${sk}. J'aime transformer des données brutes en décisions actionnables, et je porte une attention particulière à la clarté et à l'impact de ce que je livre.

Rejoindre ${company} serait pour moi l'occasion d'apprendre auprès d'équipes exigeantes et de m'investir pleinement dans vos enjeux. Je serais ravi d'échanger avec vous sur la façon dont je pourrais contribuer à vos projets.

Je vous remercie pour l'attention portée à ma candidature et reste à votre disposition pour un entretien.

Bien cordialement,
${JT.user.name}`;
}

function CoverLetter({ cand, onBack, toast }) {
  const [formation, setFormation] = useState(JT.user.formation);
  const [skills, setSkills] = useState('');
  const [ton, setTon] = useState('professionnel');
  const [loading, setLoading] = useState(false);
  const [letter, setLetter] = useState('');

  function generate() {
    setLoading(true); setLetter('');
    setTimeout(() => {
      setLetter(buildLetter(cand.company, cand.role, formation, skills, ton));
      setLoading(false);
    }, 1300);
  }
  useEffect(() => { generate(); }, []);

  function copy() { navigator.clipboard && navigator.clipboard.writeText(letter); toast('Lettre copiée dans le presse-papier'); }
  function download() {
    const blob = new Blob([letter], { type: 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `Lettre_${cand.company}.txt`; a.click(); toast('Lettre téléchargée');
  }

  return (
    <div className="content-inner">
      <button className="btn btn-subtle btn-sm" onClick={onBack} style={{ marginBottom: 16 }}><Icon name="arrowLeft" size={15} /> Retour</button>
      <div className="page-head">
        <div>
          <h2><Icon name="sparkle" size={22} fill style={{ color: 'var(--accent)', verticalAlign: '-3px', marginRight: 6 }} />Lettre de motivation</h2>
          <p className="sub">{cand.role} · {cand.company}</p>
        </div>
      </div>

      <div className="ai-2col">
        <div className="card card-pad">
          <h4 style={{ fontSize: 14, marginBottom: 16 }}>Contexte</h4>
          <div className="fld"><label>Entreprise</label><input value={cand.company} disabled style={{ background: 'var(--surface)' }} /></div>
          <div className="fld"><label>Poste</label><input value={cand.role} disabled style={{ background: 'var(--surface)' }} /></div>
          <div className="fld"><label>Formation actuelle</label><input value={formation} onChange={e => setFormation(e.target.value)} /></div>
          <div className="fld"><label>Compétences clés à mettre en avant</label><textarea value={skills} onChange={e => setSkills(e.target.value)} placeholder="Ex : SQL, Python, dbt, visualisation, esprit produit…" /></div>
          <div className="fld"><label>Ton souhaité</label>
            <select value={ton} onChange={e => setTon(e.target.value)}>
              <option value="professionnel">Professionnel</option>
              <option value="dynamique">Dynamique</option>
              <option value="créatif">Créatif</option>
            </select>
          </div>
          <button className="btn btn-primary" style={{ width: '100%' }} onClick={generate}><Icon name="sparkle" size={16} fill /> Générer</button>
        </div>

        <div className="card card-pad">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <h4 style={{ fontSize: 14 }}>Lettre générée</h4>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost btn-sm" onClick={copy} disabled={loading}><Icon name="copy" size={14} /> Copier</button>
              <button className="btn btn-ghost btn-sm" onClick={download} disabled={loading}><Icon name="download" size={14} /> PDF</button>
              <button className="btn btn-ghost btn-sm" onClick={generate} disabled={loading}><Icon name="refresh" size={14} /> Régénérer</button>
            </div>
          </div>
          {loading ? (
            <div className="gen-loading"><div className="spinner"></div><span>Rédaction en cours…</span></div>
          ) : (
            <textarea className="doc-area" value={letter} onChange={e => setLetter(e.target.value)} />
          )}
          <div className="microcopy"><Icon name="sparkle" size={13} fill /> La lettre est un point de départ. Personnalise-la avant d'envoyer.</div>
        </div>
      </div>
    </div>
  );
}

/* ============ Interview prep ============ */
const PREP_QUESTIONS = [
  { q: 'Présentez-vous en quelques minutes.', a: "Structurez : qui vous êtes (formation), ce que vous faites (projets/compétences), pourquoi cette entreprise. Restez sous 2 minutes et terminez sur votre motivation pour le poste." },
  { q: 'Pourquoi souhaitez-vous rejoindre notre entreprise ?', a: "Montrez que vous avez fait vos recherches : citez un produit, une valeur ou une actualité récente. Reliez-la à vos objectifs de carrière." },
  { q: 'Parlez-moi d\'un projet data dont vous êtes fier.', a: "Méthode STAR — Situation : le contexte du projet. Tâche : votre objectif. Action : ce que VOUS avez fait (outils, méthode). Résultat : l'impact chiffré." },
  { q: 'Comment gérez-vous un jeu de données incomplet ou sale ?', a: "Décrivez votre démarche : diagnostic, choix de traitement (imputation, suppression), documentation, et comment vous validez la qualité finale." },
  { q: 'Décrivez une situation où vous avez dû convaincre avec des données.', a: "STAR : un désaccord ou une décision, comment vous avez construit l'argumentaire data, et le résultat obtenu côté équipe." },
  { q: 'Quels outils maîtrisez-vous (SQL, Python, dbt, BI) ?', a: "Soyez honnête sur votre niveau. Donnez un exemple concret d'usage pour chaque outil cité plutôt qu'une simple liste." },
  { q: 'Comment priorisez-vous quand tout semble urgent ?', a: "Montrez une méthode : impact vs effort, alignement avec les objectifs, communication avec les parties prenantes." },
  { q: 'Une fois, vous vous êtes trompé. Qu\'avez-vous appris ?', a: "Assumez une vraie erreur, expliquez ce que vous avez corrigé et la leçon durable. L'objectif est de montrer votre capacité d'apprentissage." },
  { q: 'Où vous voyez-vous dans 3 ans ?', a: "Reliez votre projection au poste et à l'entreprise. Montrez de l'ambition tout en restant réaliste et engagé sur l'alternance." },
  { q: 'Avez-vous des questions à nous poser ?', a: "Préparez-en 3 : sur l'équipe, les projets data à venir, ou la culture. Ne jamais répondre « non ». Évitez les questions salaire en premier entretien." }
];
const PREP_CHECKLIST = [
  { t: 'Comprendre le produit', d: "Que vend l'entreprise ? À qui ? Quel problème résout-elle ?" },
  { t: 'Connaître la culture', d: 'Valeurs, façon de travailler, ton de communication.' },
  { t: 'Suivre l\'actualité récente', d: 'Levée de fonds, lancement, recrutements, presse.' },
  { t: 'Identifier les concurrents', d: 'Qui sont-ils ? Quel est le positionnement différenciant ?' },
  { t: 'Relire la fiche de poste', d: 'Repérer les compétences clés et préparer un exemple pour chacune.' },
  { t: 'Préparer mes questions', d: 'Au moins 3 questions pertinentes à poser au recruteur.' }
];

function InterviewPrep({ cand, onBack }) {
  const [tab, setTab] = useState('questions');
  const [open, setOpen] = useState(0);
  const noteKey = 'jt_notes_' + cand.id;
  const [checks, setChecks] = useState({});
  const [notes, setNotes] = useState(() => { try { return localStorage.getItem(noteKey) || ''; } catch (e) { return ''; } });
  useEffect(() => { try { localStorage.setItem(noteKey, notes); } catch (e) {} }, [notes]);

  return (
    <div className="content-inner">
      <button className="btn btn-subtle btn-sm" onClick={onBack} style={{ marginBottom: 16 }}><Icon name="arrowLeft" size={15} /> Retour</button>
      <div className="page-head">
        <div>
          <h2><Icon name="mic" size={21} style={{ color: 'var(--primary)', verticalAlign: '-3px', marginRight: 6 }} />Préparation à l'entretien</h2>
          <p className="sub">{cand.role} · {cand.company} · <StatusBadge status={cand.status} size="sm" /></p>
        </div>
      </div>

      <div className="tabs">
        <button className={tab === 'questions' ? 'active' : ''} onClick={() => setTab('questions')}>Questions probables</button>
        <button className={tab === 'infos' ? 'active' : ''} onClick={() => setTab('infos')}>Infos entreprise</button>
        <button className={tab === 'notes' ? 'active' : ''} onClick={() => setTab('notes')}>Mes notes</button>
      </div>

      {tab === 'questions' && (
        <div>
          <p className="muted" style={{ fontSize: 14, marginBottom: 16 }}>{PREP_QUESTIONS.length} questions générées pour un poste en data. Clique pour voir un conseil de réponse (méthode STAR).</p>
          {PREP_QUESTIONS.map((item, i) => (
            <div className={'acc-item' + (open === i ? ' open' : '')} key={i}>
              <button className="acc-q" onClick={() => setOpen(open === i ? -1 : i)}>
                <span className="qn">{i + 1}</span>{item.q}
                <Icon name="chevDown" size={18} style={{}} />
              </button>
              <div className="acc-a" style={{ maxHeight: open === i ? 300 : 0 }}>
                <div className="inner">
                  <div className="star">💡 {item.a}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'infos' && (
        <div className="card card-pad">
          <p className="muted" style={{ fontSize: 14, marginBottom: 8 }}>Coche les points que tu maîtrises avant l'entretien.</p>
          {PREP_CHECKLIST.map((it, i) => (
            <div className={'checklist-item' + (checks[i] ? ' done' : '')} key={i} onClick={() => setChecks(c => ({ ...c, [i]: !c[i] }))}>
              <span className="box"><Icon name="check" size={13} stroke={3} /></span>
              <div className="txt"><b>{it.t}</b><p>{it.d}</p></div>
            </div>
          ))}
        </div>
      )}

      {tab === 'notes' && (
        <div className="card card-pad">
          <h4 style={{ fontSize: 14, marginBottom: 10 }}>Mes notes de préparation</h4>
          <textarea className="doc-area" style={{ minHeight: 360 }} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Prépare tes réponses, note les questions à poser, tes points forts à mettre en avant…" />
          <div className="microcopy"><Icon name="check" size={13} stroke={3} /> Tes notes sont enregistrées automatiquement.</div>
        </div>
      )}
    </div>
  );
}

/* ============ CV analysis ============ */
function CVAnalysis() {
  const [step, setStep] = useState('upload'); // upload | loading | result
  const [fileName, setFileName] = useState('');
  const [over, setOver] = useState(false);
  const [jobInput, setJobInput] = useState('');
  const inputRef = useRef();

  function analyze(name) {
    setFileName(name || 'CV_Emma_Martin.pdf'); setStep('loading');
    setTimeout(() => setStep('result'), 1800);
  }

  return (
    <div className="content-inner">
      <div className="page-head">
        <div>
          <h2>Mon CV</h2>
          <p className="sub">Dépose ton CV, on va identifier ce qui peut être amélioré.</p>
        </div>
        {step === 'result' && <div className="actions"><button className="btn btn-ghost" onClick={() => setStep('upload')}><Icon name="refresh" size={15} /> Analyser un autre CV</button></div>}
      </div>

      {step === 'upload' && (
        <div className={'upload-zone' + (over ? ' over' : '')}
          onClick={() => inputRef.current.click()}
          onDragOver={e => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={e => { e.preventDefault(); setOver(false); analyze(e.dataTransfer.files[0] && e.dataTransfer.files[0].name); }}>
          <input ref={inputRef} type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }} onChange={e => analyze(e.target.files[0] && e.target.files[0].name)} />
          <div className="ic"><Icon name="download" size={30} /></div>
          <h3>Dépose ton CV ici</h3>
          <p>Glisse ton fichier ou clique pour parcourir · PDF ou Word</p>
        </div>
      )}

      {step === 'loading' && (
        <div className="card card-pad"><div className="gen-loading"><div className="spinner"></div><span>Analyse de « {fileName} » en cours…</span></div></div>
      )}

      {step === 'result' && (
        <div>
          <div className="card card-pad" style={{ marginBottom: 18, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="co-chip" style={{ background: 'var(--danger)' }}><Icon name="doc" size={18} /></span>
            <div style={{ flex: 1 }}><b style={{ fontSize: 14.5 }}>{fileName}</b><div className="muted" style={{ fontSize: 13 }}>Analysé · Score global de lisibilité ATS : <b style={{ color: 'var(--success)' }}>78/100</b></div></div>
          </div>

          <div className="cv-result">
            <div className="cv-block good">
              <h3><span className="ci"><Icon name="check" size={16} stroke={3} /></span>Points forts</h3>
              <ul>
                <li><span className="b"></span>Formation et compétences techniques clairement listées (SQL, Python).</li>
                <li><span className="b"></span>Mise en page lisible et structure cohérente.</li>
                <li><span className="b"></span>Projets concrets mentionnés avec le contexte.</li>
                <li><span className="b"></span>Coordonnées et liens (LinkedIn, GitHub) bien visibles.</li>
              </ul>
            </div>
            <div className="cv-block warn">
              <h3><span className="ci"><Icon name="bell" size={16} /></span>Points à améliorer</h3>
              <ul>
                <li><span className="b"></span>Expériences décrites sans résultats chiffrés.</li>
                <li><span className="b"></span>Formulations passives (« participé à… ») à dynamiser.</li>
                <li><span className="b"></span>Mots-clés data/IA absents : « dbt », « pipeline », « A/B test ».</li>
                <li><span className="b"></span>Section « outils no-code » manquante alors qu'elle est valorisée.</li>
              </ul>
            </div>
            <div className="cv-block tip">
              <h3><span className="ci"><Icon name="sparkle" size={15} fill /></span>Suggestions concrètes</h3>
              <ul>
                <li><span className="b"></span>Ajoute des chiffres à tes expériences (« -30 % de temps de traitement »).</li>
                <li><span className="b"></span>Commence chaque ligne par un verbe d'action fort.</li>
                <li><span className="b"></span>Mentionne tes outils no-code en section compétences.</li>
                <li><span className="b"></span>Intègre les mots-clés de l'offre visée pour passer les filtres ATS.</li>
              </ul>
            </div>
          </div>

          <div className="card card-pad" style={{ marginTop: 18 }}>
            <h4 style={{ fontSize: 14, marginBottom: 6 }}>Analyser pour un poste spécifique</h4>
            <p className="muted" style={{ fontSize: 13.5, marginBottom: 12 }}>Entre un intitulé de poste pour affiner l'analyse et cibler les bons mots-clés.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <input className="" style={{ flex: 1, padding: '10px 13px', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', fontFamily: 'inherit', fontSize: 14.5 }} value={jobInput} onChange={e => setJobInput(e.target.value)} placeholder="Ex : Data Analyst alternance" />
              <button className="btn btn-primary" onClick={() => analyze(fileName)}><Icon name="sparkle" size={15} fill /> Affiner l'analyse</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

window.CoverLetter = CoverLetter;
window.InterviewPrep = InterviewPrep;
window.CVAnalysis = CVAnalysis;
