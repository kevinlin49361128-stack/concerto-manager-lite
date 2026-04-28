import React, { useState, useEffect, useRef } from 'react';
import { sectionOrdering as sectionOrderingApi } from '../services/api';
import { useI18n } from '../i18n';

// Returns a pastel color based on a section name string
function getSectionColor(section) {
  if (!section) return '#888';
  const colors = [
    '#e57373','#f06292','#ba68c8','#7986cb','#4fc3f7',
    '#4db6ac','#81c784','#aed581','#ffd54f','#ff8a65',
  ];
  let h = 0;
  for (let i = 0; i < section.length; i++) h = (h * 31 + section.charCodeAt(i)) >>> 0;
  return colors[h % colors.length];
}

export default function SectionOrdering({ concert, onSaved }) {
  const { t } = useI18n();
  const [sectionMap, setSectionMap] = useState({}); // { section: [member, ...] }
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  // Drag state
  const dragItem = useRef(null); // { section, index }
  const dragOver = useRef(null); // { section, index }

  useEffect(() => {
    if (!concert?.id) return;
    setLoading(true);
    sectionOrderingApi.get(concert.id)
      .then(data => setSectionMap(data.sections || {}))
      .catch(() => setSectionMap({}))
      .finally(() => setLoading(false));
  }, [concert?.id]);

  const handleDragStart = (section, index) => {
    dragItem.current = { section, index };
  };

  const handleDragEnter = (section, index) => {
    dragOver.current = { section, index };
  };

  const handleDragEnd = (section) => {
    if (
      !dragItem.current ||
      !dragOver.current ||
      dragItem.current.section !== section // only allow within same section
    ) {
      dragItem.current = null;
      dragOver.current = null;
      return;
    }

    const from = dragItem.current.index;
    const to = dragOver.current.index;
    if (from === to) {
      dragItem.current = null;
      dragOver.current = null;
      return;
    }

    setSectionMap(prev => {
      const newMap = { ...prev };
      const arr = [...newMap[section]];
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      // Update order_index
      arr.forEach((m, i) => { m.order_index = i; });
      newMap[section] = arr;
      return newMap;
    });

    dragItem.current = null;
    dragOver.current = null;
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg('');
    try {
      const ordering = [];
      Object.entries(sectionMap).forEach(([section, members]) => {
        members.forEach((m, i) => {
          ordering.push({
            concert_member_id: m.concert_member_id,
            section,
            order_index: i,
          });
        });
      });
      await sectionOrderingApi.save(concert.id, ordering);
      setSavedMsg(t('section_order_saved') || '已儲存');
      if (onSaved) onSaved(sectionMap);
      setTimeout(() => setSavedMsg(''), 2500);
    } catch (e) {
      setSavedMsg(t('section_order_save_error') || '儲存失敗');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="card"><p>{t('loading') || '載入中...'}</p></div>;
  }

  const sections = Object.keys(sectionMap);

  if (sections.length === 0) {
    return (
      <div className="card">
        <div className="empty-state">
          <p>{t('section_order_empty') || '尚無演出成員，請先在「成員」頁面加入成員。'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h3 style={{ marginBottom: 4 }}>{t('section_order_title') || '聲部排序'}</h3>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>
            {t('section_order_hint') || '拖拉成員名牌以調整各聲部的演出順序，排序第一位將優先分配前排位置。'}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {savedMsg && (
            <span style={{ fontSize: 13, color: 'var(--success)', fontWeight: 500 }}>{savedMsg}</span>
          )}
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (t('saving') || '儲存中...') : (t('save') || '儲存排序')}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {sections.map(section => (
          <div key={section} style={{
            border: '1px solid var(--border)',
            borderRadius: 10,
            overflow: 'hidden',
          }}>
            {/* Section header */}
            <div style={{
              padding: '8px 14px',
              background: 'var(--bg-hover)',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <span style={{
                width: 12, height: 12, borderRadius: '50%',
                background: getSectionColor(section), flexShrink: 0,
              }} />
              <span style={{ fontWeight: 600, fontSize: 14 }}>{section}</span>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 'auto' }}>
                {sectionMap[section].length} {t('section_order_people') || '人'}
              </span>
            </div>

            {/* Member list */}
            <div style={{ padding: '6px 8px', background: 'var(--bg-card)', minHeight: 40 }}>
              {sectionMap[section].map((member, idx) => (
                <div
                  key={member.concert_member_id}
                  draggable
                  onDragStart={() => handleDragStart(section, idx)}
                  onDragEnter={() => handleDragEnter(section, idx)}
                  onDragEnd={() => handleDragEnd(section)}
                  onDragOver={e => e.preventDefault()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '6px 10px',
                    marginBottom: 4,
                    borderRadius: 6,
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    cursor: 'grab',
                    userSelect: 'none',
                    fontSize: 13,
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}
                >
                  {/* Drag handle */}
                  <span style={{ color: 'var(--text-secondary)', fontSize: 12, cursor: 'grab' }}>⠿</span>
                  {/* Order badge */}
                  <span style={{
                    minWidth: 20, height: 20, borderRadius: '50%',
                    background: getSectionColor(section),
                    color: '#fff', fontSize: 11, fontWeight: 700,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    {idx + 1}
                  </span>
                  {/* Name */}
                  <span style={{ fontWeight: 500, flex: 1 }}>{member.name}</span>
                  {/* Instrument */}
                  {member.instrument && (
                    <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{member.instrument}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
