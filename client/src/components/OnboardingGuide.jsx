import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n';
import { concerts as concertsApi } from '../services/api';

const STORAGE_KEY = 'cml-onboarding-done';

export function resetOnboarding() {
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
}

// ── Step definitions ──────────────────────────────────────────────────────────
function useSteps(t, navigate, onClose, seedDemo) {
  return [
    {
      icon: '🎼',
      title: t('guide_step1_title'),
      body: t('guide_step1_body'),
      tip: t('guide_step1_tip'),
      action: null,
    },
    {
      icon: '🏛',
      title: t('guide_step2_title'),
      body: t('guide_step2_body'),
      tip: t('guide_step2_tip'),
      action: {
        label: t('guide_goto_venues'),
        fn: () => { navigate('/venues'); onClose(); },
      },
    },
    {
      icon: '🎵',
      title: t('guide_step3_title'),
      body: t('guide_step3_body'),
      tip: t('guide_step3_tip'),
      action: {
        label: t('guide_goto_pieces'),
        fn: () => { navigate('/pieces'); onClose(); },
      },
    },
    {
      icon: '👥',
      title: t('guide_step4_title'),
      body: t('guide_step4_body'),
      tip: t('guide_step4_tip'),
      action: {
        label: t('guide_goto_members'),
        fn: () => { navigate('/members'); onClose(); },
      },
    },
    {
      icon: '🎶',
      title: t('guide_step5_title'),
      body: t('guide_step5_body'),
      tip: t('guide_step5_tip'),
      action: {
        label: t('guide_goto_concerts'),
        fn: () => { navigate('/concerts'); onClose(); },
      },
    },
    {
      icon: '🚀',
      title: t('guide_step6_title'),
      body: t('guide_step6_body'),
      tip: t('guide_step6_tip'),
      action: {
        label: t('guide_seed_demo'),
        fn: seedDemo,
      },
    },
  ];
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function OnboardingGuide() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    try {
      const done = localStorage.getItem(STORAGE_KEY);
      if (!done) setOpen(true);
    } catch {}
  }, []);

  const close = () => {
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch {}
    setOpen(false);
  };

  const seedDemo = async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      const result = await concertsApi.seedDemo();
      close();
      navigate(`/concerts/${result.concert_id}`);
    } catch (err) {
      alert(t('guide_seed_error') + ': ' + err.message);
    } finally {
      setSeeding(false);
    }
  };

  const steps = useSteps(t, navigate, close, seedDemo);
  const current = steps[step];
  const isLast = step === steps.length - 1;

  if (!open) return null;

  return (
    <div className="modal-overlay" style={{ zIndex: 1100 }} onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="modal" style={{ maxWidth: 520, position: 'relative' }}>
        {/* Progress dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 20 }}>
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              style={{
                width: i === step ? 20 : 8,
                height: 8,
                borderRadius: 4,
                border: 'none',
                background: i === step ? 'var(--primary)' : 'var(--border)',
                transition: 'all 0.25s',
                cursor: 'pointer',
                padding: 0,
              }}
            />
          ))}
        </div>

        {/* Icon + title */}
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 48, lineHeight: 1, marginBottom: 12 }}>{current.icon}</div>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>{current.title}</h3>
        </div>

        {/* Body */}
        <p style={{
          fontSize: 14,
          color: 'var(--text)',
          lineHeight: 1.75,
          whiteSpace: 'pre-line',
          background: 'var(--bg)',
          borderRadius: 'var(--radius)',
          padding: '14px 16px',
          border: '1px solid var(--border)',
          marginBottom: current.tip ? 10 : 20,
        }}>
          {current.body}
        </p>

        {/* Tip */}
        {current.tip && (
          <p style={{
            fontSize: 12,
            color: 'var(--text-secondary)',
            background: 'var(--primary-light)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: '8px 12px',
            marginBottom: 20,
            lineHeight: 1.6,
          }}>
            {current.tip}
          </p>
        )}

        {/* Footer actions */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={close}
            style={{ color: 'var(--text-secondary)', fontSize: 12 }}
          >
            {t('guide_skip')}
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            {step > 0 && (
              <button className="btn btn-secondary btn-sm" onClick={() => setStep(s => s - 1)}>
                {t('guide_prev')}
              </button>
            )}

            {current.action && (
              <button className="btn btn-secondary btn-sm" onClick={current.action.fn}
                disabled={seeding}
                style={{ color: 'var(--primary)', borderColor: 'var(--primary)' }}>
                {seeding ? t('loading') : current.action.label}
              </button>
            )}

            {!isLast ? (
              <button className="btn btn-primary btn-sm" onClick={() => setStep(s => s + 1)}>
                {t('guide_next')}
              </button>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={close}>
                {t('guide_done')}
              </button>
            )}
          </div>
        </div>

        {/* Close X */}
        <button
          onClick={close}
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
  );
}
