import React, { useState, useEffect } from 'react';
import { useI18n } from '../i18n';
import { venues } from '../services/api';
import Modal from '../components/Modal';

const emptyForm = { name: '', address: '', notes: '' };

export default function VenuesPage() {
  const { t } = useI18n();
  const [list, setList] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [seeding, setSeeding] = useState(false);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    venues.list(params).then(setList).catch(console.error);
  };

  useEffect(() => { load(); }, [search]);
  useEffect(() => {
    venues.listTemplates().then(all => {
      setTemplates(all.filter(t => t.builtin));
    }).catch(console.error);
  }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (venue) => {
    setEditing(venue);
    setForm({ name: venue.name || '', address: venue.address || '', notes: venue.notes || '' });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return alert(t('venues_name_required'));
    if (editing) { await venues.update(editing.id, form); }
    else { await venues.create({ ...form, spaces: [{ name: 'Main Stage', type: 'stage_only', width: 800, height: 600 }] }); }
    setModalOpen(false); load();
  };

  const handleDelete = async (id) => {
    if (!confirm(t('venues_confirm_delete'))) return;
    await venues.delete(id); load();
  };

  const handleImportTemplate = async (tpl) => {
    await venues.create({
      name: tpl.name_zh || tpl.name,
      address: tpl.address || '',
      notes: tpl.notes || '',
      spaces: tpl.spaces || [],
    });
    load();
  };

  const handleSeedBuiltin = async () => {
    setSeeding(true);
    try {
      const res = await venues.seedBuiltin();
      load();
      if (res.imported > 0) {
        alert(`已匯入 ${res.imported} 個場地（跳過 ${res.skipped} 個已存在）`);
      } else {
        alert('所有內建場地已存在，無需匯入');
      }
    } catch (e) {
      alert('匯入失敗: ' + e.message);
    }
    setSeeding(false);
  };

  const setField = (key, value) => setForm(f => ({ ...f, [key]: value }));

  // Filter templates by search term and exclude already-imported ones
  const importedNames = new Set(list.map(v => v.name));
  const filteredTemplates = templates.filter(tpl => {
    if (importedNames.has(tpl.name_zh) || importedNames.has(tpl.name)) return false;
    if (!search) return true;
    const s = search.toLowerCase();
    return (tpl.name_zh || '').toLowerCase().includes(s)
      || (tpl.name || '').toLowerCase().includes(s)
      || (tpl.address || '').toLowerCase().includes(s)
      || (tpl.city || '').toLowerCase().includes(s);
  });

  return (
    <div>
      <div className="page-header">
        <h2>{t('venues_title')}</h2>
        <div className="flex gap-2">
          <button className="btn btn-secondary" onClick={handleSeedBuiltin} disabled={seeding}>
            {seeding ? '...' : '⬇ 匯入全部內建場地'}
          </button>
          <button className="btn btn-primary" onClick={openCreate}>{t('venues_add')}</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <input placeholder={t('venues_search')} value={search} onChange={e => setSearch(e.target.value)}
          style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6 }} />
      </div>

      {/* User venues */}
      <div className="card">
        {list.length === 0 ? (
          <div className="empty-state"><p>{t('venues_empty')}</p></div>
        ) : (
          <div className="table-container">
            <table>
              <thead><tr><th>{t('th_name')}</th><th>{t('th_address')}</th><th>{t('th_spaces')}</th><th>{t('th_notes')}</th><th></th></tr></thead>
              <tbody>
                {list.map(v => (
                  <tr key={v.id}>
                    <td><strong>{v.name}</strong></td>
                    <td>{v.address || t('no_data')}</td>
                    <td>{t('venues_spaces_count', { n: v.spaces?.length || 0 })}</td>
                    <td>{v.notes || t('no_data')}</td>
                    <td className="text-right">
                      <button className="btn btn-sm btn-secondary" onClick={() => openEdit(v)}>{t('btn_edit')}</button>{' '}
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(v.id)}>{t('btn_delete')}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Built-in venue templates */}
      {filteredTemplates.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3 style={{ marginBottom: 12, color: 'var(--text-secondary)' }}>{t('venues_builtin_title') || '內建場地資料庫'}</h3>
          <div className="card">
            <div className="table-container">
              <table>
                <thead><tr><th>{t('th_name')}</th><th>{t('th_address')}</th><th style={{ minWidth: 60 }}>{t('venues_city') || '城市'}</th><th>{t('th_notes')}</th><th></th></tr></thead>
                <tbody>
                  {filteredTemplates.map(tpl => (
                    <tr key={tpl.id}>
                      <td><strong>{tpl.name_zh || tpl.name}</strong><br /><span style={{ fontSize: '0.85em', color: 'var(--text-secondary)' }}>{tpl.name}</span></td>
                      <td>{tpl.address || t('no_data')}</td>
                      <td>{tpl.city || '-'}</td>
                      <td style={{ fontSize: '0.9em' }}>{tpl.notes || t('no_data')}</td>
                      <td className="text-right">
                        <button className="btn btn-sm btn-primary" onClick={() => handleImportTemplate(tpl)}>{t('venues_import') || '匯入'}</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}
        title={editing ? t('venues_edit') : t('venues_add').replace('+ ', '')}
        footer={<>
          <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>{t('btn_cancel')}</button>
          <button className="btn btn-primary" onClick={handleSave}>{t('btn_save')}</button>
        </>}
      >
        <div className="form-group"><label>{t('th_name')} *</label><input value={form.name} onChange={e => setField('name', e.target.value)} /></div>
        <div className="form-group"><label>{t('th_address')}</label><input value={form.address} onChange={e => setField('address', e.target.value)} /></div>
        <div className="form-group"><label>{t('th_notes')}</label><textarea rows={3} value={form.notes} onChange={e => setField('notes', e.target.value)} /></div>
      </Modal>
    </div>
  );
}
