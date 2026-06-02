/* JobTracker — Pipeline (Kanban) + List views */
const { useState, useEffect, useRef } = React;

function Pipeline({ cands, onOpen, onMove, onAdd }) {
  const [dragId, setDragId] = useState(null);
  const [overCol, setOverCol] = useState(null);

  function drop(statusId) {
    if (dragId) onMove(dragId, statusId);
    setDragId(null); setOverCol(null);
  }

  return (
    <div className="content-inner" style={{ maxWidth: 'none' }}>
      <div className="page-head">
        <div>
          <h2>Pipeline</h2>
          <p className="sub">Fais glisser tes candidatures d'une étape à l'autre. {cands.length} candidatures suivies.</p>
        </div>
        <div className="actions">
          <button className="btn btn-primary" onClick={onAdd}><Icon name="plus" size={17} stroke={2.4} /> Ajouter</button>
        </div>
      </div>

      <div className="kanban-scroll">
        <div className="kanban">
          {JT.STATUSES.map(st => {
            const items = cands.filter(c => c.status === st.id);
            return (
              <div
                key={st.id}
                className={'kcol' + (overCol === st.id ? ' drag-over' : '')}
                onDragOver={e => { e.preventDefault(); setOverCol(st.id); }}
                onDragLeave={() => setOverCol(o => o === st.id ? null : o)}
                onDrop={() => drop(st.id)}
              >
                <div className="kh">
                  <span className="d" style={{ background: st.color }}></span>
                  <b>{st.label}</b>
                  <span className="cnt">{items.length}</span>
                </div>
                <div className="klist">
                  {items.map(c => (
                    <div
                      key={c.id}
                      className={'kcard' + (dragId === c.id ? ' dragging' : '')}
                      draggable
                      onDragStart={() => setDragId(c.id)}
                      onDragEnd={() => { setDragId(null); setOverCol(null); }}
                      onClick={() => onOpen(c.id)}
                    >
                      <div className="kc-top">
                        <CoChip c={c} size="sm" />
                        <b>{c.company}</b>
                      </div>
                      <div className="role">{c.role}</div>
                      <div className="metaline"><Icon name="map" size={13} /> {c.location}</div>
                      <div className="metaline"><Icon name="calendar" size={13} /> {fmtDate(c.date)}</div>
                    </div>
                  ))}
                  {items.length === 0 && <div className="empty-col">Glisse une carte ici</div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ListView({ cands, onOpen, onEdit, onDelete, onAdd, q, setQ }) {
  const [fStatus, setFStatus] = useState('');
  const [fLoc, setFLoc] = useState('');
  const [sort, setSort] = useState({ key: 'date', dir: -1 });

  const locations = [...new Set(cands.map(c => c.location))];

  let rows = cands.filter(c => {
    const matchQ = !q || (c.company + ' ' + c.role).toLowerCase().includes(q.toLowerCase());
    const matchS = !fStatus || c.status === fStatus;
    const matchL = !fLoc || c.location === fLoc;
    return matchQ && matchS && matchL;
  });
  rows = [...rows].sort((a, b) => {
    let va = a[sort.key], vb = b[sort.key];
    if (sort.key === 'status') { va = JT.STATUSES.findIndex(s => s.id === a.status); vb = JT.STATUSES.findIndex(s => s.id === b.status); }
    if (va < vb) return -1 * sort.dir;
    if (va > vb) return 1 * sort.dir;
    return 0;
  });

  function toggleSort(key) {
    setSort(s => s.key === key ? { key, dir: -s.dir } : { key, dir: 1 });
  }
  const sortArrow = (key) => sort.key === key ? (sort.dir === 1 ? ' ↑' : ' ↓') : '';

  return (
    <div className="content-inner">
      <div className="page-head">
        <div>
          <h2>Mes candidatures</h2>
          <p className="sub">{rows.length} candidature{rows.length > 1 ? 's' : ''} {(q || fStatus || fLoc) ? 'trouvée' + (rows.length > 1 ? 's' : '') : 'au total'}.</p>
        </div>
        <div className="actions">
          <button className="btn btn-primary" onClick={onAdd}><Icon name="plus" size={17} stroke={2.4} /> Ajouter</button>
        </div>
      </div>

      <div className="toolbar">
        <div className="search">
          <Icon name="search" size={16} />
          <input placeholder="Rechercher une entreprise ou un poste…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <select value={fStatus} onChange={e => setFStatus(e.target.value)}>
          <option value="">Tous les statuts</option>
          {JT.STATUSES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <select value={fLoc} onChange={e => setFLoc(e.target.value)}>
          <option value="">Toutes les localisations</option>
          {locations.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {rows.length === 0 ? (
          <EmptyState icon="search" title="Aucun résultat" text="Aucune candidature ne correspond à ta recherche. Essaie d'élargir les filtres." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="jt-table">
              <thead>
                <tr>
                  <th className="sortable" onClick={() => toggleSort('company')}>Entreprise{sortArrow('company')}</th>
                  <th>Poste</th>
                  <th className="sortable" onClick={() => toggleSort('location')}>Localisation{sortArrow('location')}</th>
                  <th>Salaire</th>
                  <th className="sortable" onClick={() => toggleSort('date')}>Date{sortArrow('date')}</th>
                  <th className="sortable" onClick={() => toggleSort('status')}>Statut{sortArrow('status')}</th>
                  <th style={{ width: 90 }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map(c => (
                  <tr key={c.id} onClick={() => onOpen(c.id)}>
                    <td><div className="co-cell"><CoChip c={c} size="sm" /><b>{c.company}</b></div></td>
                    <td>{c.role}</td>
                    <td className="muted">{c.location}</td>
                    <td className="muted">{c.salary}</td>
                    <td className="muted">{fmtDate(c.date)}</td>
                    <td><StatusBadge status={c.status} size="sm" /></td>
                    <td>
                      <div className="row-actions" onClick={e => e.stopPropagation()}>
                        <button className="icon-mini" title="Modifier" onClick={() => onEdit(c.id)}><Icon name="edit" size={15} /></button>
                        <button className="icon-mini danger" title="Supprimer" onClick={() => onDelete(c.id)}><Icon name="trash" size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

window.Pipeline = Pipeline;
window.ListView = ListView;
