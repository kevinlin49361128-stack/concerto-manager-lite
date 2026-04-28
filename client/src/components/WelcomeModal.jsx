import React, { useState, useEffect } from 'react';
import { useI18n } from '../i18n';

const STORAGE_KEY = 'cml-welcome-seen';

const OPEN_SOURCE_DEPS = [
  { name: 'React', license: 'MIT', url: 'https://react.dev' },
  { name: 'Express.js', license: 'MIT', url: 'https://expressjs.com' },
  { name: 'SQLite (better-sqlite3)', license: 'MIT', url: 'https://github.com/WiseLibs/better-sqlite3' },
  { name: 'Konva.js', license: 'MIT', url: 'https://konvajs.org' },
  { name: 'jsPDF', license: 'MIT', url: 'https://github.com/parallax/jsPDF' },
  { name: 'JSZip', license: 'MIT', url: 'https://stuk.github.io/jszip' },
  { name: '@dnd-kit', license: 'MIT', url: 'https://dndkit.com' },
  { name: 'PapaParse', license: 'MIT', url: 'https://www.papaparse.com' },
  { name: 'Noto Sans TC', license: 'SIL OFL 1.1', url: 'https://fonts.google.com/noto/specimen/Noto+Sans+TC' },
];

export default function WelcomeModal() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        setVisible(true);
      }
    } catch {}
  }, []);

  const handleAccept = () => {
    try { localStorage.setItem(STORAGE_KEY, Date.now().toString()); } catch {}
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 10000 }}>
      <div className="modal" style={{ maxWidth: 540, maxHeight: '85vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{t('copyright_title')}</h3>
        </div>

        <div style={{ padding: '20px 24px' }}>
          {/* Version & Copyright */}
          <div style={{
            textAlign: 'center', marginBottom: 20, padding: '16px 0',
            borderBottom: '1px solid var(--border)'
          }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--primary)', letterSpacing: -1 }}>
              Conserto
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8 }}>
              Manager Lite
            </div>
            <div style={{
              display: 'inline-block', padding: '3px 12px', borderRadius: 12,
              background: 'var(--primary-light)', color: 'var(--primary)',
              fontSize: 12, fontWeight: 600
            }}>
              {t('copyright_version')}
            </div>
          </div>

          {/* Copyright Notice */}
          <div style={{
            padding: '12px 16px', borderRadius: 8,
            background: 'var(--bg)', border: '1px solid var(--border)',
            marginBottom: 16, fontSize: 13, lineHeight: 1.7
          }}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{t('copyright_notice')}</div>
            <div style={{ color: 'var(--text-secondary)' }}>{t('copyright_license')}</div>
          </div>

          {/* Open Source Licenses */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
              {t('copyright_opensource')}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 10 }}>
              {t('copyright_opensource_desc')}
            </div>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6,
              fontSize: 12
            }}>
              {OPEN_SOURCE_DEPS.map(dep => (
                <div key={dep.name} style={{
                  padding: '6px 10px', borderRadius: 6,
                  background: 'var(--bg)', border: '1px solid var(--border)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <span style={{ fontWeight: 500 }}>{dep.name}</span>
                  <span style={{
                    padding: '1px 6px', borderRadius: 4, fontSize: 10, fontWeight: 600,
                    background: dep.license === 'SIL OFL 1.1' ? 'var(--tag-group-bg)' : 'var(--primary-light)',
                    color: dep.license === 'SIL OFL 1.1' ? 'var(--tag-group-color)' : 'var(--primary)',
                  }}>
                    {dep.license}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Notices */}
          <div style={{
            fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7,
            padding: '10px 14px', borderRadius: 6,
            background: 'var(--bg)', border: '1px solid var(--border)', marginBottom: 20
          }}>
            <div>{t('copyright_font_notice')}</div>
            <div>{t('copyright_data_notice')}</div>
            <div style={{ marginTop: 8 }}>
              <a
                href="https://kevinlin49361128-stack.github.io/concerto-manager-lite/privacy"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--primary)', textDecoration: 'underline', cursor: 'pointer' }}
                onClick={e => { e.preventDefault(); window.open('https://kevinlin49361128-stack.github.io/concerto-manager-lite/privacy', '_blank'); }}
              >
                {t('copyright_privacy')}
              </a>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-primary" onClick={handleAccept} style={{ minWidth: 180 }}>
            {t('copyright_accept')}
          </button>
        </div>
      </div>
    </div>
  );
}

// Export for use in sidebar "About" button
export function resetWelcome() {
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
}
