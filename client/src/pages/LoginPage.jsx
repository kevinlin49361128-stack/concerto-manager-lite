import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useI18n } from '../i18n';
import { auth as authApi } from '../services/api';

export default function LoginPage() {
  const { t } = useI18n();
  const { authStatus, login } = useAuth();
  const isSetup = !authStatus.configured || authStatus.userCount === 0;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isSetup) {
        const res = await authApi.setup({ username, password, displayName: displayName || username });
        login(res.token, res.user);
      } else {
        const res = await authApi.login({ username, password });
        login(res.token, res.user);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h1>{t('app_name')}</h1>
          <p>{t('app_subtitle')}</p>
        </div>

        <h2 className="login-title">
          {isSetup ? (t('auth_setup_title') || 'Initial Setup') : (t('auth_login_title') || 'Login')}
        </h2>

        {isSetup && (
          <p className="login-hint">
            {t('auth_setup_hint') || 'Create the administrator account to get started.'}
          </p>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          {isSetup && (
            <div className="form-field">
              <label>{t('auth_display_name') || 'Display Name'}</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t('auth_display_name_hint') || 'Your name'}
                autoComplete="name"
              />
            </div>
          )}

          <div className="form-field">
            <label>{t('auth_username') || 'Username'}</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t('auth_username') || 'Username'}
              required
              autoComplete="username"
              autoFocus
            />
          </div>

          <div className="form-field">
            <label>{t('auth_password') || 'Password'}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('auth_password') || 'Password'}
              required
              autoComplete={isSetup ? 'new-password' : 'current-password'}
              minLength={4}
            />
          </div>

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading
              ? (t('loading') || 'Loading...')
              : isSetup
                ? (t('auth_create_admin') || 'Create Admin Account')
                : (t('auth_login') || 'Login')
            }
          </button>
        </form>

        <div className="login-footer">
          <span>{t('copyright_footer')}</span>
        </div>
      </div>
    </div>
  );
}
