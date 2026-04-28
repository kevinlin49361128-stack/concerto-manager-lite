import React, { useState } from 'react';
import { useI18n } from '../i18n';

/**
 * A floating "?" help button that shows contextual help tips.
 * Can be placed on any page via `<HelpButton tips={[...]} />`.
 */
export default function HelpButton({ tips }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Floating ? button */}
      <button
        onClick={() => setOpen(true)}
        title={t('help_button_title')}
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          width: 44,
          height: 44,
          borderRadius: '50%',
          border: '2px solid var(--primary)',
          background: 'var(--card-bg)',
          color: 'var(--primary)',
          fontSize: 20,
          fontWeight: 700,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
          transition: 'all 0.2s',
          zIndex: 900,
          lineHeight: 1,
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = '#fff'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'var(--card-bg)'; e.currentTarget.style.color = 'var(--primary)'; }}
      >
        ?
      </button>

      {/* Help modal */}
      {open && (
        <div className="modal-overlay" style={{ zIndex: 1050 }} onClick={e => e.target === e.currentTarget && setOpen(false)}>
          <div className="modal" style={{ maxWidth: 480, position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <span style={{ fontSize: 28, lineHeight: 1 }}>💡</span>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                {t('help_title')}
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {tips.map((tip, i) => (
                <div key={i} style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  padding: '12px 14px',
                }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>
                    {tip.icon && <span style={{ marginRight: 6 }}>{tip.icon}</span>}
                    {tip.title}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {tip.body}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 18, textAlign: 'right' }}>
              <button className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>
                {t('btn_close')}
              </button>
            </div>

            <button
              onClick={() => setOpen(false)}
              style={{
                position: 'absolute', top: 12, right: 12,
                background: 'none', border: 'none',
                fontSize: 18, color: 'var(--text-secondary)', cursor: 'pointer', lineHeight: 1,
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}
