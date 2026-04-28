import React, { useState, useEffect, useMemo } from 'react';
import { useI18n } from '../i18n';
import { pieces } from '../services/api';
import Modal from '../components/Modal';

const emptyForm = { title: '', composer: '', catalog_number: '', duration_minutes: '', notes: '' };

export default function PiecesPage() {
  const { t } = useI18n();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [composerFilter, setComposerFilter] = useState('');
  const [sortKey, setSortKey] = useState('composer');
  const [sortDir, setSortDir] = useState('asc');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = () => {
    pieces.list({}).then(setList).catch(console.error);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (piece) => {
    setEditing(piece);
    setForm({ title: piece.title || '', composer: piece.composer || '', catalog_number: piece.catalog_number || '', duration_minutes: piece.duration_minutes || '', notes: piece.notes || '' });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return alert(t('pieces_title_required'));
    const data = { ...form, duration_minutes: form.duration_minutes ? parseInt(form.duration_minutes) : null };
    if (editing) { await pieces.update(editing.id, data); }
    else { await pieces.create(data); }
    setModalOpen(false); load();
  };

  const handleDelete = async (id) => {
    if (!confirm(t('pieces_confirm_delete'))) return;
    await pieces.delete(id); load();
  };

  const handleSeed = async () => {
    if (!confirm(t('pieces_seed_confirm'))) return;
    try {
      const res = await pieces.seed();
      alert(t('pieces_seed_done', { n: res.inserted }));
      load();
    } catch (e) {
      alert('Error: ' + e.message);
    }
  };

  const composers = useMemo(() => {
    const set = new Set(list.map(p => p.composer).filter(Boolean));
    return [...set].sort();
  }, [list]);

  const filtered = useMemo(() => {
    let items = list;
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(p =>
        (p.title || '').toLowerCase().includes(q) ||
        (p.composer || '').toLowerCase().includes(q) ||
        (p.catalog_number || '').toLowerCase().includes(q)
      );
    }
    if (composerFilter) {
      items = items.filter(p => p.composer === composerFilter);
    }
    items = [...items].sort((a, b) => {
      let va, vb;
      if (sortKey === 'title') { va = (a.title || '').toLowerCase(); vb = (b.title || '').toLowerCase(); }
      else if (sortKey === 'composer') { va = (a.composer || '').toLowerCase(); vb = (b.composer || '').toLowerCase(); }
      else if (sortKey === 'catalog_number') { va = (a.catalog_number || '').toLowerCase(); vb = (b.catalog_number || '').toLowerCase(); }
      else if (sortKey === 'movements') { va = (a.movements_json || []).length; vb = (b.movements_json || []).length; }
      else if (sortKey === 'duration') { va = a.duration_minutes || 0; vb = b.duration_minutes || 0; }
      else { va = ''; vb = ''; }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return items;
  }, [list, search, composerFilter, sortKey, sortDir]);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const sortIcon = (key) => {
    if (sortKey !== key) return ' ↕';
    return sortDir === 'asc' ? ' ↑' : ' ↓';
  };

  const thStyle = { cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' };

  const setField = (key, value) => setForm(f => ({ ...f, [key]: value }));
  const formatDuration = (min) => {
    if (!min) return t('no_data');
    if (min < 60) return `${min} min`;
    return `${Math.floor(min / 60)}h ${min % 60}m`;
  };

  return (
    <div>
      <div className="page-header">
        <h2>{t('pieces_title')}</h2>
        <div className="flex gap-2">
          <button className="btn btn-secondary" onClick={handleSeed}>{t('pieces_seed')}</button>
          <button className="btn btn-primary" onClick={openCreate}>{t('pieces_add')}</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <input placeholder={t('pieces_search')} value={search} onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 200, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6 }} />
          <select value={composerFilter} onChange={e => setComposerFilter(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, minWidth: 180 }}>
            <option value="">{t('pieces_all_composers')}</option>
            {composers.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
            {filtered.length} / {list.length}
          </span>
        </div>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state"><p>{list.length === 0 ? t('pieces_empty') : t('pieces_no_match')}</p></div>
        ) : (
          <div className="table-container">
            <table>
              <thead><tr>
                <th style={thStyle} onClick={() => toggleSort('title')}>{t('th_title')}{sortIcon('title')}</th>
                <th style={thStyle} onClick={() => toggleSort('composer')}>{t('th_composer')}{sortIcon('composer')}</th>
                <th style={thStyle} onClick={() => toggleSort('catalog_number')}>{t('pieces_catalog_number')}{sortIcon('catalog_number')}</th>
                <th style={thStyle} onClick={() => toggleSort('movements')}>{t('pieces_movements')}{sortIcon('movements')}</th>
                <th style={thStyle} onClick={() => toggleSort('duration')}>{t('th_duration')}{sortIcon('duration')}</th>
                <th></th>
              </tr></thead>
              <tbody>
                {filtered.map(p => {
                  const mvts = p.movements_json || [];
                  return (
                  <tr key={p.id}>
                    <td><strong>{p.title}</strong></td>
                    <td>{p.composer || t('no_data')}</td>
                    <td style={{ fontSize: 12, fontFamily: 'monospace' }}>{p.catalog_number || t('no_data')}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{mvts.length > 0 ? `${mvts.length} mvt` : t('no_data')}</td>
                    <td>{formatDuration(p.duration_minutes)}</td>
                    <td className="text-right">
                      <button className="btn btn-sm btn-secondary" onClick={() => openEdit(p)}>{t('btn_edit')}</button>{' '}
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id)}>{t('btn_delete')}</button>
                    </td>
                  </tr>
                  );})}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}
        title={editing ? t('pieces_edit') : t('pieces_add').replace('+ ', '')}
        footer={<>
          <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>{t('btn_cancel')}</button>
          <button className="btn btn-primary" onClick={handleSave}>{t('btn_save')}</button>
        </>}
      >
        <div className="form-group"><label>{t('th_title')} *</label><input value={form.title} onChange={e => setField('title', e.target.value)} /></div>
        <div className="form-row">
          <div className="form-group"><label>{t('th_composer')}</label><input value={form.composer} onChange={e => setField('composer', e.target.value)} /></div>
          <div className="form-group"><label>{t('pieces_catalog_number')}</label><input value={form.catalog_number} onChange={e => setField('catalog_number', e.target.value)} placeholder="Op. 67, BWV 1046, K. 550..." /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>{t('pieces_duration_label')}</label><input type="number" value={form.duration_minutes} onChange={e => setField('duration_minutes', e.target.value)} /></div>
        </div>
        <div className="form-group"><label>{t('th_notes')}</label><textarea rows={3} value={form.notes} onChange={e => setField('notes', e.target.value)} /></div>
      </Modal>
    </div>
  );
}
