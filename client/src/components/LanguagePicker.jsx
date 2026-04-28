import React, { useState, useEffect } from 'react';
import { useI18n } from '../i18n';

const STORAGE_KEY = 'cml-lang-chosen';

export function resetLanguageChoice() {
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
}

const fadeKeyframes = `
@keyframes langPickerFadeIn {
  from { opacity: 0; transform: translateY(12px) scale(0.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes langOverlayFadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
`;

export default function LanguagePicker() {
  const { setLang } = useI18n();
  const [show, setShow] = useState(false);
  const [hovered, setHovered] = useState(null);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setShow(true);
    } catch {}
  }, []);

  const pick = (lang) => {
    setLang(lang);
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch {}
    setShow(false);
  };

  if (!show) return null;

  const languages = [
    { code: 'en',    flag: 'EN', label: 'English',            subtitle: 'English' },
    { code: 'zh-TW', flag: 'TW', label: '\u7E41\u9AD4\u4E2D\u6587', subtitle: 'Traditional Chinese' },
  ];

  const overlayStyle = {
    position: 'fixed',
    inset: 0,
    zIndex: 1200,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(0, 0, 0, 0.55)',
    backdropFilter: 'blur(6px)',
    WebkitBackdropFilter: 'blur(6px)',
    animation: 'langOverlayFadeIn 0.35s ease-out',
  };

  const panelStyle = {
    background: 'var(--card-bg)',
    borderRadius: 'var(--radius)',
    border: '1px solid var(--border)',
    padding: '40px 44px 36px',
    maxWidth: 480,
    width: '90vw',
    textAlign: 'center',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    animation: 'langPickerFadeIn 0.4s ease-out',
  };

  const iconStyle = {
    fontSize: 44,
    lineHeight: 1,
    marginBottom: 16,
    userSelect: 'none',
  };

  const titleStyle = {
    fontSize: 20,
    fontWeight: 700,
    color: 'var(--text)',
    margin: '0 0 4px',
    lineHeight: 1.4,
  };

  const subtitleStyle = {
    fontSize: 15,
    color: 'var(--text)',
    opacity: 0.65,
    margin: '0 0 32px',
    lineHeight: 1.4,
  };

  const cardsContainerStyle = {
    display: 'flex',
    gap: 16,
    justifyContent: 'center',
    flexWrap: 'wrap',
  };

  const cardBase = {
    width: 180,
    padding: '28px 16px 24px',
    borderRadius: 'var(--radius)',
    border: '2px solid var(--border)',
    background: 'var(--bg)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    userSelect: 'none',
  };

  const cardHoverStyle = {
    borderColor: 'var(--primary)',
    background: 'var(--card-bg)',
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
  };

  const flagBadgeBase = {
    width: 48,
    height: 48,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    fontWeight: 800,
    letterSpacing: 1,
    color: 'var(--text)',
    background: 'var(--border)',
    transition: 'all 0.2s ease',
  };

  const flagBadgeHover = {
    background: 'var(--primary)',
    color: '#fff',
  };

  return (
    <>
      <style>{fadeKeyframes}</style>
      <div style={overlayStyle}>
        <div style={panelStyle}>
          <div style={iconStyle}>{'🌐'}</div>
          <h2 style={titleStyle}>Choose Your Language</h2>
          <p style={subtitleStyle}>{'\u9078\u64C7\u60A8\u7684\u8A9E\u8A00'}</p>

          <div style={cardsContainerStyle}>
            {languages.map((lang) => {
              const isHovered = hovered === lang.code;
              return (
                <div
                  key={lang.code}
                  style={{
                    ...cardBase,
                    ...(isHovered ? cardHoverStyle : {}),
                  }}
                  onMouseEnter={() => setHovered(lang.code)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => pick(lang.code)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      pick(lang.code);
                    }
                  }}
                >
                  <div
                    style={{
                      ...flagBadgeBase,
                      ...(isHovered ? flagBadgeHover : {}),
                    }}
                  >
                    {lang.flag}
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text)' }}>
                    {lang.label}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text)', opacity: 0.5 }}>
                    {lang.subtitle}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
