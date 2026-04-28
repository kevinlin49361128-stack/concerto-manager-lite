import React, { useState, useEffect } from 'react';
import { useI18n } from '../i18n';
import { useAuth } from '../contexts/AuthContext';
import { auth as authApi } from '../services/api';
import Modal from '../components/Modal';

export default function UsersPage() {
  const { t } = useI18n();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', displayName: '', role: 'editor' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => {
    authApi.listUsers().then(setUsers).catch(() => {});
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authApi.createUser(form);
      setForm({ username: '', password: '', displayName: '', role: 'editor' });
      setShowModal(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('auth_confirm_delete_user'))) return;
    try {
      await authApi.deleteUser(id);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const roleLabel = (role) => {
    if (role === 'admin') return t('auth_role_admin');
    if (role === 'editor') return t('auth_role_editor');
    if (role === 'viewer') return t('auth_role_viewer');
    return role;
  };

  const roleBadgeClass = (role) => {
    if (role === 'admin') return 'badge-stage';
    if (role === 'editor') return 'badge-standby';
    return 'badge-off';
  };

  if (currentUser?.role !== 'admin') {
    return <div className="card"><p>Admin access required.</p></div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>{t('auth_users')}</h2>
        <div className="flex gap-2">
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            {t('auth_add_user')}
          </button>
        </div>
      </div>

      <div className="card">
        {users.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', padding: 16 }}>{t('loading')}</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>{t('auth_display_name')}</th>
                <th>{t('auth_username')}</th>
                <th>{t('auth_role')}</th>
                <th>{t('th_date')}</th>
                <th style={{ width: 80 }}></th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td><strong>{u.display_name || u.username}</strong></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{u.username}</td>
                  <td><span className={`badge ${roleBadgeClass(u.role)}`}>{roleLabel(u.role)}</span></td>
                  <td>{u.created_at?.slice(0, 10)}</td>
                  <td>
                    {u.id !== currentUser.id && (
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(u.id)}>
                        {t('btn_delete')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={showModal} onClose={() => { setShowModal(false); setError(''); }} title={t('auth_add_user')}>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label>{t('auth_display_name')}</label>
              <input
                type="text"
                value={form.displayName}
                onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                placeholder={t('auth_display_name_hint')}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, background: 'var(--input-bg)', color: 'var(--text)' }}
              />
            </div>
            <div className="form-group">
              <label>{t('auth_username')}</label>
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
                style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, background: 'var(--input-bg)', color: 'var(--text)' }}
              />
            </div>
            <div className="form-group">
              <label>{t('auth_password')}</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={4}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, background: 'var(--input-bg)', color: 'var(--text)' }}
              />
            </div>
            <div className="form-group">
              <label>{t('auth_role')}</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, background: 'var(--input-bg)', color: 'var(--text)' }}
              >
                <option value="admin">{t('auth_role_admin')}</option>
                <option value="editor">{t('auth_role_editor')}</option>
                <option value="viewer">{t('auth_role_viewer')}</option>
              </select>
            </div>
            {error && <p style={{ color: 'var(--danger)', fontSize: 13 }}>{error}</p>}
            <div className="flex gap-2" style={{ marginTop: 16, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => { setShowModal(false); setError(''); }}>
                {t('btn_cancel')}
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? t('loading') : t('btn_create')}
              </button>
            </div>
          </form>
      </Modal>
    </div>
  );
}
