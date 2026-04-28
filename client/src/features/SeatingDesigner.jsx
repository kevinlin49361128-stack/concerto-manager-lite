import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Stage, Layer, Rect, Circle, Text, Group, Line, Path } from 'react-konva';
import { useI18n } from '../i18n';
import { seating as seatingApi, statusMatrix as statusMatrixApi } from '../services/api';
import { getInstrumentIconPath } from '../utils/instrumentIcons';

const CANVAS_W = 900;
const CANVAS_H = 600;
const GRID_SIZE = 10;
const MEMBER_RADIUS = 18;
const VERTEX_RADIUS = 6;

const THEME_COLORS = {
  light: {
    canvasBg: '#f8fafc',
    gridLine: '#e2e8f0',
    stageBorder: '#475569',
    stageFill: 'rgba(241,245,249,0.5)',
    stageLabel: '#cbd5e1',
    frontEdge: '#94a3b8',
    memberNameBelow: '#475569',
    drawLine: '#dc2626',
    drawDot: '#dc2626',
    sidebarBg: 'white',
    sidebarBorder: 'var(--border)',
    placedBg: '#f1f5f9',
    lockedBg: '#fef3c7',
    conductorFill: '#fbbf24',
    conductorStroke: '#d97706',
    emptySeat: '#cbd5e1',
  },
  dark: {
    canvasBg: '#1e293b',
    gridLine: '#334155',
    stageBorder: '#94a3b8',
    stageFill: 'rgba(30,41,59,0.7)',
    stageLabel: '#94a3b8',
    frontEdge: '#64748b',
    memberNameBelow: '#e2e8f0',
    drawLine: '#f87171',
    drawDot: '#f87171',
    sidebarBg: 'var(--bg-card)',
    sidebarBorder: 'var(--border)',
    placedBg: '#334155',
    lockedBg: '#78350f',
    conductorFill: '#d97706',
    conductorStroke: '#b45309',
    emptySeat: '#475569',
  },
  premium: {
    canvasBg: '#09090b',
    gridLine: '#27272a',
    stageBorder: '#52525b',
    stageFill: 'rgba(24,24,27,0.5)',
    stageLabel: '#71717a',
    frontEdge: '#a1a1aa',
    memberNameBelow: '#e4e4e7',
    drawLine: '#f43f5e',
    drawDot: '#f43f5e',
    sidebarBg: 'transparent',
    sidebarBorder: 'var(--border)',
    placedBg: '#18181b',
    lockedBg: '#451a03',
    conductorFill: '#f59e0b',
    conductorStroke: '#b45309',
    emptySeat: '#3f3f46',
  },
  style04: {
    canvasBg: '#0a0800',
    gridLine: 'rgba(212,175,55,0.07)',
    stageBorder: 'rgba(212,175,55,0.5)',
    stageFill: 'rgba(20,16,4,0.85)',
    stageLabel: '#A68A64',
    frontEdge: '#D4AF37',
    memberNameBelow: '#F0EAD6',
    drawLine: '#D4AF37',
    drawDot: '#D4AF37',
    sidebarBg: 'rgba(15,13,4,0.95)',
    sidebarBorder: 'rgba(212,175,55,0.2)',
    placedBg: 'rgba(212,175,55,0.08)',
    lockedBg: 'rgba(212,175,55,0.18)',
    conductorFill: '#D4AF37',
    conductorStroke: '#B8941F',
    emptySeat: '#3a3020',
  },
};

const COLORS_BY_SECTION = {
  'Violin I': '#3b82f6', '第一小提琴': '#3b82f6',
  'Violin II': '#6366f1', '第二小提琴': '#6366f1',
  'Viola': '#8b5cf6', '中提琴': '#8b5cf6',
  'Cello': '#a855f7', '大提琴': '#a855f7',
  'Double Bass': '#d946ef', '低音提琴': '#d946ef',
  'Flute': '#06b6d4', '長笛': '#06b6d4',
  'Oboe': '#0891b2', '雙簧管': '#0891b2',
  'Clarinet': '#0d9488', '單簧管': '#0d9488',
  'Bassoon': '#059669', '巴松管': '#059669',
  'Horn': '#ca8a04', '法國號': '#ca8a04',
  'Trumpet': '#ea580c', '小號': '#ea580c',
  'Trombone': '#dc2626', '長號': '#dc2626',
  'Tuba': '#b91c1c', '低音號': '#b91c1c',
  'Timpani': '#78716c', '定音鼓': '#78716c',
  'Percussion': '#a8a29e', '打擊樂': '#a8a29e',
  'Harp': '#f472b6', '豎琴': '#f472b6',
  'Piano': '#64748b', '鋼琴': '#64748b',
};

function getSectionColor(section) {
  return COLORS_BY_SECTION[section] || '#94a3b8';
}

function snap(val, grid, on) {
  return on ? Math.round(val / grid) * grid : val;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

// Default rectangle boundary
const DEFAULT_RECT = [
  { x: 50, y: 50 }, { x: 800, y: 50 },
  { x: 800, y: 500 }, { x: 50, y: 500 },
];

function calcStandRotation(sx, sy, cx, cy) {
  return (Math.atan2(cy - sy, cx - sx) * 180 / Math.PI) + 90;
}

const STAND_W = 110;
const STAND_H = 68;
const HALF_STAND = STAND_W / 2;

// ===== Section canonicalization =====
const SECTION_CANON = {
  'Violin I': 'violin1', '第一小提琴': 'violin1',
  'Violin II': 'violin2', '第二小提琴': 'violin2',
  'Viola': 'viola', '中提琴': 'viola',
  'Cello': 'cello', '大提琴': 'cello',
  'Double Bass': 'bass', '低音提琴': 'bass',
  'Flute': 'flute', '長笛': 'flute',
  'Oboe': 'oboe', '雙簧管': 'oboe',
  'Clarinet': 'clarinet', '單簧管': 'clarinet',
  'Bassoon': 'bassoon', '巴松管': 'bassoon',
  'Horn': 'horn', '法國號': 'horn',
  'Trumpet': 'trumpet', '小號': 'trumpet',
  'Trombone': 'trombone', '長號': 'trombone',
  'Tuba': 'tuba', '低音號': 'tuba',
  'Timpani': 'timpani', '定音鼓': 'timpani',
  'Percussion': 'percussion', '打擊樂': 'percussion',
  'Harp': 'harp', '豎琴': 'harp',
  'Piano': 'piano', '鋼琴': 'piano',
  'Organ': 'organ', '管風琴': 'organ',
  'Voice': 'voice', '聲樂': 'voice',
};

function canonSection(section) {
  return SECTION_CANON[section] || 'other';
}

// ===== Auto-arrange algorithm =====
// Layout templates define zone positions as fractions of the stage area.
// Each zone: { x: 0-1 (left-right), y: 0-1 (conductor-backstage), w, h }
// y=0 is closest to conductor (bottom/maxY, audience side), y=1 is furthest (top/minY, backstage)

const LAYOUT_TEMPLATES = {
  // ----- American layout -----
  american_symphony: {
    violin1:    { x: 0,    y: 0,    w: 0.35, h: 0.4  },
    violin2:    { x: 0.35, y: 0,    w: 0.3,  h: 0.4  },
    viola:      { x: 0.65, y: 0,    w: 0.2,  h: 0.4  },
    cello:      { x: 0.65, y: 0.4,  w: 0.2,  h: 0.25 },
    bass:       { x: 0.85, y: 0,    w: 0.15, h: 0.4  },
    flute:      { x: 0.1,  y: 0.42, w: 0.2,  h: 0.16 },
    oboe:       { x: 0.3,  y: 0.42, w: 0.2,  h: 0.16 },
    clarinet:   { x: 0.1,  y: 0.6,  w: 0.2,  h: 0.16 },
    bassoon:    { x: 0.3,  y: 0.6,  w: 0.2,  h: 0.16 },
    horn:       { x: 0.5,  y: 0.6,  w: 0.2,  h: 0.16 },
    trumpet:    { x: 0.25, y: 0.78, w: 0.2,  h: 0.12 },
    trombone:   { x: 0.45, y: 0.78, w: 0.2,  h: 0.12 },
    tuba:       { x: 0.65, y: 0.78, w: 0.12, h: 0.12 },
    timpani:    { x: 0,    y: 0.78, w: 0.12, h: 0.12 },
    percussion: { x: 0,    y: 0.9,  w: 0.25, h: 0.1  },
    harp:       { x: 0.85, y: 0.5,  w: 0.15, h: 0.2  },
    piano:      { x: 0.85, y: 0.4,  w: 0.15, h: 0.15 },
  },
  // ----- German/European layout -----
  german_symphony: {
    violin1:    { x: 0,    y: 0,    w: 0.3,  h: 0.4  },
    viola:      { x: 0.3,  y: 0,    w: 0.2,  h: 0.4  },
    cello:      { x: 0.5,  y: 0,    w: 0.2,  h: 0.4  },
    violin2:    { x: 0.7,  y: 0,    w: 0.3,  h: 0.4  },
    bass:       { x: 0,    y: 0.4,  w: 0.15, h: 0.25 },
    flute:      { x: 0.15, y: 0.42, w: 0.2,  h: 0.16 },
    oboe:       { x: 0.35, y: 0.42, w: 0.2,  h: 0.16 },
    clarinet:   { x: 0.15, y: 0.6,  w: 0.2,  h: 0.16 },
    bassoon:    { x: 0.35, y: 0.6,  w: 0.2,  h: 0.16 },
    horn:       { x: 0.55, y: 0.6,  w: 0.2,  h: 0.16 },
    trumpet:    { x: 0.25, y: 0.78, w: 0.2,  h: 0.12 },
    trombone:   { x: 0.45, y: 0.78, w: 0.2,  h: 0.12 },
    tuba:       { x: 0.65, y: 0.78, w: 0.12, h: 0.12 },
    timpani:    { x: 0,    y: 0.78, w: 0.12, h: 0.12 },
    percussion: { x: 0,    y: 0.9,  w: 0.25, h: 0.1  },
    harp:       { x: 0.85, y: 0.5,  w: 0.15, h: 0.2  },
    piano:      { x: 0.85, y: 0.4,  w: 0.15, h: 0.15 },
  },
  // ----- String orchestra -----
  american_strings: {
    violin1: { x: 0,   y: 0, w: 0.3,  h: 0.6 },
    violin2: { x: 0.3, y: 0, w: 0.25, h: 0.6 },
    viola:   { x: 0.55, y: 0, w: 0.2, h: 0.6 },
    cello:   { x: 0.75, y: 0, w: 0.15, h: 0.6 },
    bass:    { x: 0.75, y: 0.6, w: 0.25, h: 0.4 },
  },
  german_strings: {
    violin1: { x: 0,    y: 0, w: 0.3,  h: 0.6 },
    viola:   { x: 0.3,  y: 0, w: 0.2,  h: 0.6 },
    cello:   { x: 0.5,  y: 0, w: 0.2,  h: 0.6 },
    violin2: { x: 0.7,  y: 0, w: 0.3,  h: 0.6 },
    bass:    { x: 0,    y: 0.6, w: 0.25, h: 0.4 },
  },
  // ----- Wind ensemble -----
  american_winds: {
    flute:      { x: 0,    y: 0,    w: 0.25, h: 0.25 },
    oboe:       { x: 0.25, y: 0,    w: 0.25, h: 0.25 },
    clarinet:   { x: 0.5,  y: 0,    w: 0.25, h: 0.25 },
    bassoon:    { x: 0.75, y: 0,    w: 0.25, h: 0.25 },
    horn:       { x: 0,    y: 0.3,  w: 0.25, h: 0.25 },
    trumpet:    { x: 0.25, y: 0.3,  w: 0.25, h: 0.25 },
    trombone:   { x: 0.5,  y: 0.3,  w: 0.25, h: 0.25 },
    tuba:       { x: 0.75, y: 0.3,  w: 0.25, h: 0.25 },
    timpani:    { x: 0.1,  y: 0.6,  w: 0.2,  h: 0.2  },
    percussion: { x: 0.35, y: 0.6,  w: 0.3,  h: 0.2  },
    harp:       { x: 0.7,  y: 0.6,  w: 0.15, h: 0.2  },
    piano:      { x: 0.85, y: 0.6,  w: 0.15, h: 0.2  },
  },
  // ----- Chamber (generic fallback) -----
  chamber: {
    piano:   { x: 0.35, y: 0.5, w: 0.3,  h: 0.3 },
    violin1: { x: 0,    y: 0,   w: 0.35, h: 0.5 },
    violin2: { x: 0.35, y: 0,   w: 0.3,  h: 0.5 },
    viola:   { x: 0.65, y: 0,   w: 0.35, h: 0.5 },
    cello:   { x: 0.65, y: 0.5, w: 0.35, h: 0.3 },
    bass:    { x: 0.8,  y: 0.5, w: 0.2,  h: 0.3 },
    flute:   { x: 0,    y: 0.5, w: 0.35, h: 0.3 },
    oboe:    { x: 0,    y: 0.5, w: 0.35, h: 0.3 },
    clarinet:{ x: 0,    y: 0.5, w: 0.35, h: 0.3 },
    horn:    { x: 0,    y: 0.5, w: 0.35, h: 0.3 },
  },
};

function detectEnsembleType(membersByCanon) {
  const sections = Object.keys(membersByCanon);
  const hasStrings = ['violin1', 'violin2', 'viola', 'cello', 'bass'].some(s => sections.includes(s));
  const hasWindsBrass = ['flute', 'oboe', 'clarinet', 'bassoon', 'horn', 'trumpet', 'trombone', 'tuba'].some(s => sections.includes(s));
  const totalCount = Object.values(membersByCanon).reduce((sum, arr) => sum + arr.length, 0);

  if (totalCount <= 6) return 'chamber';
  if (hasStrings && hasWindsBrass) return 'symphony';
  if (hasStrings && !hasWindsBrass) return 'strings';
  if (!hasStrings && hasWindsBrass) return 'winds';
  return 'chamber';
}

const STRING_SECTIONS = new Set(['violin1', 'violin2', 'viola', 'cello', 'bass']);
const WIND_SECTIONS = new Set(['flute', 'oboe', 'clarinet', 'bassoon', 'horn', 'trumpet', 'trombone', 'tuba', 'timpani', 'percussion']);
const SHARED_SECTIONS = new Set(['harp', 'piano', 'organ']);

// ensembleFilter: 'auto' | 'symphony' | 'strings' | 'winds'
// existingStands: stands to preserve (already paired by user)
function autoArrange(membersArr, boundary, style, conductorPos, ensembleFilter, existingStands) {
  // 0. Determine which members are already in existing stands
  const existingMemberIds = new Set((existingStands || []).flatMap(s => s.members));

  // 1. Group FREE members (not in existing stands) by canonical section
  const membersByCanon = {};
  membersArr.forEach(m => {
    if (existingMemberIds.has(m.id)) return; // skip members already in stands
    const canon = canonSection(m.section);
    if (!membersByCanon[canon]) membersByCanon[canon] = [];
    membersByCanon[canon].push(m);
  });

  // Also group existing stands by section (for zone placement)
  const existingStandsByCanon = {};
  (existingStands || []).forEach(s => {
    const m1 = membersArr.find(m => m.id === s.members[0]);
    const canon = m1 ? canonSection(m1.section) : 'other';
    if (!existingStandsByCanon[canon]) existingStandsByCanon[canon] = [];
    existingStandsByCanon[canon].push(s);
  });

  // 2. Filter sections by ensemble type
  let ensembleType = ensembleFilter;
  if (ensembleType === 'auto') {
    // Merge existing + free for detection
    const allByCanon = {};
    membersArr.forEach(m => {
      const c = canonSection(m.section);
      if (!allByCanon[c]) allByCanon[c] = [];
      allByCanon[c].push(m);
    });
    ensembleType = detectEnsembleType(allByCanon);
  }

  // Filter out sections not matching the ensemble
  const allowedSections = new Set();
  if (ensembleType === 'symphony') {
    STRING_SECTIONS.forEach(s => allowedSections.add(s));
    WIND_SECTIONS.forEach(s => allowedSections.add(s));
    SHARED_SECTIONS.forEach(s => allowedSections.add(s));
  } else if (ensembleType === 'strings') {
    STRING_SECTIONS.forEach(s => allowedSections.add(s));
    SHARED_SECTIONS.forEach(s => allowedSections.add(s));
  } else if (ensembleType === 'winds') {
    WIND_SECTIONS.forEach(s => allowedSections.add(s));
    SHARED_SECTIONS.forEach(s => allowedSections.add(s));
  } else {
    // chamber: allow everything
    Object.values(SECTION_CANON).forEach(s => allowedSections.add(s));
    allowedSections.add('other');
  }

  // Remove disallowed sections from free members
  Object.keys(membersByCanon).forEach(canon => {
    if (!allowedSections.has(canon)) delete membersByCanon[canon];
  });

  // 3. Pick template
  let templateKey;
  if (ensembleType === 'symphony') templateKey = `${style}_symphony`;
  else if (ensembleType === 'strings') templateKey = `${style}_strings`;
  else if (ensembleType === 'winds') templateKey = `${style}_winds`;
  else templateKey = 'chamber';

  const template = LAYOUT_TEMPLATES[templateKey] || LAYOUT_TEMPLATES.chamber;

  // 4. Compute stage bounding box
  const xs = boundary.map(p => p.x);
  const ys = boundary.map(p => p.y);
  const bMinX = Math.min(...xs);
  const bMaxX = Math.max(...xs);
  const bMinY = Math.min(...ys);
  const bMaxY = Math.max(...ys);
  const bW = bMaxX - bMinX;
  const bH = bMaxY - bMinY;
  const PAD = 10;

  const condX = conductorPos?.x || (bMinX + bW / 2);
  const condY = conductorPos?.y || (bMaxY - 20);

  // 5. Place stands in zones
  // Zone y mapping: y=0 → conductor side (bottom/maxY), y=1 → backstage (top/minY)
  const newStands = [];
  const MIN_SPACING_X = 120;
  const MIN_SPACING_Y = 80;
  let standCounter = 0;
  const fallbackZone = { x: 0.4, y: 0.85, w: 0.2, h: 0.15 };

  // Collect all sections that need placement (existing + free)
  const allCanons = new Set([...Object.keys(membersByCanon), ...Object.keys(existingStandsByCanon)]);

  allCanons.forEach(canon => {
    if (!allowedSections.has(canon)) return;
    const zone = template[canon] || fallbackZone;

    const zoneLeft   = bMinX + PAD + zone.x * (bW - PAD * 2);
    const zoneRight  = bMinX + PAD + (zone.x + zone.w) * (bW - PAD * 2);
    // Flip Y: y=0 → bottom (maxY, near conductor), y=1 → top (minY, backstage)
    const zoneBottom = bMaxY - PAD - zone.y * (bH - PAD * 2);
    const zoneTop    = bMaxY - PAD - (zone.y + zone.h) * (bH - PAD * 2);

    const zoneW = zoneRight - zoneLeft;
    const zoneH = zoneBottom - zoneTop;

    // Build list of stands for this section: existing (preserved) + newly paired from free members
    const sectionStands = [];

    // Add existing stands (preserve pairing, assign new positions)
    (existingStandsByCanon[canon] || []).forEach(s => {
      sectionStands.push({ ...s, _existing: true });
    });

    // Pair free members into new stands
    const freeMembers = membersByCanon[canon] || [];
    for (let i = 0; i < freeMembers.length; i += 2) {
      const m1 = freeMembers[i];
      const m2 = (i + 1 < freeMembers.length) ? freeMembers[i + 1] : null;
      standCounter++;
      sectionStands.push({
        id: `auto-stand-${standCounter}`,
        members: m2 ? [m1.id, m2.id] : [m1.id],
        _existing: false,
      });
    }

    // Calculate grid positions
    const totalStands = sectionStands.length;
    if (totalStands === 0) return;

    const cols = Math.max(1, Math.min(totalStands, Math.floor(zoneW / MIN_SPACING_X) || 1));
    const rows = Math.max(1, Math.ceil(totalStands / cols));
    const spacingX = zoneW / (cols + 1);
    const spacingY = zoneH / (rows + 1);

    sectionStands.forEach((s, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const sx = Math.round(zoneLeft + spacingX * (col + 1));
      const sy = Math.round(zoneTop + spacingY * (row + 1));
      const rotation = calcStandRotation(sx, sy, condX, condY);

      newStands.push({
        id: s.id,
        members: s.members,
        x: sx, y: sy, rotation,
      });
    });
  });

  // 6. Number stands per section by distance to conductor (closest = 1)
  // Group final stands by section
  const standsBySec = {};
  newStands.forEach(s => {
    const m1 = membersArr.find(m => m.id === s.members[0]);
    const canon = m1 ? canonSection(m1.section) : 'other';
    if (!standsBySec[canon]) standsBySec[canon] = [];
    standsBySec[canon].push(s);
  });
  // Sort each section's stands by distance to conductor and assign label
  Object.values(standsBySec).forEach(secStands => {
    secStands.sort((a, b) => {
      const distA = Math.hypot(a.x - condX, a.y - condY);
      const distB = Math.hypot(b.x - condX, b.y - condY);
      return distA - distB;
    });
    secStands.forEach((s, i) => { s.standNumber = i + 1; });
  });

  return { positions: [], stands: newStands };
}

export default function SeatingDesigner({ concert, concertPieceId, sectionOrder, onSaved }) {
  const { t } = useI18n();
  const stageRef = useRef(null);
  const containerRef = useRef(null);

  const [positions, setPositions] = useState([]);
  const [stands, setStands] = useState([]); // { id, members: [cm_id, cm_id?], x, y, rotation }
  const [conductor, setConductor] = useState(null); // { x, y, memberId: null | cm_id }
  const [selectedForPair, setSelectedForPair] = useState([]); // cm_ids selected for pairing
  const [stageScale, setStageScale] = useState(1);
  const [stagePos, setStagePos] = useState({ x: 0, y: 0 });
  const [snapGrid, setSnapGrid] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [containerSize, setContainerSize] = useState({ w: 900, h: 600 });

  // Polygon state
  const [shapeMode, setShapeMode] = useState('rect');
  const [polygon, setPolygon] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawPoints, setDrawPoints] = useState([]);
  const [editingVertexIdx, setEditingVertexIdx] = useState(null);

  // Detect dark mode
  const [dragPreview, setDragPreview] = useState(null); // { x, y, type: 'member'|'stand'|'conductor' }
  const [themeName, setThemeName] = useState(() => document.documentElement.getAttribute('data-theme') || 'light');
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setThemeName(document.documentElement.getAttribute('data-theme') || 'light');
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);
  const isDark = themeName === 'dark' || themeName === 'premium' || themeName === 'style04';
  const isPremium = themeName === 'premium';

  const tc = useMemo(() => {
    if (themeName === 'premium') return THEME_COLORS.premium;
    if (themeName === 'style04') return THEME_COLORS.style04;
    return themeName === 'dark' ? THEME_COLORS.dark : THEME_COLORS.light;
  }, [themeName]);

  const members = concert.members || [];
  const pieces = concert.pieces || [];

  // Load layout
  useEffect(() => {
    if (!concertPieceId) return;
    seatingApi.get(concert.id, concertPieceId).then(data => {
      setPositions(data.positions || []);
      const cfg = data.layout?.config_json || {};
      // Restore polygon
      if (cfg.polygon && cfg.polygon.length >= 3) {
        setPolygon(cfg.polygon);
        setShapeMode('polygon');
      } else {
        setPolygon(null);
        setShapeMode('rect');
      }
      // Restore stands & conductor
      setStands(cfg.stands || []);
      setConductor(cfg.conductor || null);
      setSelectedForPair([]);
    }).catch(() => { setPositions([]); setPolygon(null); setStands([]); setConductor(null); });
  }, [concert.id, concertPieceId]);

  // Measure container
  useEffect(() => {
    if (containerRef.current) {
      const r = containerRef.current.getBoundingClientRect();
      setContainerSize({ w: r.width || 900, h: 600 });
    }
  }, []);

  // Members in stands
  const standMemberIds = new Set(stands.flatMap(s => s.members));
  // All placed: individual positions + stand members + conductor
  const placedIds = new Set([
    ...positions.map(p => p.concert_member_id),
    ...standMemberIds,
    ...(conductor?.memberId ? [conductor.memberId] : []),
  ]);
  const unplaced = members.filter(m => !placedIds.has(m.id));
  // Individual members on stage (not in stands)
  const individualPositions = positions.filter(p => !standMemberIds.has(p.concert_member_id));

  // ---- Stand helpers ----
  const getMemberInfo = (cmId) => members.find(m => m.id === cmId);

  const recalcAllRotations = (standsArr, cond) => {
    if (!cond) return standsArr.map(s => ({ ...s, rotation: 0 }));
    return standsArr.map(s => ({ ...s, rotation: calcStandRotation(s.x, s.y, cond.x, cond.y) }));
  };

  const handlePairStand = () => {
    if (selectedForPair.length < 1 || selectedForPair.length > 2) return;
    const isSolo = selectedForPair.length === 1;
    if (isSolo) {
      const cmId = selectedForPair[0];
      const p = positions.find(pp => pp.concert_member_id === cmId);
      if (!p) return;
      const rotation = conductor ? calcStandRotation(p.x, p.y, conductor.x, conductor.y) : 0;
      setStands(prev => [...prev, { id: `stand-${Date.now()}`, members: [cmId], x: p.x, y: p.y, rotation }]);
    } else {
      const [id1, id2] = selectedForPair;
      const p1 = positions.find(pp => pp.concert_member_id === id1);
      const p2 = positions.find(pp => pp.concert_member_id === id2);
      if (!p1 || !p2) return;
      // Left/right: smaller X = left (members[0])
      const left = p1.x <= p2.x ? id1 : id2;
      const right = p1.x <= p2.x ? id2 : id1;
      const cx = Math.round((p1.x + p2.x) / 2);
      const cy = Math.round((p1.y + p2.y) / 2);
      const rotation = conductor ? calcStandRotation(cx, cy, conductor.x, conductor.y) : 0;
      setStands(prev => [...prev, { id: `stand-${Date.now()}`, members: [left, right], x: cx, y: cy, rotation }]);
    }
    setSelectedForPair([]);
  };

  const handleUnpairStand = (standId) => {
    const stand = stands.find(s => s.id === standId);
    if (!stand) return;
    // Put members back as individual positions
    stand.members.forEach((cmId, i) => {
      const info = getMemberInfo(cmId);
      const existing = positions.find(p => p.concert_member_id === cmId);
      if (!existing) {
        setPositions(prev => [...prev, {
          id: `new-${Date.now()}-${i}`, concert_member_id: cmId,
          name: info?.name, section: info?.section, instrument: info?.instrument,
          x: stand.x + (i * 40 - 20), y: stand.y, z_index: 0, locked: 0,
        }]);
      }
    });
    setStands(prev => prev.filter(s => s.id !== standId));
  };

  const handleStandDragEnd = (standIdx, e) => {
    const x = snap(clamp(e.target.x(), 30, CANVAS_W - 30), GRID_SIZE, snapGrid);
    const y = snap(clamp(e.target.y(), 20, CANVAS_H - 20), GRID_SIZE, snapGrid);
    const rotation = conductor ? calcStandRotation(x, y, conductor.x, conductor.y) : 0;
    setStands(prev => { const n = [...prev]; n[standIdx] = { ...n[standIdx], x, y, rotation }; return n; });
    setDragPreview(null);
  };

  const handleDragMove = useCallback((e) => {
    const node = e.target;
    // Ghost preview shows snap target; actual node follows cursor freely for smoothness
    const x = snap(clamp(node.x(), 20, CANVAS_W - 20), GRID_SIZE, snapGrid);
    const y = snap(clamp(node.y(), 20, CANVAS_H - 20), GRID_SIZE, snapGrid);
    setDragPreview({ x, y });
  }, [snapGrid]);

  const handleSwapStand = (standId) => {
    setStands(prev => prev.map(s => s.id === standId ? { ...s, members: [...s.members].reverse() } : s));
  };

  const handleConductorDragEnd = (e) => {
    const x = snap(clamp(e.target.x(), 20, CANVAS_W - 20), GRID_SIZE, snapGrid);
    const y = snap(clamp(e.target.y(), 20, CANVAS_H - 20), GRID_SIZE, snapGrid);
    setConductor(prev => ({ ...prev, x, y }));
    setStands(prev => prev.map(s => ({ ...s, rotation: calcStandRotation(s.x, s.y, x, y) })));
    setDragPreview(null);
  };

  const toggleConductor = () => {
    if (conductor) {
      setConductor(null);
      setStands(prev => prev.map(s => ({ ...s, rotation: 0 })));
    } else {
      const avgX = boundary.reduce((s, p) => s + p.x, 0) / boundary.length;
      const maxY = Math.max(...boundary.map(p => p.y));
      const pos = { x: Math.round(avgX), y: Math.round(maxY - 30), memberId: null };
      setConductor(pos);
      setStands(prev => prev.map(s => ({ ...s, rotation: calcStandRotation(s.x, s.y, pos.x, pos.y) })));
    }
  };

  const assignConductorMember = (cmId) => {
    setConductor(prev => prev ? { ...prev, memberId: cmId || null } : prev);
  };

  const toggleSelectForPair = (cmId) => {
    // Only allow selecting individual (non-stand) members on stage
    if (standMemberIds.has(cmId)) return;
    setSelectedForPair(prev => {
      if (prev.includes(cmId)) return prev.filter(id => id !== cmId);
      if (prev.length >= 2) return [prev[1], cmId]; // replace oldest
      return [...prev, cmId];
    });
  };

  // ---- Collision helpers ----
  const MIN_DIST = MEMBER_RADIUS * 2 + 4;

  function resolveCollisions(allPos, movedIdx) {
    const result = [...allPos];
    const moved = result[movedIdx];
    for (let i = 0; i < result.length; i++) {
      if (i === movedIdx) continue;
      const other = result[i];
      const dx = moved.x - other.x;
      const dy = moved.y - other.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MIN_DIST && dist > 0) {
        // Push the other member away (unless locked)
        const overlap = MIN_DIST - dist;
        const angle = Math.atan2(dy, dx);
        if (!other.locked) {
          result[i] = {
            ...other,
            x: clamp(other.x - Math.cos(angle) * overlap, 20, CANVAS_W - 20),
            y: clamp(other.y - Math.sin(angle) * overlap, 20, CANVAS_H - 20),
          };
        } else {
          // If other is locked, push the moved one instead
          result[movedIdx] = {
            ...moved,
            x: clamp(moved.x + Math.cos(angle) * overlap, 20, CANVAS_W - 20),
            y: clamp(moved.y + Math.sin(angle) * overlap, 20, CANVAS_H - 20),
          };
        }
      }
    }
    return result;
  }

  const boundary = shapeMode === 'polygon' && polygon && polygon.length >= 3
    ? polygon
    : DEFAULT_RECT;

  const boundaryFlat = boundary.flatMap(p => [p.x, p.y]);

  // ---- Drop from sidebar ----
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    if (isDrawing) return;
    const memberId = e.dataTransfer.getData('memberId');
    const memberData = members.find(m => m.id === memberId);
    if (!memberId || !memberData || placedIds.has(memberId)) return;

    const stage = stageRef.current;
    if (!stage) return;
    const box = stage.container().getBoundingClientRect();
    const x = snap(clamp((e.clientX - box.left - stagePos.x) / stageScale, 20, CANVAS_W - 20), GRID_SIZE, snapGrid);
    const y = snap(clamp((e.clientY - box.top - stagePos.y) / stageScale, 20, CANVAS_H - 20), GRID_SIZE, snapGrid);

    setPositions(prev => {
      const next = [...prev, {
        id: `new-${Date.now()}`, concert_member_id: memberId,
        name: memberData.name, section: memberData.section, instrument: memberData.instrument,
        x, y, z_index: 0, locked: 0,
      }];
      return resolveCollisions(next, next.length - 1);
    });
  }, [members, placedIds, stageScale, stagePos, snapGrid, isDrawing]);

  // ---- Member drag on stage ----
  const handleMemberDragEnd = (idx, e) => {
    const x = snap(clamp(e.target.x(), 20, CANVAS_W - 20), GRID_SIZE, snapGrid);
    const y = snap(clamp(e.target.y(), 20, CANVAS_H - 20), GRID_SIZE, snapGrid);
    setPositions(prev => {
      const n = [...prev];
      n[idx] = { ...n[idx], x, y };
      return resolveCollisions(n, idx);
    });
    setDragPreview(null);
  };

  const removeMember = (idx) => {
    if (positions[idx].locked) return;
    setPositions(prev => prev.filter((_, i) => i !== idx));
  };

  const toggleLock = (idx) => {
    setPositions(prev => { const n = [...prev]; n[idx] = { ...n[idx], locked: n[idx].locked ? 0 : 1 }; return n; });
  };

  // ---- Polygon drawing ----
  const startDrawing = () => {
    setIsDrawing(true);
    setDrawPoints([]);
    setPolygon(null);
  };

  const handleCanvasClick = (e) => {
    if (!isDrawing) return;
    const stage = stageRef.current;
    const pointer = stage.getPointerPosition();
    const x = (pointer.x - stagePos.x) / stageScale;
    const y = (pointer.y - stagePos.y) / stageScale;
    setDrawPoints(prev => [...prev, { x: snap(x, GRID_SIZE, snapGrid), y: snap(y, GRID_SIZE, snapGrid) }]);
  };

  const handleCanvasDblClick = () => {
    if (!isDrawing) return;
    if (drawPoints.length >= 3) {
      setPolygon(drawPoints);
      setShapeMode('polygon');
    }
    setIsDrawing(false);
    setDrawPoints([]);
  };

  // ---- Vertex drag (edit polygon) ----
  const handleVertexDragEnd = (idx, e) => {
    if (!polygon) return;
    const x = snap(clamp(e.target.x(), 0, CANVAS_W), GRID_SIZE, snapGrid);
    const y = snap(clamp(e.target.y(), 0, CANVAS_H), GRID_SIZE, snapGrid);
    setPolygon(prev => { const n = [...prev]; n[idx] = { x, y }; return n; });
  };

  const clearPolygon = () => {
    setPolygon(null);
    setShapeMode('rect');
    setIsDrawing(false);
    setDrawPoints([]);
  };

  // ---- Save ----
  const handleSave = async () => {
    setSaving(true);
    try {
      const cfg = {};
      if (polygon && polygon.length >= 3) cfg.polygon = polygon;
      if (stands.length > 0) cfg.stands = stands;
      if (conductor) cfg.conductor = conductor;
      await seatingApi.save(concert.id, concertPieceId, {
        config_json: cfg,
        positions: positions.map(p => ({
          concert_member_id: p.concert_member_id, x: p.x, y: p.y,
          z_index: p.z_index || 0, locked: p.locked,
        })),
      });

      // Sync status matrix: placed members → on_stage
      const allPlacedCmIds = [
        ...positions.filter(p => !standMemberIds.has(p.concert_member_id)).map(p => p.concert_member_id),
        ...stands.flatMap(s => s.members),
      ];
      if (allPlacedCmIds.length > 0) {
        const entries = allPlacedCmIds.map(cmId => ({
          concert_member_id: cmId,
          concert_piece_id: concertPieceId,
          status: 'on_stage',
        }));
        await statusMatrixApi.update(concert.id, entries);
      }

      setSavedMsg(t('seating_saved'));
      setTimeout(() => setSavedMsg(''), 2000);
      if (onSaved) onSaved();
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  // ---- Copy from previous ----
  const currentIdx = pieces.findIndex(p => p.id === concertPieceId);
  const handleCopyPrev = async () => {
    if (currentIdx <= 0) return;
    await seatingApi.copyFrom(concert.id, concertPieceId, pieces[currentIdx - 1].id);
    const data = await seatingApi.get(concert.id, concertPieceId);
    setPositions(data.positions || []);
    const cfg = data.layout?.config_json || {};
    if (cfg.polygon?.length >= 3) { setPolygon(cfg.polygon); setShapeMode('polygon'); }
    setStands(cfg.stands || []);
    setConductor(cfg.conductor || null);
  };

  const handleReset = () => {
    if (confirm(t('seating_confirm_reset'))) {
      setPositions([]);
      setStands([]);
      setConductor(null);
    }
  };

  // ---- Auto-arrange ----
  const [autoMenuOpen, setAutoMenuOpen] = useState(false);
  const [autoEnsemble, setAutoEnsemble] = useState('auto'); // 'auto' | 'symphony' | 'strings' | 'winds'
  const [lockStandsMode, setLockStandsMode] = useState(false);
  const [swapSelected, setSwapSelected] = useState(null); // concert_member_id being swapped
  const [toolbarCollapsed, setToolbarCollapsed] = useState(false);

  const handleAutoArrange = (style) => {
    setAutoMenuOpen(false);
    // For large ensembles, expand boundary if using default rect
    let useBoundary = boundary;
    const totalMembers = members.length;
    if (shapeMode === 'rect' && totalMembers > 20) {
      useBoundary = [
        { x: 20, y: 20 }, { x: CANVAS_W - 20, y: 20 },
        { x: CANVAS_W - 20, y: CANVAS_H - 40 }, { x: 20, y: CANVAS_H - 40 },
      ];
    }
    // Place conductor if not already placed
    const avgX = useBoundary.reduce((s, p) => s + p.x, 0) / useBoundary.length;
    const bMaxY = Math.max(...useBoundary.map(p => p.y));
    const cond = conductor || { x: Math.round(avgX), y: Math.round(bMaxY - 25), memberId: null };

    // Sort members by section order if available (order_index within each section)
    let orderedMembers = members;
    if (sectionOrder?.sections) {
      const orderMap = {};
      Object.values(sectionOrder.sections).forEach(group => {
        group.forEach(m => { orderMap[m.concert_member_id] = m.order_index; });
      });
      orderedMembers = [...members].sort((a, b) => {
        const oa = orderMap[a.id] ?? 9999;
        const ob = orderMap[b.id] ?? 9999;
        return oa - ob;
      });
    }

    // Pass existing stands to preserve user pairings
    const result = autoArrange(orderedMembers, useBoundary, style, cond, autoEnsemble, stands);
    setPositions(result.positions);
    setStands(result.stands);
    if (!conductor) setConductor(cond);
    setStands(prev => prev.map(s => ({ ...s, rotation: calcStandRotation(s.x, s.y, cond.x, cond.y) })));
  };

  // Swap two members between any stands (used in lock-stands mode)
  const swapMembersInStands = (cmId1, cmId2) => {
    setStands(prev => {
      const next = prev.map(s => ({ ...s, members: [...s.members] }));
      let stand1 = null, idx1 = -1, stand2 = null, idx2 = -1;
      next.forEach(s => {
        const i1 = s.members.indexOf(cmId1);
        const i2 = s.members.indexOf(cmId2);
        if (i1 !== -1) { stand1 = s; idx1 = i1; }
        if (i2 !== -1) { stand2 = s; idx2 = i2; }
      });
      if (stand1 && stand2) {
        stand1.members[idx1] = cmId2;
        stand2.members[idx2] = cmId1;
      }
      return next;
    });
  };

  const handleStandMemberClick = (cmId) => {
    if (!lockStandsMode) return;
    if (!swapSelected) {
      setSwapSelected(cmId);
      return;
    }
    if (swapSelected === cmId) {
      setSwapSelected(null);
      return;
    }
    swapMembersInStands(swapSelected, cmId);
    setSwapSelected(null);
  };

  // Zoom
  const handleWheel = (e) => {
    e.evt.preventDefault();
    setStageScale(s => clamp(e.evt.deltaY < 0 ? s * 1.08 : s / 1.08, 0.3, 3));
  };

  const handleExportHD = useCallback(() => {
    if (!stageRef.current) return;
    try {
      const uri = stageRef.current.toDataURL({ pixelRatio: 3, mimeType: 'image/jpeg', quality: 0.95 });
      const link = document.createElement('a');
      link.download = `Stage_Premium_HD_${Date.now()}.jpg`;
      link.href = uri;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Export failed", err);
      alert(t('seating_export_failed') || "Export failed.");
    }
  }, [t]);

  if (!concertPieceId) {
    return <div className="empty-state"><p>{t('seating_no_piece')}</p></div>;
  }

  return (
    <div style={{ display: 'flex', gap: 16, minHeight: 580 }}>
      {/* ---- Canvas ---- (rendered first so sidebar is on the right) */}

      {/* ---- Sidebar ---- */}
      <div style={{ width: 220, flexShrink: 0, borderLeft: '1px solid var(--border)', paddingLeft: 16, overflowY: 'auto', maxHeight: 580, order: 2 }}>
        <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>
          {t('seating_unplaced')} ({unplaced.length})
        </div>
        {unplaced.length === 0 ? (
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{t('seating_all_placed')}</p>
        ) : (
          <>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>{t('seating_drag_hint')}</p>
            {unplaced.map(m => (
              <div key={m.id} draggable onDragStart={e => { e.dataTransfer.setData('memberId', m.id); e.dataTransfer.effectAllowed = 'move'; }}
                style={{ padding: '6px 10px', marginBottom: 4, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-card)', cursor: 'grab', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: getSectionColor(m.section), flexShrink: 0 }} />
                <span style={{ fontWeight: 500 }}>{m.name}</span>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{m.section}</span>
              </div>
            ))}
          </>
        )}
        {/* Stands */}
        {stands.length > 0 && (() => {
          // Compute stand numbers per section (by distance to conductor)
          const condPos = conductor || { x: CANVAS_W / 2, y: CANVAS_H - 30 };
          const standNumMap = {};
          const bySec = {};
          stands.forEach(s => {
            const m1Info = getMemberInfo(s.members[0]);
            const sec = m1Info?.section || '?';
            if (!bySec[sec]) bySec[sec] = [];
            bySec[sec].push(s);
          });
          Object.values(bySec).forEach(secStands => {
            secStands.sort((a, b) => Math.hypot(a.x - condPos.x, a.y - condPos.y) - Math.hypot(b.x - condPos.x, b.y - condPos.y));
            secStands.forEach((s, i) => { standNumMap[s.id] = i + 1; });
          });

          return (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>{t('seating_stands')} ({stands.length})</div>
            {stands.map(s => {
              const m1 = getMemberInfo(s.members[0]);
              const m2 = s.members[1] ? getMemberInfo(s.members[1]) : null;
              const isSolo = s.members.length === 1;
              const mismatch = m2 && m1?.section && m2?.section && m1.section !== m2.section;
              const standNum = standNumMap[s.id];
              return (
                <div key={s.id} style={{ padding: '6px 10px', marginBottom: 4, borderRadius: 6, fontSize: 12, background: tc.placedBg, border: mismatch ? '2px solid var(--danger)' : '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
                      {isSolo ? '♪ Solo' : '♪ Stand'}{standNum != null ? ` #${standNum}` : ''}
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {(m2 || isSolo) && (
                        <button onClick={() => handleSwapStand(s.id)}
                          style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--primary)' }}>
                          {t('seating_stand_swap') || 'Swap'}
                        </button>
                      )}
                      <button onClick={() => handleUnpairStand(s.id)}
                        style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--danger)' }}>
                        {t('seating_stand_unpair')}
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 2 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                      <span style={{ fontSize: 9, color: 'var(--text-secondary)', fontWeight: 600 }}>{t('seating_stand_left') || 'L'}</span>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: getSectionColor(m1?.section) }} />
                      <span>{m1?.name} <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{m1?.section}</span></span>
                    </span>
                    {m2 && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <span style={{ fontSize: 9, color: 'var(--text-secondary)', fontWeight: 600 }}>{t('seating_stand_right') || 'R'}</span>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: getSectionColor(m2?.section) }} />
                        <span>{m2?.name} <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{m2?.section}</span></span>
                      </span>
                    )}
                    {isSolo && (
                      <span style={{ fontSize: 10, color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                        {t('seating_stand_right') || 'R'}: —
                      </span>
                    )}
                  </div>
                  {mismatch && (
                    <div style={{ marginTop: 3, fontSize: 11, color: 'var(--danger)', fontWeight: 600 }}>
                      ⚠ {t('seating_stand_mismatch')}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ); })()}
        {/* Conductor */}
        {conductor && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>{t('seating_conductor_podium') || 'Conductor Podium'}</div>
            <div style={{ padding: '6px 10px', borderRadius: 6, fontSize: 12, background: tc.placedBg, border: `2px solid ${tc.conductorStroke}` }}>
              {conductor.memberId ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: tc.conductorFill }} />
                  <span style={{ fontWeight: 500 }}>{getMemberInfo(conductor.memberId)?.name || '?'}</span>
                  <button onClick={() => assignConductorMember(null)}
                    style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--danger)', marginLeft: 'auto' }}>✕</button>
                </div>
              ) : (
                <select style={{ width: '100%', fontSize: 12, padding: '2px 4px', border: '1px solid var(--border)', borderRadius: 4, background: 'var(--bg-card)' }}
                  value="" onChange={e => assignConductorMember(e.target.value)}>
                  <option value="">{t('seating_conductor') || 'Conductor'}...</option>
                  {unplaced.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.section})</option>
                  ))}
                </select>
              )}
            </div>
          </div>
        )}
        {/* Individual placed */}
        {individualPositions.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>{t('seating_individual')} ({individualPositions.length})</div>
            {individualPositions.map(p => {
              const realIdx = positions.indexOf(p);
              const isSelected = selectedForPair.includes(p.concert_member_id);
              return (
                <div key={p.id || realIdx} style={{
                  padding: '4px 10px', marginBottom: 2, borderRadius: 6, fontSize: 12,
                  background: isSelected ? 'var(--primary-light)' : (p.locked ? tc.lockedBg : tc.placedBg),
                  border: isSelected ? '2px solid var(--primary)' : '1px solid transparent',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
                }} onClick={() => toggleSelectForPair(p.concert_member_id)}>
                  <span>{p.name}</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={e => { e.stopPropagation(); toggleLock(realIdx); }} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 14 }}>
                      {p.locked ? '🔒' : '🔓'}
                    </button>
                    <button onClick={e => { e.stopPropagation(); removeMember(realIdx); }} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--danger)' }}>✕</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ---- Canvas ---- */}
      <div style={{ flex: 1, position: 'relative', order: 1 }} ref={containerRef}>
        {/* Toolbar */}
        <div className={isPremium ? "premium-toolbar" : ""} style={{
          display: 'flex', gap: 8, marginBottom: isPremium ? 0 : 8,
          flexWrap: isPremium && toolbarCollapsed ? 'nowrap' : 'wrap',
          alignItems: 'center',
          ...(isPremium ? {
            padding: toolbarCollapsed ? '6px 12px' : '10px 16px',
            background: 'rgba(24, 24, 27, 0.85)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
            backdropFilter: 'blur(16px)',
            borderRadius: 14,
            border: '1px solid rgba(255,255,255,0.08)',
            position: 'absolute',
            top: 16,
            left: 20,
            right: 20,
            zIndex: 10,
            width: 'auto',
            justifyContent: 'space-between',
            transition: 'padding 0.2s',
          } : {})
        }}>
          {/* Collapse toggle — premium only */}
          {isPremium && (
            <button
              className="btn btn-sm btn-icon"
              onClick={() => setToolbarCollapsed(v => !v)}
              title={toolbarCollapsed ? (t('seating_toolbar_expand') || '展開工具列') : (t('seating_toolbar_collapse') || '收合工具列')}
              style={{ fontSize: 14, padding: '2px 6px', flexShrink: 0 }}
            >
              {toolbarCollapsed ? '▼' : '▲'}
            </button>
          )}
          {isPremium && !toolbarCollapsed && <div style={{ fontWeight: 600, color: 'white', marginRight: 4, fontSize: 13 }}>{t('seating_tools') || 'Tools'}</div>}
          
          <button className={`btn btn-sm ${isPremium ? 'btn-icon' : 'btn-secondary'}`} onClick={() => setStageScale(s => Math.min(3, s * 1.2))} title={t('seating_zoom_in')}>{isPremium ? '🔍+' : t('seating_zoom_in')}</button>
          <button className={`btn btn-sm ${isPremium ? 'btn-icon' : 'btn-secondary'}`} onClick={() => setStageScale(s => Math.max(0.3, s / 1.2))} title={t('seating_zoom_out')}>{isPremium ? '🔍-' : t('seating_zoom_out')}</button>
          <button className={`btn btn-sm ${isPremium ? 'btn-icon' : 'btn-secondary'}`} onClick={() => {
            const stageW = containerSize.w;
            const stageH = containerSize.h;
            const pad = 20;
            const xs = boundary.map(p => p.x);
            const ys = boundary.map(p => p.y);
            const bMinX = Math.min(...xs) - pad;
            const bMaxX = Math.max(...xs) + pad;
            const bMinY = Math.min(...ys) - pad;
            const bMaxY = Math.max(...ys) + pad;
            const bW = bMaxX - bMinX;
            const bH = bMaxY - bMinY;
            const s = Math.min(stageW / bW, stageH / bH, 2);
            setStageScale(s);
            setStagePos({ x: (stageW - bW * s) / 2 - bMinX * s, y: (stageH - bH * s) / 2 - bMinY * s });
          }}>{isPremium ? '⛶' : t('seating_zoom_fit')}</button>
          {(!isPremium || !toolbarCollapsed) && (
            <label style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
              <input type="checkbox" checked={snapGrid} onChange={e => setSnapGrid(e.target.checked)} />
              {t('seating_snap_grid')}
            </label>
          )}

          {(!isPremium || !toolbarCollapsed) && <span style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 4px' }} />}

          {/* Shape controls */}
          {(!isPremium || !toolbarCollapsed) && <>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{t('seating_shape')}:</span>
            {shapeMode === 'rect' && !isDrawing && (
              <button className="btn btn-sm btn-secondary" onClick={startDrawing}>
                {t('seating_draw_polygon')}
              </button>
            )}
            {isDrawing && (
              <span style={{ fontSize: 13, color: 'var(--warning)', fontWeight: 500 }}>
                {t('seating_draw_hint')} ({drawPoints.length} pts)
              </span>
            )}
            {shapeMode === 'polygon' && !isDrawing && (
              <>
                <span className="tag tag-scope">{t('seating_shape_polygon')} ({polygon?.length} pts)</span>
                <button className="btn btn-sm btn-secondary" onClick={startDrawing}>{t('seating_draw_polygon')}</button>
                <button className="btn btn-sm btn-danger" onClick={clearPolygon} style={{ padding: '4px 8px' }}>{t('seating_clear_polygon')}</button>
              </>
            )}

            <span style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 4px' }} />

            {/* Stand pairing controls */}
            <span style={{ fontSize: 13, fontWeight: 600 }}>{t('seating_stands')}:</span>
            {selectedForPair.length === 2 ? (
              <button className="btn btn-sm btn-primary" onClick={handlePairStand}>{t('seating_stand_pair')}</button>
            ) : selectedForPair.length === 1 ? (
              <>
                <button className="btn btn-sm btn-primary" onClick={handlePairStand}>{t('seating_solo_stand') || 'Solo Stand'}</button>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {t('seating_stand_select')} ({selectedForPair.length}/2)
                </span>
              </>
            ) : (
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {t('seating_stand_select')} ({selectedForPair.length}/2)
              </span>
            )}
            {selectedForPair.length > 0 && (
              <button className="btn btn-sm btn-secondary" onClick={() => setSelectedForPair([])} style={{ padding: '4px 8px' }}>✕</button>
            )}

            <span style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 4px' }} />

            {/* Conductor controls */}
            <button className={`btn btn-sm ${conductor ? 'btn-danger' : 'btn-secondary'}`} onClick={toggleConductor}>
              {conductor ? (t('seating_remove_conductor') || 'Remove Conductor') : (t('seating_place_conductor') || 'Place Conductor')}
            </button>

            <span style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 4px' }} />

            {/* Lock stands / swap members mode */}
            <button
              className={`btn btn-sm ${lockStandsMode ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => { setLockStandsMode(v => !v); setSwapSelected(null); }}
              title={t('seating_lock_stands_hint') || '鎖定譜架，僅允許交換成員'}
            >
              {lockStandsMode ? '🔒 ' + (t('seating_lock_stands_on') || '成員交換模式') : '🔓 ' + (t('seating_lock_stands') || '鎖定譜架')}
            </button>
            {lockStandsMode && swapSelected && (
              <span style={{ fontSize: 12, color: 'var(--warning)', fontWeight: 500 }}>
                {t('seating_swap_selected') || '已選取，點擊另一位成員交換'} ✦
              </span>
            )}
          </>}

          <span style={{ flex: 1 }} />

          {/* Auto-arrange */}
          {(!isPremium || !toolbarCollapsed) && <div style={{ position: 'relative' }}>
            <button className="btn btn-sm btn-secondary" onClick={() => setAutoMenuOpen(v => !v)}>
              {t('seating_auto_arrange') || 'Auto Arrange'} ▾
            </button>
            {autoMenuOpen && (
              <div style={{
                position: 'absolute', top: '100%', right: 0, marginTop: 4, zIndex: 100,
                background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8,
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)', minWidth: 220, padding: 4,
              }}>
                {/* Ensemble filter */}
                <div style={{ padding: '6px 10px', fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {t('seating_auto_ensemble') || 'Ensemble Type'}
                </div>
                <div style={{ display: 'flex', gap: 4, padding: '2px 10px 8px', flexWrap: 'wrap' }}>
                  {[
                    { val: 'auto', label: t('seating_auto_detect') || 'Auto' },
                    { val: 'symphony', label: t('seating_auto_orch') || 'Orchestra' },
                    { val: 'strings', label: t('seating_auto_str') || 'Strings' },
                    { val: 'winds', label: t('seating_auto_wnd') || 'Winds' },
                  ].map(opt => (
                    <button key={opt.val}
                      className={`btn btn-sm ${autoEnsemble === opt.val ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setAutoEnsemble(opt.val)}
                      style={{ padding: '3px 8px', fontSize: 11 }}>
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div style={{ borderTop: '1px solid var(--border)', margin: '2px 0' }} />
                {/* Layout style */}
                <div style={{ padding: '6px 10px', fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {t('seating_auto_style') || 'Layout Style'}
                </div>
                <button className="btn btn-sm" onClick={() => handleAutoArrange('american')}
                  style={{ width: '100%', textAlign: 'left', padding: '8px 10px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'var(--text-primary)', borderRadius: 4 }}
                  onMouseEnter={e => e.target.style.background = 'var(--bg-hover)'}
                  onMouseLeave={e => e.target.style.background = 'none'}>
                  {t('seating_auto_american') || 'American Layout'}
                </button>
                <button className="btn btn-sm" onClick={() => handleAutoArrange('german')}
                  style={{ width: '100%', textAlign: 'left', padding: '8px 10px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'var(--text-primary)', borderRadius: 4 }}
                  onMouseEnter={e => e.target.style.background = 'var(--bg-hover)'}
                  onMouseLeave={e => e.target.style.background = 'none'}>
                  {t('seating_auto_german') || 'German/European Layout'}
                </button>
                <div style={{ borderTop: '1px solid var(--border)', margin: '4px 0' }} />
                <div style={{ padding: '4px 10px', fontSize: 11, color: 'var(--text-secondary)' }}>
                  {stands.length > 0
                    ? (t('seating_auto_keep_stands') || 'Existing stands will be preserved.')
                    : (t('seating_auto_hint') || 'Adjust positions after auto-arrange.')}
                </div>
              </div>
            )}
          </div>}

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {(!isPremium || !toolbarCollapsed) && isPremium && (
              <button className="btn btn-sm btn-icon" style={{ border: '1px solid rgba(255,255,255,0.2)' }} onClick={handleExportHD} title={t('seating_export_hd') || 'Export HD Image'}>
                📸 HD
              </button>
            )}
            {(!isPremium || !toolbarCollapsed) && currentIdx > 0 && (
              <button className={`btn btn-sm ${isPremium ? 'btn-icon' : 'btn-secondary'}`} onClick={handleCopyPrev}>{t('seating_copy_from')}</button>
            )}
            {(!isPremium || !toolbarCollapsed) && (
              <button className="btn btn-sm btn-secondary" onClick={handleReset}>{t('seating_reset')}</button>
            )}
            <button className="btn btn-sm btn-primary" onClick={handleSave} disabled={saving}>{saving ? '...' : t('seating_save')}</button>
            {savedMsg && <span style={{ color: 'var(--success)', fontSize: 13, fontWeight: 500 }}>{savedMsg}</span>}
          </div>
        </div>

        {isDrawing && (
          <div className="alert alert-warning" style={{ marginBottom: 8, padding: '8px 12px', fontSize: 13 }}>
            {t('seating_editing_polygon')} — {t('seating_draw_hint')}
          </div>
        )}

        {/* Konva */}
        <div onDrop={handleDrop} onDragOver={e => e.preventDefault()}
          style={{ border: '2px solid var(--border)', borderRadius: 8, overflow: 'hidden', background: tc.canvasBg }}>
          <Stage ref={stageRef}
            width={containerSize.w} height={containerSize.h}
            scaleX={stageScale} scaleY={stageScale} x={stagePos.x} y={stagePos.y}
            draggable={!isDrawing}
            onWheel={handleWheel}
            onClick={handleCanvasClick}
            onDblClick={handleCanvasDblClick}
            onDragEnd={e => { if (e.target === stageRef.current) setStagePos({ x: e.target.x(), y: e.target.y() }); }}
          >
            <Layer>
              {/* Premium 3D Environment Background */}
              {isPremium && (
                <Rect x={-1000} y={-1000} width={3000} height={3000}
                  fillRadialGradientStartPoint={{ x: CANVAS_W/2, y: CANVAS_H/2 - 100 }}
                  fillRadialGradientStartRadius={50}
                  fillRadialGradientEndPoint={{ x: CANVAS_W/2, y: CANVAS_H/2 }}
                  fillRadialGradientEndRadius={CANVAS_W * 0.9}
                  fillRadialGradientColorStops={[0, '#1f1f23', 0.5, '#09090b', 1, '#000000']}
                />
              )}

              {/* Stage boundary fill */}
              <Line points={boundaryFlat} closed stroke="transparent" strokeWidth={0}
                fill={isPremium ? 'rgba(30, 41, 59, 0.4)' : tc.stageFill} lineJoin="round" />

              {/* Grid (clipped inside stage boundary, offset to avoid overlapping border) */}
              {snapGrid && (() => {
                const xs = boundary.map(p => p.x);
                const ys = boundary.map(p => p.y);
                const minX = Math.min(...xs) + 1;
                const maxX = Math.max(...xs) - 1;
                const minY = Math.min(...ys) + 1;
                const maxY = Math.max(...ys) - 1;
                const startCol = Math.ceil(minX / GRID_SIZE);
                const endCol = Math.floor(maxX / GRID_SIZE);
                const startRow = Math.ceil(minY / GRID_SIZE);
                const endRow = Math.floor(maxY / GRID_SIZE);
                const lines = [];
                const gridStroke = isPremium ? 'rgba(255,255,255,0.03)' : tc.gridLine;
                for (let c = startCol; c <= endCol; c++) {
                  lines.push(<Line key={`gv${c}`} points={[c * GRID_SIZE, minY, c * GRID_SIZE, maxY]} stroke={gridStroke} strokeWidth={0.5} />);
                }
                for (let r = startRow; r <= endRow; r++) {
                  lines.push(<Line key={`gh${r}`} points={[minX, r * GRID_SIZE, maxX, r * GRID_SIZE]} stroke={gridStroke} strokeWidth={0.5} />);
                }
                return lines;
              })()}

              {/* Stage boundary border */}
              <Line points={boundaryFlat} closed stroke={isPremium ? 'rgba(255,255,255,0.15)' : tc.stageBorder} strokeWidth={isPremium ? 1.5 : 2.5}
                fill="transparent" lineJoin="round" 
                shadowColor={isPremium ? "rgba(0,0,0,1)" : "transparent"} shadowBlur={isPremium ? 20 : 0} />

              {/* Stage label (top = backstage) */}
              <Text text={t('seating_stage')}
                x={boundary.reduce((s, p) => s + p.x, 0) / boundary.length - 20}
                y={Math.min(...boundary.map(p => p.y)) - 22}
                fontSize={16} fill={tc.stageLabel} fontStyle="bold" />

              {/* Audience label (bottom edge = audience side) */}
              <Text text={t('seating_audience') || 'AUDIENCE'}
                x={boundary.reduce((s, p) => s + p.x, 0) / boundary.length - 30}
                y={Math.max(...boundary.map(p => p.y)) + 6}
                fontSize={12} fill={tc.frontEdge} fontStyle="bold" />

              {/* Front edge highlight (bottom of boundary = audience side) */}
              {(() => {
                const maxY = Math.max(...boundary.map(p => p.y));
                const bottomPts = boundary.filter(p => Math.abs(p.y - maxY) < 20).sort((a, b) => a.x - b.x);
                if (bottomPts.length >= 2) {
                  return <Line points={[bottomPts[0].x, bottomPts[0].y, bottomPts[bottomPts.length - 1].x, bottomPts[bottomPts.length - 1].y]}
                    stroke={tc.frontEdge} strokeWidth={4} lineCap="round" />;
                }
                return null;
              })()}

              {/* Drag ghost: crosshair guides + snap-target indicator */}
              {dragPreview && (
                <>
                  {snapGrid && (
                    <>
                      {/* Crosshair guidelines */}
                      <Line points={[0, dragPreview.y, CANVAS_W, dragPreview.y]}
                        stroke="#3b82f6" strokeWidth={1} dash={[6, 4]} opacity={0.45} listening={false} />
                      <Line points={[dragPreview.x, 0, dragPreview.x, CANVAS_H]}
                        stroke="#3b82f6" strokeWidth={1} dash={[6, 4]} opacity={0.45} listening={false} />
                    </>
                  )}
                  {/* Ghost circle at snap target */}
                  <Circle x={dragPreview.x} y={dragPreview.y}
                    radius={MEMBER_RADIUS}
                    fill="transparent"
                    stroke="#3b82f6" strokeWidth={2} dash={[4, 3]}
                    opacity={0.75} listening={false} />
                  <Circle x={dragPreview.x} y={dragPreview.y}
                    radius={4}
                    fill="#3b82f6" opacity={0.9} listening={false} />
                </>
              )}

              {/* Drawing preview */}
              {isDrawing && drawPoints.length > 0 && (
                <>
                  <Line points={drawPoints.flatMap(p => [p.x, p.y])}
                    stroke={tc.drawLine} strokeWidth={2} dash={[6, 4]} />
                  {drawPoints.map((pt, i) => (
                    <Circle key={i} x={pt.x} y={pt.y} radius={5} fill={tc.drawDot} />
                  ))}
                </>
              )}

              {/* Editable polygon vertices */}
              {shapeMode === 'polygon' && !isDrawing && polygon && polygon.map((pt, i) => (
                <Circle key={`vtx${i}`} x={pt.x} y={pt.y} radius={VERTEX_RADIUS}
                  fill="#2563eb" stroke="white" strokeWidth={2}
                  draggable cursor="move"
                  onDragEnd={e => handleVertexDragEnd(i, e)}
                  onMouseEnter={e => { e.target.getStage().container().style.cursor = 'move'; }}
                  onMouseLeave={e => { e.target.getStage().container().style.cursor = 'default'; }}
                />
              ))}

              {/* Individual members on stage (not in stands) */}
              {positions.filter(p => !standMemberIds.has(p.concert_member_id)).map((pos, idx) => {
                const isSelected = selectedForPair.includes(pos.concert_member_id);
                const realIdx = positions.indexOf(pos);
                return (
                  <Group key={pos.id || idx} x={pos.x} y={pos.y}
                    draggable={!pos.locked && !isDrawing}
                    dragBoundFunc={p => ({
                      x: clamp(p.x, 20, CANVAS_W - 20),
                      y: clamp(p.y, 20, CANVAS_H - 20),
                    })}
                    onDragMove={handleDragMove}
                    onDragEnd={e => handleMemberDragEnd(realIdx, e)}
                    onDblClick={() => removeMember(realIdx)}
                    onClick={() => toggleSelectForPair(pos.concert_member_id)}
                  >
                    {isSelected && (
                      isPremium ? (
                        <Rect x={-42} y={-27} width={84} height={54} fill="transparent" stroke="#f59e0b" strokeWidth={2} dash={[4, 3]} cornerRadius={10} />
                      ) : (
                        <Circle radius={MEMBER_RADIUS + 5} fill="transparent" stroke="#f59e0b" strokeWidth={3} dash={[4, 3]} />
                      )
                    )}
                    {isPremium ? (
                      <Group>
                        {/* Premium Card Background */}
                        <Rect x={-38} y={-23} width={76} height={46}
                          fill="rgba(30, 41, 59, 0.9)"
                          stroke={getSectionColor(pos.section)} strokeWidth={1.5}
                          cornerRadius={8}
                          shadowColor="rgba(0,0,0,0.8)" shadowBlur={6} shadowOffset={{ x: 2, y: 3 }} />
                        {/* Section Color Bar */}
                        <Rect x={-35} y={-20} width={4} height={40} fill={getSectionColor(pos.section)} cornerRadius={2} />
                        
                        {/* Avatar/Icon Placeholder */}
                        <Circle x={-20} y={0} radius={10} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
                        {/* SVG Icon */}
                        <Path data={getInstrumentIconPath(pos.section)}
                          x={-27} y={-7} scale={{x: 0.6, y: 0.6}} fill="white" opacity={0.8} />
                        
                        {/* Text Info */}
                        <Text text={pos.name || ''} x={-4} y={-12} width={40} align="left" fontSize={11} fill="#f8fafc" fontStyle="bold" />
                        <Text text={pos.section || ''} x={-4} y={3} width={40} align="left" fontSize={8} fill="#94a3b8" fontStyle="bold" />
                        
                        {/* Lock Icon */}
                        {pos.locked && <Text text="🔒" x={24} y={-18} fontSize={10} />}
                      </Group>
                    ) : (
                      <>
                        <Circle radius={MEMBER_RADIUS}
                          fill={getSectionColor(pos.section)}
                          stroke={pos.locked ? '#d97706' : '#fff'} strokeWidth={pos.locked ? 3 : 2}
                          shadowColor="rgba(0,0,0,0.2)" shadowBlur={4} shadowOffset={{ x: 1, y: 1 }} />
                        <Text text={pos.name?.slice(0, 2) || '?'}
                          x={-MEMBER_RADIUS} y={-8} width={MEMBER_RADIUS * 2}
                          align="center" fontSize={11} fill="white" fontStyle="bold" />
                        <Text text={pos.name || ''}
                          x={-40} y={MEMBER_RADIUS + 2} width={80}
                          align="center" fontSize={9} fill={tc.memberNameBelow} fontStyle="bold" />
                        <Text text={pos.section || ''}
                          x={-40} y={MEMBER_RADIUS + 13} width={80}
                          align="center" fontSize={9} fill={tc.stageLabel} fontStyle="bold" />
                      </>
                    )}
                  </Group>
                );
              })}

              {/* Stands (paired members) */}
              {stands.map((stand, sIdx) => {
                const m1 = getMemberInfo(stand.members[0]);
                const m2 = stand.members[1] ? getMemberInfo(stand.members[1]) : null;
                const isSolo = stand.members.length === 1;
                const mismatch = m2 && m1?.section && m2?.section && m1.section !== m2.section;
                const SW = 110, SH = 68, HALF = SW / 2;
                const memberY = -6, R = 14;
                const rot = stand.rotation || 0;
                const negRot = -rot;

                // For solo stands, determine which side the member sits on (closer to audience = minY)
                let soloOnLeft = true;
                if (isSolo) {
                  const rad = rot * Math.PI / 180;
                  const leftWorldY = stand.y + (-HALF / 2) * Math.sin(rad);
                  const rightWorldY = stand.y + (HALF / 2) * Math.sin(rad);
                  const minBY = Math.min(...boundary.map(p => p.y));
                  soloOnLeft = leftWorldY <= rightWorldY; // closer to audience (minY)
                }
                const soloMemberX = isSolo ? (soloOnLeft ? -HALF / 2 : HALF / 2) : 0;
                const emptyX = isSolo ? (soloOnLeft ? HALF / 2 : -HALF / 2) : 0;

                return (
                  <Group key={stand.id} x={stand.x} y={stand.y}
                    rotation={rot}
                    draggable={!isDrawing && !lockStandsMode}
                    dragBoundFunc={p => ({
                      x: clamp(p.x, 30, CANVAS_W - 30),
                      y: clamp(p.y, 20, CANVAS_H - 20),
                    })}
                    onDragMove={handleDragMove}
                    onDragEnd={e => handleStandDragEnd(sIdx, e)}
                  >
                    {/* Stand base */}
                    <Rect x={-HALF} y={-SH / 2} width={SW} height={SH}
                      fill={isPremium ? 'rgba(30, 41, 59, 0.9)' : (isDark ? '#334155' : '#f1f5f9')}
                      stroke={mismatch ? '#ef4444' : (isPremium ? getSectionColor(m1?.section) : tc.stageBorder)}
                      strokeWidth={mismatch ? 2.5 : (isPremium ? 1.5 : 1.5)} cornerRadius={isPremium ? 8 : 6}
                      shadowColor={isPremium ? "rgba(0,0,0,0.8)" : "rgba(0,0,0,0.15)"} shadowBlur={isPremium ? 6 : 3} shadowOffset={{ x: 1, y: isPremium ? 3 : 1 }} />
                    {/* Stand icon (music stand) */}
                    <Line points={[-6, -SH / 2 - 8, 0, -SH / 2 - 14, 6, -SH / 2 - 8]}
                      closed fill={mismatch ? '#ef4444' : (isPremium ? '#94a3b8' : tc.stageBorder)} />
                    <Line points={[0, -SH / 2 - 8, 0, -SH / 2]}
                      stroke={mismatch ? '#ef4444' : (isPremium ? '#94a3b8' : tc.stageBorder)} strokeWidth={1.5} />
                    {/* Divider */}
                    {(m2 || isSolo) && <Line points={[0, -SH / 2 + 4, 0, SH / 2 - 4]}
                      stroke={isPremium ? 'rgba(255,255,255,0.1)' : tc.gridLine} strokeWidth={1} />}
                    {/* Mismatch warning */}
                    {mismatch && (
                      <Group rotation={negRot}>
                        <Text text={'⚠ ' + t('seating_stand_mismatch')}
                          x={-HALF} y={SH / 2 + 3} width={SW}
                          align="center" fontSize={9} fill="#ef4444" fontStyle="bold" />
                      </Group>
                    )}
                    {/* L/R labels (counter-rotated) */}
                    {(m2 || isSolo) && (
                      <>
                        <Group x={-HALF / 2} y={-SH / 2 + 8} rotation={negRot}>
                          <Text text={t('seating_stand_left') || 'L'} x={-6} y={-5}
                            fontSize={9} fill={tc.stageLabel} fontStyle="bold" />
                        </Group>
                        <Group x={HALF / 2} y={-SH / 2 + 8} rotation={negRot}>
                          <Text text={t('seating_stand_right') || 'R'} x={-4} y={-5}
                            fontSize={9} fill={tc.stageLabel} fontStyle="bold" />
                        </Group>
                      </>
                    )}
                    {/* Member 1 — left seat for duo, computed side for solo */}
                    {m1 && (() => {
                      const m1Id = stand.members[0];
                      const m1Selected = lockStandsMode && swapSelected === m1Id;
                      const m1x = isSolo ? soloMemberX : -HALF / 2;
                      return isPremium ? (
                        <Group key="m1" x={m1x} y={memberY} rotation={negRot}
                          onClick={() => handleStandMemberClick(m1Id)}>
                          <Rect x={-36} y={-23} width={72} height={46} fill="rgba(30, 41, 59, 0.9)"
                            stroke={m1Selected ? '#facc15' : getSectionColor(m1?.section)}
                            strokeWidth={m1Selected ? 3 : 1} cornerRadius={6}
                            shadowColor="rgba(0,0,0,0.5)" shadowBlur={4} shadowOffset={{ x: 1, y: 2 }} />
                          <Rect x={-33} y={-20} width={3} height={40} fill={getSectionColor(m1?.section)} cornerRadius={1.5} />
                          <Circle x={-20} y={0} radius={10} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
                          <Path data={getInstrumentIconPath(m1?.section)} x={-27} y={-7} scale={{x: 0.6, y: 0.6}} fill="white" opacity={0.8} />
                          <Text text={m1?.name || ''} x={-6} y={-10} width={40} align="left" fontSize={10} fill="#f8fafc" fontStyle="bold" />
                          <Text text={m1?.section || ''} x={-6} y={4} width={40} align="left" fontSize={7} fill="#94a3b8" fontStyle="bold" />
                        </Group>
                      ) : (
                        <React.Fragment key="m1">
                          <Circle x={m1x} y={memberY} radius={R}
                            fill={getSectionColor(m1?.section)}
                            stroke={m1Selected ? '#facc15' : '#fff'}
                            strokeWidth={m1Selected ? 3 : 1.5}
                            onClick={() => handleStandMemberClick(m1Id)} />
                          <Group x={m1x} y={memberY} rotation={negRot}
                            onClick={() => handleStandMemberClick(m1Id)}>
                            <Text text={m1?.name?.slice(0, 2) || '?'} x={-R} y={-6} width={R * 2} align="center" fontSize={10} fill="white" fontStyle="bold" />
                            <Text text={m1?.name || ''} x={-26} y={R + 1} width={52} align="center" fontSize={8} fill={tc.memberNameBelow} fontStyle="bold" />
                            <Text text={m1?.section || ''} x={-26} y={R + 11} width={52} align="center" fontSize={8} fill={tc.stageLabel} fontStyle="bold" />
                          </Group>
                        </React.Fragment>
                      );
                    })()}
                    {/* Member 2 — right seat */}
                    {m2 && (() => {
                      const m2Id = stand.members[1];
                      const m2Selected = lockStandsMode && swapSelected === m2Id;
                      return isPremium ? (
                        <Group key="m2" x={HALF / 2} y={memberY} rotation={negRot}
                          onClick={() => handleStandMemberClick(m2Id)}>
                          <Rect x={-36} y={-23} width={72} height={46} fill="rgba(30, 41, 59, 0.9)"
                            stroke={m2Selected ? '#facc15' : getSectionColor(m2?.section)}
                            strokeWidth={m2Selected ? 3 : 1} cornerRadius={6}
                            shadowColor="rgba(0,0,0,0.5)" shadowBlur={4} shadowOffset={{ x: 1, y: 2 }} />
                          <Rect x={-33} y={-20} width={3} height={40} fill={getSectionColor(m2?.section)} cornerRadius={1.5} />
                          <Circle x={-20} y={0} radius={10} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
                          <Path data={getInstrumentIconPath(m2?.section)} x={-27} y={-7} scale={{x: 0.6, y: 0.6}} fill="white" opacity={0.8} />
                          <Text text={m2?.name || ''} x={-6} y={-10} width={40} align="left" fontSize={10} fill="#f8fafc" fontStyle="bold" />
                          <Text text={m2?.section || ''} x={-6} y={4} width={40} align="left" fontSize={7} fill="#94a3b8" fontStyle="bold" />
                        </Group>
                      ) : (
                        <React.Fragment key="m2">
                          <Circle x={HALF / 2} y={memberY} radius={R}
                            fill={getSectionColor(m2?.section)}
                            stroke={m2Selected ? '#facc15' : '#fff'}
                            strokeWidth={m2Selected ? 3 : 1.5}
                            onClick={() => handleStandMemberClick(m2Id)} />
                          <Group x={HALF / 2} y={memberY} rotation={negRot}
                            onClick={() => handleStandMemberClick(m2Id)}>
                            <Text text={m2?.name?.slice(0, 2) || '?'} x={-R} y={-6} width={R * 2} align="center" fontSize={10} fill="white" fontStyle="bold" />
                            <Text text={m2?.name || ''} x={-26} y={R + 1} width={52} align="center" fontSize={8} fill={tc.memberNameBelow} fontStyle="bold" />
                            <Text text={m2?.section || ''} x={-26} y={R + 11} width={52} align="center" fontSize={8} fill={tc.stageLabel} fontStyle="bold" />
                          </Group>
                        </React.Fragment>
                      );
                    })()}
                    {/* Solo stand — empty seat placeholder */}
                    {isSolo && !isPremium && (
                      <Circle x={emptyX} y={memberY} radius={R}
                        fill="transparent" stroke={tc.emptySeat} strokeWidth={2} dash={[4, 3]} />
                    )}
                    {isSolo && isPremium && (
                      <Group x={emptyX} y={memberY} rotation={negRot}>
                        <Rect x={-36} y={-23} width={72} height={46} fill="transparent" stroke="rgba(255,255,255,0.1)" strokeWidth={1} dash={[4, 3]} cornerRadius={6} />
                      </Group>
                    )}
                  </Group>
                );
              })}

              {/* Conductor podium */}
              {conductor && (() => {
                const cMember = conductor.memberId ? getMemberInfo(conductor.memberId) : null;
                return (
                  <Group x={conductor.x} y={conductor.y}
                    draggable={!isDrawing}
                    dragBoundFunc={p => ({
                      x: clamp(p.x, 20, CANVAS_W - 20),
                      y: clamp(p.y, 20, CANVAS_H - 20),
                    })}
                    onDragMove={handleDragMove}
                    onDragEnd={handleConductorDragEnd}
                  >
                    <Rect x={-25} y={-20} width={50} height={40}
                      fill={tc.conductorFill} stroke={tc.conductorStroke}
                      strokeWidth={2} cornerRadius={isPremium ? 4 : 8}
                      shadowColor={isPremium ? "rgba(0,0,0,0.8)" : "rgba(0,0,0,0.25)"} shadowBlur={5} shadowOffset={{ x: 1, y: 2 }} />
                    {/* Premium Conductor Stand 3D extra line */}
                    {isPremium && <Rect x={-22} y={-17} width={44} height={34} stroke="rgba(255,255,255,0.2)" strokeWidth={1} cornerRadius={2} />}
                    
                    {cMember ? (
                      isPremium ? (
                        <>
                          <Circle y={-2} radius={12} fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.3)" strokeWidth={1} />
                          <Text text={cMember.name?.slice(0, 1) || '?'} x={-12} y={-6} width={24} align="center" fontSize={9} fill="white" fontStyle="bold" />
                          <Text text={cMember.name || ''} x={-30} y={22} width={60} align="center" fontSize={9} fill="#f8fafc" fontStyle="bold" />
                        </>
                      ) : (
                        <>
                          <Circle y={-2} radius={12}
                            fill={getSectionColor(cMember.section)} stroke="#fff" strokeWidth={1.5} />
                          <Text text={cMember.name?.slice(0, 2) || '?'}
                            x={-12} y={-8} width={24}
                            align="center" fontSize={9} fill="white" fontStyle="bold" />
                          <Text text={cMember.name || ''}
                            x={-30} y={22} width={60}
                            align="center" fontSize={8} fill={tc.memberNameBelow} fontStyle="bold" />
                        </>
                      )
                    ) : (
                      <Text text={t('seating_conductor') || '指揮'}
                        x={-25} y={-7} width={50}
                        align="center" fontSize={11} fill="#fff" fontStyle="bold" />
                    )}
                  </Group>
                );
              })()}
            </Layer>
          </Stage>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 8, fontSize: 12 }}>
          {Object.entries(
            [...positions, ...stands.flatMap(s => s.members.map(id => getMemberInfo(id)).filter(Boolean))]
              .reduce((acc, p) => { const sec = p.section; if (sec) acc[sec] = getSectionColor(sec); return acc; }, {})
          ).map(([section, color]) => (
            <span key={section} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: color }} /> {section}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
