import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import { concerts, members, pieces, venues, dataExport } from '../services/api';

export default function Dashboard() {
  const { t } = useI18n();
  const [stats, setStats] = useState({ concerts: 0, members: 0, pieces: 0, venues: 0 });
  const [recentConcerts, setRecentConcerts] = useState([]);

  useEffect(() => {
    Promise.all([
      concerts.list().catch(() => []),
      members.list().catch(() => []),
      pieces.list().catch(() => []),
      venues.list().catch(() => []),
    ]).then(([c, m, p, v]) => {
      setStats({ concerts: c.length, members: m.length, pieces: p.length, venues: v.length });
      setRecentConcerts(c.slice(0, 5));
    });
  }, []);

  return (
    <div>
      <div className="page-header">
        <h2>{t('dashboard_title')}</h2>
        <Link to="/concerts" className="btn btn-primary">{t('new_concert')}</Link>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="card text-center">
          <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--primary)' }}>{stats.concerts}</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{t('dashboard_concerts')}</div>
        </div>
        <div className="card text-center">
          <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--success)' }}>{stats.members}</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{t('dashboard_members')}</div>
        </div>
        <div className="card text-center">
          <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--warning)' }}>{stats.pieces}</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{t('dashboard_pieces')}</div>
        </div>
        <div className="card text-center">
          <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--secondary)' }}>{stats.venues}</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{t('dashboard_venues')}</div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 16 }}>{t('dashboard_recent')}</h3>
        {recentConcerts.length === 0 ? (
          <div className="empty-state">
            <p>{t('dashboard_empty')}</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{t('th_name')}</th>
                <th>{t('th_date')}</th>
                <th>{t('th_venue')}</th>
                <th>{t('th_status')}</th>
                <th>{t('th_members')}</th>
                <th>{t('th_pieces')}</th>
              </tr>
            </thead>
            <tbody>
              {recentConcerts.map(c => (
                <tr key={c.id}>
                  <td><Link to={`/concerts/${c.id}`}>{c.name}</Link></td>
                  <td>{c.date || t('no_data')}</td>
                  <td>{c.venue_name || t('no_data')}</td>
                  <td><span className={`status-badge status-${c.status}`}>{t(`status_${c.status}`)}</span></td>
                  <td>{c.member_count}</td>
                  <td>{c.piece_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Export / Import */}
      <div className="grid-2" style={{ marginTop: 16 }}>
        <div className="card">
          <h3 style={{ marginBottom: 8 }}>{t('btn_export')}</h3>
          <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
            <a href={dataExport.l1()} className="btn btn-secondary btn-sm" target="_blank" rel="noreferrer">L1 Full Export (ZIP)</a>
            <a href={dataExport.l3('members')} className="btn btn-secondary btn-sm" target="_blank" rel="noreferrer">Members CSV</a>
            <a href={dataExport.l3('pieces')} className="btn btn-secondary btn-sm" target="_blank" rel="noreferrer">Pieces CSV</a>
          </div>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 8 }}>{t('import_title')}</h3>
          <div className="flex gap-2 items-center">
            <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
              {t('import_select_file')}
              <input type="file" accept=".zip" hidden onChange={async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const mode = confirm(t('import_confirm_restore')) ? 'restore' : 'merge';
                const formData = new FormData();
                formData.append('file', file);
                formData.append('mode', mode);
                try {
                  await dataExport.importZip(formData);
                  alert(t('import_success'));
                  window.location.reload();
                } catch (err) {
                  alert(t('import_error') + ': ' + err.message);
                }
                e.target.value = '';
              }} />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
