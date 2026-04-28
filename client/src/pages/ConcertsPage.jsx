import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { concerts, venues } from '../services/api';
import Modal from '../components/Modal';
import HelpButton from '../components/HelpButton';

const emptyForm = { name: '', date: '', performance_start_time: '', organizer: '', venue_id: '', notes: '' };

export default function ConcertsPage() {
  const { t } = useI18n();
  const [list, setList] = useState([]);
  const [tab, setTab] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [venueList, setVenueList] = useState([]);

  const load = () => {
    const params = {};
    if (tab) params.status = tab;
    concerts.list(params).then(setList).catch(console.error);
  };

  useEffect(() => { load(); }, [tab]);
  useEffect(() => { venues.list().then(setVenueList).catch(() => {}); }, []);

  const openCreate = () => { setForm(emptyForm); setModalOpen(true); };

  const handleSave = async () => {
    if (!form.name.trim()) return alert(t('venues_name_required'));
    await concerts.create(form);
    setModalOpen(false); load();
  };

  const handleDelete = async (id) => {
    if (!confirm(t('concerts_confirm_delete'))) return;
    await concerts.delete(id); load();
  };

  const handleArchive = async (id) => { await concerts.archive(id); load(); };

  const setField = (key, value) => setForm(f => ({ ...f, [key]: value }));

  const helpTips = [
    { icon: '🎵', title: t('help_concerts_tip1_title'), body: t('help_concerts_tip1_body') },
    { icon: '👥', title: t('help_concerts_tip2_title'), body: t('help_concerts_tip2_body') },
    { icon: '💺', title: t('help_concerts_tip3_title'), body: t('help_concerts_tip3_body') },
    { icon: '📄', title: t('help_concerts_tip4_title'), body: t('help_concerts_tip4_body') },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>{t('concerts_title')}</h2>
        <button className="btn btn-primary" onClick={openCreate}>{t('new_concert')}</button>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === '' ? 'active' : ''}`} onClick={() => setTab('')}>{t('status_all')}</button>
        <button className={`tab ${tab === 'draft' ? 'active' : ''}`} onClick={() => setTab('draft')}>{t('status_draft')}</button>
        <button className={`tab ${tab === 'active' ? 'active' : ''}`} onClick={() => setTab('active')}>{t('status_active')}</button>
        <button className={`tab ${tab === 'archived' ? 'active' : ''}`} onClick={() => setTab('archived')}>{t('status_archived')}</button>
      </div>

      <div className="card">
        {list.length === 0 ? (
          <div className="empty-state"><p>{t('concerts_empty')}</p></div>
        ) : (
          <div className="table-container">
            <table>
              <thead><tr><th>{t('th_name')}</th><th>{t('th_date')}</th><th>{t('th_venue')}</th><th>{t('th_status')}</th><th>{t('th_members')}</th><th>{t('th_pieces')}</th><th></th></tr></thead>
              <tbody>
                {list.map(c => (
                  <tr key={c.id}>
                    <td><Link to={`/concerts/${c.id}`}><strong>{c.name}</strong></Link></td>
                    <td>{c.date || t('no_data')}</td>
                    <td>{c.venue_name || t('no_data')}</td>
                    <td><span className={`status-badge status-${c.status}`}>{t(`status_${c.status}`)}</span></td>
                    <td>{c.member_count}</td>
                    <td>{c.piece_count}</td>
                    <td className="text-right">
                      {c.status !== 'archived' && <button className="btn btn-sm btn-secondary" onClick={() => handleArchive(c.id)}>{t('btn_archive')}</button>}{' '}
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.id)}>{t('btn_delete')}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={t('concerts_new')}
        footer={<>
          <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>{t('btn_cancel')}</button>
          <button className="btn btn-primary" onClick={handleSave}>{t('btn_create')}</button>
        </>}
      >
        <div className="form-group"><label>{t('th_name')} *</label><input value={form.name} onChange={e => setField('name', e.target.value)} placeholder={t('concerts_name_hint')} /></div>
        <div className="form-row">
          <div className="form-group"><label>{t('th_date')}</label><input type="date" value={form.date} onChange={e => setField('date', e.target.value)} /></div>
          <div className="form-group"><label>{t('concerts_start_time')}</label><input type="time" value={form.performance_start_time} onChange={e => setField('performance_start_time', e.target.value)} /></div>
        </div>
        <div className="form-group">
          <label>{t('th_venue')}</label>
          <select value={form.venue_id} onChange={e => setField('venue_id', e.target.value)}>
            <option value="">{t('select_venue')}</option>
            {venueList.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
        </div>
        <div className="form-group"><label>{t('concerts_organizer')}</label><input value={form.organizer} onChange={e => setField('organizer', e.target.value)} /></div>
        <div className="form-group"><label>{t('th_notes')}</label><textarea rows={3} value={form.notes} onChange={e => setField('notes', e.target.value)} /></div>
      </Modal>

      <HelpButton tips={helpTips} />
    </div>
  );
}
