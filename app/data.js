/* JobTracker — demo data & status definitions (global) */
(function () {
  // 9 statuses in pipeline order
  var STATUSES = [
    { id: 'repere',    label: 'Offre repérée',        color: '#64748B', bg: '#F1F5F9', fg: '#475569' },
    { id: 'a_postuler',label: 'À postuler',            color: '#6366F1', bg: '#EEF0FF', fg: '#4F46E5' },
    { id: 'envoyee',   label: 'Candidature envoyée',   color: '#0EA5E9', bg: '#E5F6FE', fg: '#0369A1' },
    { id: 'relance',   label: 'Relance effectuée',     color: '#818CF8', bg: '#EEF0FF', fg: '#4F46E5' },
    { id: 'rh',        label: 'Entretien RH',          color: '#F59E0B', bg: '#FEF3E2', fg: '#B45309' },
    { id: 'technique', label: 'Entretien technique',   color: '#A855F7', bg: '#F6EBFF', fg: '#9333EA' },
    { id: 'final',     label: 'Entretien final',       color: '#6366F1', bg: '#EEF0FF', fg: '#4F46E5' },
    { id: 'acceptee',  label: 'Acceptée',              color: '#10B981', bg: '#E7F8F1', fg: '#047857' },
    { id: 'refusee',   label: 'Refusée',               color: '#EF4444', bg: '#FEECEC', fg: '#B91C1C' }
  ];

  var INTERVIEW_STATUSES = ['rh', 'technique', 'final'];

  // Demo candidatures — realistic French tech companies
  var CANDS = [
    {
      id: 'c1', company: 'Aircall', role: 'Product Data Analyst', location: 'Paris',
      salary: '1 300 €/mois', url: 'https://aircall.io/careers', date: '2026-05-18',
      status: 'rh', color: '#F59E0B', initial: 'A',
      comment: 'Contact : Léa (Talent). Très bon feeling au call de découverte. Préparer des exemples de dashboards.',
      interviews: [ { id: 'e1', date: '2026-06-03', time: '10:00', type: 'rh' } ],
      history: [ { s: 'envoyee', d: '2026-05-12' }, { s: 'relance', d: '2026-05-16' }, { s: 'rh', d: '2026-05-20' } ]
    },
    {
      id: 'c2', company: 'Datadog', role: 'ML Engineer (alternance)', location: 'Paris',
      salary: 'Selon profil', url: 'https://careers.datadoghq.com', date: '2026-05-21',
      status: 'envoyee', color: '#632CA6', initial: 'D',
      comment: 'Offre repérée sur LinkedIn. Stack Python / Kubernetes. Mettre en avant le projet de fin d\'année.',
      history: [ { s: 'repere', d: '2026-05-19' }, { s: 'a_postuler', d: '2026-05-20' }, { s: 'envoyee', d: '2026-05-21' } ]
    },
    {
      id: 'c3', company: 'Contentsquare', role: 'Data Analyst', location: 'Paris',
      salary: '1 250 €/mois', url: 'https://contentsquare.com/careers', date: '2026-05-14',
      status: 'technique', color: '#10B981', initial: 'C',
      comment: 'Test technique SQL réussi. Entretien technique avec l\'équipe Analytics prévu. Réviser les fenêtres SQL.',
      interviews: [ { id: 'e2', date: '2026-06-05', time: '14:30', type: 'technique' } ],
      history: [ { s: 'envoyee', d: '2026-05-08' }, { s: 'rh', d: '2026-05-12' }, { s: 'technique', d: '2026-05-19' } ]
    },
    {
      id: 'c4', company: 'Alan', role: 'Data Analyst (alternance)', location: 'Paris / Remote',
      salary: '1 400 €/mois', url: 'https://alan.com/jobs', date: '2026-05-22',
      status: 'a_postuler', color: '#6366F1', initial: 'A',
      comment: 'Culture écrite très forte. Soigner la lettre de motivation, ton authentique attendu.',
      history: [ { s: 'repere', d: '2026-05-20' }, { s: 'a_postuler', d: '2026-05-22' } ]
    },
    {
      id: 'c5', company: 'Pennylane', role: 'Data Engineer (alternance)', location: 'Remote',
      salary: '1 350 €/mois', url: 'https://pennylane.com/careers', date: '2026-04-28',
      status: 'acceptee', color: '#A855F7', initial: 'P',
      comment: '🎉 Offre acceptée ! Démarrage en septembre. Répondre au mail RH pour la paperasse.',
      history: [ { s: 'envoyee', d: '2026-04-20' }, { s: 'rh', d: '2026-04-24' }, { s: 'technique', d: '2026-04-27' }, { s: 'final', d: '2026-04-29' }, { s: 'acceptee', d: '2026-05-02' } ]
    },
    {
      id: 'c6', company: 'Qonto', role: 'Product Analyst (stage)', location: 'Paris',
      salary: '1 200 €/mois', url: 'https://qonto.com/careers', date: '2026-05-06',
      status: 'final', color: '#1A1AFF', initial: 'Q',
      comment: 'Dernier entretien avec le Head of Product. Préparer 3 questions sur la roadmap data.',
      interviews: [ { id: 'e3', date: '2026-06-09', time: '11:00', type: 'final' } ],
      history: [ { s: 'envoyee', d: '2026-04-30' }, { s: 'rh', d: '2026-05-04' }, { s: 'technique', d: '2026-05-10' }, { s: 'final', d: '2026-05-17' } ]
    },
    {
      id: 'c7', company: 'Doctolib', role: 'Data Analyst (alternance)', location: 'Levallois-Perret',
      salary: 'Selon profil', url: 'https://careers.doctolib.fr', date: '2026-05-09',
      status: 'refusee', color: '#0596DE', initial: 'D',
      comment: 'Refus après l\'entretien RH — profil junior recherché côté produit. Demander un retour pour progresser.',
      history: [ { s: 'envoyee', d: '2026-05-02' }, { s: 'rh', d: '2026-05-07' }, { s: 'refusee', d: '2026-05-11' } ]
    },
    {
      id: 'c8', company: 'Spendesk', role: 'Analytics Engineer (alternance)', location: 'Paris',
      salary: '1 300 €/mois', url: 'https://spendesk.com/careers', date: '2026-05-24',
      status: 'repere', color: '#FF5C35', initial: 'S',
      comment: 'Repéré sur Welcome to the Jungle. Vérifier les prérequis dbt avant de postuler.',
      history: [ { s: 'repere', d: '2026-05-24' } ]
    }
  ];

  window.JT = {
    STATUSES: STATUSES,
    INTERVIEW_STATUSES: INTERVIEW_STATUSES,
    statusById: function (id) { return STATUSES.find(function (s) { return s.id === id; }); },
    seed: CANDS,
    user: { name: 'Emma Martin', initials: 'EM', formation: 'Master Data & IA', plan: 'Gratuit' }
  };
})();
