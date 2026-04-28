import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { useI18n } from './i18n';
import { useAuth } from './contexts/AuthContext';
import Dashboard from './pages/Dashboard';
import MembersPage from './pages/MembersPage';
import PiecesPage from './pages/PiecesPage';
import VenuesPage from './pages/VenuesPage';
import ConcertsPage from './pages/ConcertsPage';
import ConcertDetail from './pages/ConcertDetail';
import LoginPage from './pages/LoginPage';
import { trackEvent } from './utils/analytics';
import UsersPage from './pages/UsersPage';
import WelcomeModal, { resetWelcome } from './components/WelcomeModal';
import OnboardingGuide from './components/OnboardingGuide';
import LanguagePicker from './components/LanguagePicker';

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('cml-theme');
    if (saved) return saved;
  } catch {}
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const { t, lang, setLang } = useI18n();
  const { user, authStatus, logout } = useAuth();
  const [theme, setThemeState] = useState(getInitialTheme);

  const setTheme = (th) => {
    setThemeState(th);
    document.documentElement.setAttribute('data-theme', th);
    try { localStorage.setItem('cml-theme', th); } catch {}
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    trackEvent('page_view', { path: window.location.pathname });
  }, []);

  // Loading state
  if (authStatus.loading) {
    return (
      <div className="login-page">
        <div className="login-card" style={{ textAlign: 'center' }}>
          <div className="login-header">
            <h1>{t('app_name')}</h1>
            <p>{t('loading')}</p>
          </div>
        </div>
      </div>
    );
  }

  // Auth required but not logged in
  if (authStatus.configured && !user) {
    return <LoginPage />;
  }

  // No auth configured and no users — show setup
  if (!authStatus.configured && authStatus.userCount === 0 && !user) {
    return <LoginPage />;
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>{t('app_name')}</h1>
          <p>{t('app_subtitle')}</p>
        </div>
        <nav>
          <ul className="sidebar-nav">
            <li className="sidebar-section">{t('nav_overview')}</li>
            <li><NavLink to="/" end>{t('nav_dashboard')}</NavLink></li>

            <li className="sidebar-section">{t('nav_library')}</li>
            <li><NavLink to="/members">{t('nav_member_pool')}</NavLink></li>
            <li><NavLink to="/pieces">{t('nav_piece_library')}</NavLink></li>
            <li><NavLink to="/venues">{t('nav_venue_library')}</NavLink></li>

            <li className="sidebar-section">{t('nav_concerts')}</li>
            <li><NavLink to="/concerts">{t('nav_all_concerts')}</NavLink></li>

            {user?.role === 'admin' && (
              <>
                <li className="sidebar-section">{t('nav_system') || 'System'}</li>
                <li><NavLink to="/users">{t('auth_users')}</NavLink></li>
              </>
            )}
          </ul>
        </nav>

        <div className="sidebar-lang">
          <div className="sidebar-section">{t('theme_label')}</div>
          <div className="lang-switcher" style={{ flexWrap: 'wrap' }}>
            <button className={`lang-btn ${theme === 'light' ? 'active' : ''}`} onClick={() => setTheme('light')}>
              ☀ {t('theme_light')}
            </button>
            <button className={`lang-btn ${theme === 'dark' ? 'active' : ''}`} onClick={() => setTheme('dark')}>
              ☾ {t('theme_dark')}
            </button>
            <button className={`lang-btn ${theme === 'premium' ? 'active' : ''}`} onClick={() => setTheme('premium')} style={{ width: '100%', marginTop: 4 }}>
              ★ Premium
            </button>
            <button className={`lang-btn ${theme === 'style04' ? 'active' : ''}`} onClick={() => setTheme('style04')} style={{ width: '100%', marginTop: 4 }}>
              ♛ Grand
            </button>
          </div>
          <div className="sidebar-section" style={{ paddingTop: 12 }}>{t('lang_label')}</div>
          <div className="lang-switcher">
            <button className={`lang-btn ${lang === 'en' ? 'active' : ''}`} onClick={() => setLang('en')}>EN</button>
            <button className={`lang-btn ${lang === 'zh-TW' ? 'active' : ''}`} onClick={() => setLang('zh-TW')}>TW</button>
          </div>
        </div>

        {user && (
          <div className="sidebar-user">
            <div className="sidebar-user-name">{user.displayName || user.display_name || user.username}</div>
            <div className="sidebar-user-role">{user.role}</div>
            <button className="sidebar-logout-btn" onClick={logout}>
              {t('auth_logout') || 'Logout'}
            </button>
          </div>
        )}

        <div className="sidebar-copyright">
          <button className="sidebar-about-btn" onClick={() => { localStorage.removeItem('cml-onboarding-done'); window.location.reload(); }}
            style={{ marginBottom: 4 }}>
            {t('nav_guide')}
          </button>
          <button className="sidebar-about-btn" onClick={() => resetWelcome() || window.location.reload()}>
            {t('copyright_about')}
          </button>
          <button className="sidebar-about-btn" onClick={() => window.open('https://kevinlin49361128-stack.github.io/concerto-manager-lite/privacy', '_blank')}>
            {t('copyright_privacy')}
          </button>
          <div className="sidebar-copyright-text">{t('copyright_footer')}</div>
          <div className="sidebar-copyright-text">{t('copyright_notice')}</div>
        </div>
      </aside>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/members" element={<MembersPage />} />
          <Route path="/pieces" element={<PiecesPage />} />
          <Route path="/venues" element={<VenuesPage />} />
          <Route path="/concerts" element={<ConcertsPage />} />
          <Route path="/concerts/:id" element={<ConcertDetail />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <WelcomeModal />
      <LanguagePicker />
      <OnboardingGuide />
    </div>
  );
}
