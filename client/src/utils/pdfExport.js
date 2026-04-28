import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

let fontLoaded = false;

async function ensureFont(doc) {
  if (fontLoaded) {
    doc.setFont('NotoSansTC');
    return;
  }
  try {
    const fontModule = await import('./notoSansTCBase64.js');
    const fontBase64 = fontModule.default;
    if (fontBase64 && fontBase64.length > 100) {
      doc.addFileToVFS('NotoSansTC-Regular.ttf', fontBase64);
      doc.addFont('NotoSansTC-Regular.ttf', 'NotoSansTC', 'normal');
      doc.setFont('NotoSansTC');
      fontLoaded = true;
    }
  } catch (e) {
    console.warn('Chinese font not available, using default font.', e);
  }
}

function formatDate(d) {
  if (!d) return '-';
  return d;
}

// ==========================================
// Report 1: Member Roster
// ==========================================
export async function exportMemberRoster(concert, t) {
  const doc = new jsPDF();
  await ensureFont(doc);

  doc.setFontSize(18);
  doc.text(concert.name, 14, 20);
  doc.setFontSize(11);
  doc.text(`${t('th_date')}: ${formatDate(concert.date)}`, 14, 28);
  doc.text(`${t('concert_tab_members')} - ${t('members_title')}`, 14, 35);

  const members = concert.members || [];
  const grouped = {};
  members.forEach(m => {
    const section = m.section || t('section_other');
    if (!grouped[section]) grouped[section] = [];
    grouped[section].push(m);
  });

  let startY = 42;
  Object.entries(grouped).forEach(([section, sectionMembers]) => {
    autoTable(doc, {
      startY,
      head: [[section, t('th_nickname'), t('th_instrument'), t('th_role'), t('th_email'), t('th_phone')]],
      body: sectionMembers.map(m => [
        m.name, m.nickname || '', m.instrument || '', m.role || '', m.email || '', m.phone || '',
      ]),
      styles: { font: fontLoaded ? 'NotoSansTC' : 'helvetica', fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [37, 99, 235], fontStyle: 'bold' },
      margin: { left: 14, right: 14 },
    });
    startY = doc.lastAutoTable.finalY + 8;
  });

  doc.save(`${concert.name}_members.pdf`);
}

// ==========================================
// Report 2: Programme
// ==========================================
export async function exportProgramme(concert, t) {
  const doc = new jsPDF();
  await ensureFont(doc);

  doc.setFontSize(20);
  doc.text(concert.name, 14, 22);
  doc.setFontSize(11);
  doc.text(`${t('th_date')}: ${formatDate(concert.date)}`, 14, 30);
  if (concert.venue_name) {
    doc.text(`${t('th_venue')}: ${concert.venue_name}`, 14, 37);
  }

  doc.setFontSize(14);
  doc.text(t('concert_tab_programme'), 14, 50);

  const pieces = concert.pieces || [];
  const half1 = pieces.filter(p => p.half === 1);
  const half2 = pieces.filter(p => p.half === 2);

  let startY = 56;

  if (half1.length > 0) {
    doc.setFontSize(12);
    doc.text('— I —', 100, startY);
    startY += 4;
    autoTable(doc, {
      startY,
      head: [['#', t('th_title'), t('th_composer'), t('th_duration')]],
      body: half1.map((p, i) => [
        i + 1, p.title, p.composer || '', p.duration_minutes ? `${p.duration_minutes} min` : '',
      ]),
      styles: { font: fontLoaded ? 'NotoSansTC' : 'helvetica', fontSize: 10, cellPadding: 4 },
      headStyles: { fillColor: [37, 99, 235] },
      columnStyles: { 0: { cellWidth: 15 } },
      margin: { left: 14, right: 14 },
    });
    startY = doc.lastAutoTable.finalY + 10;
  }

  if (half2.length > 0) {
    doc.setFontSize(11);
    doc.text('— Intermission —', 82, startY);
    startY += 8;
    doc.text('— II —', 100, startY);
    startY += 4;
    autoTable(doc, {
      startY,
      head: [['#', t('th_title'), t('th_composer'), t('th_duration')]],
      body: half2.map((p, i) => [
        half1.length + i + 1, p.title, p.composer || '', p.duration_minutes ? `${p.duration_minutes} min` : '',
      ]),
      styles: { font: fontLoaded ? 'NotoSansTC' : 'helvetica', fontSize: 10, cellPadding: 4 },
      headStyles: { fillColor: [37, 99, 235] },
      columnStyles: { 0: { cellWidth: 15 } },
      margin: { left: 14, right: 14 },
    });
    startY = doc.lastAutoTable.finalY + 10;
  }

  // Total duration
  const totalMin = pieces.reduce((sum, p) => sum + (p.duration_minutes || 0), 0);
  doc.setFontSize(10);
  doc.text(`${t('th_duration')}: ${totalMin} min`, 14, startY);

  doc.save(`${concert.name}_programme.pdf`);
}

// ==========================================
// Report 3: Attendance Sheet (for rehearsals)
// ==========================================
export async function exportAttendanceSheet(concert, rehearsals, t) {
  const doc = new jsPDF('landscape');
  await ensureFont(doc);

  doc.setFontSize(16);
  doc.text(`${concert.name} - ${t('rehearsals_title')}`, 14, 18);

  const members = concert.members || [];
  const sessions = rehearsals || [];

  if (sessions.length === 0 || members.length === 0) {
    doc.setFontSize(12);
    doc.text(t('rehearsals_empty'), 14, 35);
    doc.save(`${concert.name}_attendance.pdf`);
    return;
  }

  const head = [
    t('th_name'), t('th_section'),
    ...sessions.map(s => `${s.date}\n${s.type}`),
  ];

  const body = members.map(m => {
    const row = [m.name, m.section || ''];
    sessions.forEach(s => {
      const att = (s.attendance || []).find(a => a.concert_member_id === m.id);
      row.push(att ? (att.status === 'present' ? '✓' : att.status === 'excused' ? 'E' : '✗') : '');
    });
    return row;
  });

  autoTable(doc, {
    startY: 25,
    head: [head],
    body,
    styles: { font: fontLoaded ? 'NotoSansTC' : 'helvetica', fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [37, 99, 235], fontSize: 7 },
    margin: { left: 10, right: 10 },
  });

  doc.save(`${concert.name}_attendance.pdf`);
}

// ==========================================
// Report 4: Status Matrix PDF
// ==========================================
export async function exportStatusMatrix(concert, matrix, t) {
  const doc = new jsPDF('landscape');
  await ensureFont(doc);

  doc.setFontSize(16);
  doc.text(`${concert.name} - ${t('matrix_title')}`, 14, 18);

  const members = concert.members || [];
  const pieces = concert.pieces || [];

  const statusLabels = {
    on_stage: t('status_on_stage'),
    offstage_standby: t('status_offstage_standby'),
    transitioning: t('status_transitioning'),
    not_required: t('status_not_required'),
  };

  const matrixMap = {};
  (matrix || []).forEach(e => {
    matrixMap[`${e.concert_member_id}_${e.concert_piece_id}`] = e.status;
  });

  const head = [t('th_name'), t('th_section'), ...pieces.map(p => p.title)];
  const body = members.map(m => {
    const row = [m.name, m.section || ''];
    pieces.forEach(p => {
      const status = matrixMap[`${m.id}_${p.id}`] || 'not_required';
      row.push(statusLabels[status] || status);
    });
    return row;
  });

  autoTable(doc, {
    startY: 25,
    head: [head],
    body,
    styles: { font: fontLoaded ? 'NotoSansTC' : 'helvetica', fontSize: 7, cellPadding: 2 },
    headStyles: { fillColor: [37, 99, 235], fontSize: 7 },
    margin: { left: 10, right: 10 },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index >= 2) {
        const val = data.cell.raw;
        if (val === statusLabels.on_stage) data.cell.styles.fillColor = [220, 252, 231];
        else if (val === statusLabels.offstage_standby) data.cell.styles.fillColor = [254, 243, 199];
        else if (val === statusLabels.transitioning) data.cell.styles.fillColor = [219, 234, 254];
        else if (val === statusLabels.not_required) data.cell.styles.fillColor = [241, 245, 249];
      }
    },
  });

  doc.save(`${concert.name}_status_matrix.pdf`);
}

// ==========================================
// Report 5: Seating & Stand Assignments
// ==========================================

const COLORS_BY_SECTION = {
  'Violin I': [59,130,246], '第一小提琴': [59,130,246],
  'Violin II': [99,102,241], '第二小提琴': [99,102,241],
  'Viola': [139,92,246], '中提琴': [139,92,246],
  'Cello': [168,85,247], '大提琴': [168,85,247],
  'Double Bass': [217,70,239], '低音提琴': [217,70,239],
  'Flute': [6,182,212], '長笛': [6,182,212],
  'Oboe': [8,145,178], '雙簧管': [8,145,178],
  'Clarinet': [13,148,136], '單簧管': [13,148,136],
  'Bassoon': [5,150,105], '巴松管': [5,150,105],
  'Horn': [202,138,4], '法國號': [202,138,4],
  'Trumpet': [234,88,12], '小號': [234,88,12],
  'Trombone': [220,38,38], '長號': [220,38,38],
  'Tuba': [185,28,28], '低音號': [185,28,28],
  'Timpani': [120,113,108], '定音鼓': [120,113,108],
  'Percussion': [168,162,158], '打擊樂': [168,162,158],
  'Harp': [244,114,182], '豎琴': [244,114,182],
  'Piano': [100,116,139], '鋼琴': [100,116,139],
};

function getPdfSectionColor(section) {
  return COLORS_BY_SECTION[section] || [148,163,184];
}

// Build stand numbering map for a piece
function buildStandMap(piece, members, L, R) {
  const map = {};
  const stands = piece.stands || [];
  const cond = piece.conductor;
  const sorted = [...stands];
  if (cond) sorted.sort((a, b) => Math.hypot(a.x - cond.x, a.y - cond.y) - Math.hypot(b.x - cond.x, b.y - cond.y));
  const sectionCounters = {};
  sorted.forEach(s => {
    const m1 = members.find(m => m.id === s.members[0]);
    const section = m1?.section || '?';
    if (!sectionCounters[section]) sectionCounters[section] = 0;
    sectionCounters[section]++;
    const num = sectionCounters[section];
    s.members.forEach((cmId, i) => {
      const side = s.members.length === 1 ? '' : (i === 0 ? L : R);
      map[cmId] = { num, side, section };
    });
  });
  (piece.positions || []).forEach(pos => {
    if (!map[pos.concert_member_id]) {
      map[pos.concert_member_id] = { num: null, side: '', section: pos.section || '' };
    }
  });
  return map;
}

export async function exportSeatingAssignments(concert, seatingData, t) {
  const doc = new jsPDF('landscape');
  await ensureFont(doc);

  const fontName = fontLoaded ? 'NotoSansTC' : 'helvetica';
  const pieces = seatingData || [];
  const members = concert.members || [];
  const L = t('seating_stand_left') || 'L';
  const R = t('seating_stand_right') || 'R';

  // ---- Page 1: Stand Assignment Matrix (Member × Piece) ----
  doc.setFontSize(16);
  doc.text(`${concert.name} - ${t('seating_stands') || 'Stands'}`, 14, 18);

  const pieceStandMaps = pieces.map(piece => buildStandMap(piece, members, L, R));

  const head = [
    t('th_name'), t('th_section'),
    ...pieces.map((p, i) => `${i + 1}. ${p.title?.length > 12 ? p.title.slice(0, 12) + '...' : p.title}`),
  ];

  const body = members.map(m => {
    const row = [m.name, m.section || ''];
    pieces.forEach((_, pi) => {
      const info = pieceStandMaps[pi][m.id];
      if (!info) row.push('-');
      else if (info.num) row.push(`#${info.num}${info.side ? ' ' + info.side : ''}`);
      else row.push(t('seating_individual') || 'Ind.');
    });
    return row;
  });

  autoTable(doc, {
    startY: 25,
    head: [head],
    body,
    styles: { font: fontName, fontSize: 7, cellPadding: 2 },
    headStyles: { fillColor: [37, 99, 235], fontSize: 7 },
    margin: { left: 10, right: 10 },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index >= 2) {
        const val = data.cell.raw;
        if (val && val !== '-') data.cell.styles.fillColor = [220, 252, 231];
        else data.cell.styles.fillColor = [241, 245, 249];
      }
    },
  });

  // ---- Per-piece visual stage diagram + stand table ----
  const CANVAS_W = 900, CANVAS_H = 600;
  // PDF drawing area for stage diagram (landscape A4 ≈ 297x210mm)
  const STAGE_LEFT = 14, STAGE_TOP = 32;
  const STAGE_PDF_W = 170, STAGE_PDF_H = 115;
  const TABLE_LEFT = 192;

  pieces.forEach((piece, pi) => {
    const positions = piece.positions || [];
    const stands = piece.stands || [];
    const cond = piece.conductor;
    if (positions.length === 0 && stands.length === 0) return;

    doc.addPage('landscape');

    // Title
    doc.setFontSize(14);
    doc.text(`${pi + 1}. ${piece.title}`, 14, 14);
    if (piece.composer) {
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(piece.composer, 14, 20);
      doc.setTextColor(0, 0, 0);
    }

    // ---- Draw stage boundary ----
    const boundary = piece.polygon || [
      { x: 50, y: 50 }, { x: 850, y: 50 },
      { x: 850, y: 500 }, { x: 50, y: 500 },
    ];
    const bMinX = Math.min(...boundary.map(p => p.x));
    const bMaxX = Math.max(...boundary.map(p => p.x));
    const bMinY = Math.min(...boundary.map(p => p.y));
    const bMaxY = Math.max(...boundary.map(p => p.y));
    const bW = bMaxX - bMinX || 1;
    const bH = bMaxY - bMinY || 1;

    // Scale factor: canvas coords → PDF coords
    const scaleX = STAGE_PDF_W / bW;
    const scaleY = STAGE_PDF_H / bH;
    const scale = Math.min(scaleX, scaleY);
    const offsetX = STAGE_LEFT + (STAGE_PDF_W - bW * scale) / 2;
    const offsetY = STAGE_TOP + (STAGE_PDF_H - bH * scale) / 2;

    const tx = (x) => offsetX + (x - bMinX) * scale;
    const ty = (y) => offsetY + (y - bMinY) * scale;

    // Stage background
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(148, 163, 184);
    doc.setLineWidth(0.3);
    if (boundary.length >= 3) {
      const pts = boundary.map(p => [tx(p.x), ty(p.y)]);
      // Draw polygon
      doc.setFillColor(241, 245, 249);
      doc.lines(
        pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]),
        pts[0][0], pts[0][1], [1, 1], 'FD', true
      );
    }

    // Front edge highlight (bottom = audience)
    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(1.2);
    const bottomPts = boundary.filter(p => Math.abs(p.y - bMaxY) < 20).sort((a, b) => a.x - b.x);
    if (bottomPts.length >= 2) {
      doc.line(tx(bottomPts[0].x), ty(bottomPts[0].y), tx(bottomPts[bottomPts.length - 1].x), ty(bottomPts[bottomPts.length - 1].y));
    }

    // Stage/Audience labels
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    const centerX = tx((bMinX + bMaxX) / 2);
    doc.text(t('seating_stage') || 'STAGE', centerX, ty(bMinY) - 2, { align: 'center' });
    doc.setTextColor(37, 99, 235);
    doc.text(t('seating_audience') || 'AUDIENCE', centerX, ty(bMaxY) + 5, { align: 'center' });
    doc.setTextColor(0, 0, 0);

    // ---- Draw stands ----
    const standMap = buildStandMap(piece, members, L, R);
    const standMemberIds = new Set(stands.flatMap(s => s.members));
    const R_CIRCLE = 3.2; // member circle radius in PDF mm

    stands.forEach(stand => {
      const sx = tx(stand.x);
      const sy = ty(stand.y);
      const rot = (stand.rotation || 0) * Math.PI / 180;
      const SW = 16, SH = 10; // stand rect in mm
      const HALF = SW / 2;

      // Stand rectangle (rotated)
      doc.saveGraphicsState();
      // We'll draw unrotated for simplicity but offset members correctly
      const m1 = members.find(m => m.id === stand.members[0]);
      const m2 = stand.members[1] ? members.find(m => m.id === stand.members[1]) : null;
      const isSolo = stand.members.length === 1;
      const col1 = getPdfSectionColor(m1?.section);

      // Draw stand outline (simplified — no rotation in PDF, just position)
      doc.setDrawColor(180, 180, 180);
      doc.setLineWidth(0.2);
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(sx - HALF, sy - SH / 2, SW, SH, 1.5, 1.5, 'FD');

      // Stand number label
      const info = standMap[stand.members[0]];
      if (info?.num) {
        doc.setFontSize(5);
        doc.setTextColor(100, 100, 100);
        doc.text(`#${info.num}`, sx, sy - SH / 2 - 1, { align: 'center' });
      }

      // Member 1 circle
      const m1x = m2 ? sx - HALF / 2 : sx;
      doc.setFillColor(col1[0], col1[1], col1[2]);
      doc.circle(m1x, sy, R_CIRCLE, 'F');
      doc.setFontSize(4.5);
      doc.setTextColor(255, 255, 255);
      doc.text((m1?.name || '?').slice(0, 2), m1x, sy + 1.2, { align: 'center' });

      // Member 2 circle (or empty placeholder for solo)
      if (m2) {
        const col2 = getPdfSectionColor(m2?.section);
        doc.setFillColor(col2[0], col2[1], col2[2]);
        doc.circle(sx + HALF / 2, sy, R_CIRCLE, 'F');
        doc.setTextColor(255, 255, 255);
        doc.text((m2.name || '?').slice(0, 2), sx + HALF / 2, sy + 1.2, { align: 'center' });
      } else if (isSolo) {
        doc.setDrawColor(180, 180, 180);
        doc.setLineWidth(0.3);
        const emptyX = sx + HALF / 2;
        doc.circle(emptyX, sy, R_CIRCLE, 'S');
      }
      doc.restoreGraphicsState();
    });

    // ---- Draw individual (non-stand) members ----
    positions.forEach(pos => {
      if (standMemberIds.has(pos.concert_member_id)) return;
      const px = tx(pos.x);
      const py = ty(pos.y);
      const col = getPdfSectionColor(pos.section);
      doc.setFillColor(col[0], col[1], col[2]);
      doc.circle(px, py, R_CIRCLE, 'F');
      doc.setFontSize(4.5);
      doc.setTextColor(255, 255, 255);
      doc.text((pos.name || '?').slice(0, 2), px, py + 1.2, { align: 'center' });
    });

    // ---- Draw conductor ----
    if (cond) {
      const cx = tx(cond.x), cy = ty(cond.y);
      doc.setFillColor(217, 119, 6);
      doc.setDrawColor(180, 83, 9);
      doc.setLineWidth(0.5);
      doc.circle(cx, cy, 4, 'FD');
      doc.setFontSize(5);
      doc.setTextColor(255, 255, 255);
      doc.text('\u266A', cx, cy + 1.3, { align: 'center' }); // ♪
    }

    // ---- Section color legend ----
    doc.setTextColor(0, 0, 0);
    const usedSections = {};
    positions.forEach(p => { if (p.section) usedSections[p.section] = getPdfSectionColor(p.section); });
    stands.forEach(s => {
      s.members.forEach(id => {
        const m = members.find(mm => mm.id === id);
        if (m?.section) usedSections[m.section] = getPdfSectionColor(m.section);
      });
    });

    let legendY = STAGE_TOP + STAGE_PDF_H + 12;
    let legendX = STAGE_LEFT;
    doc.setFontSize(6);
    Object.entries(usedSections).forEach(([section, col]) => {
      doc.setFillColor(col[0], col[1], col[2]);
      doc.circle(legendX + 1.5, legendY - 1, 1.5, 'F');
      doc.setTextColor(60, 60, 60);
      doc.text(section, legendX + 4.5, legendY);
      legendX += doc.getTextWidth(section) + 8;
      if (legendX > STAGE_LEFT + STAGE_PDF_W) {
        legendX = STAGE_LEFT;
        legendY += 5;
      }
    });

    // ---- Stand detail table on the right side ----
    doc.setTextColor(0, 0, 0);
    const standsBySection = {};
    const sortedStands = [...stands];
    if (cond) sortedStands.sort((a, b) => Math.hypot(a.x - cond.x, a.y - cond.y) - Math.hypot(b.x - cond.x, b.y - cond.y));
    const secCtr = {};
    sortedStands.forEach(s => {
      const m1 = members.find(m => m.id === s.members[0]);
      const section = m1?.section || '?';
      if (!secCtr[section]) secCtr[section] = 0;
      secCtr[section]++;
      if (!standsBySection[section]) standsBySection[section] = [];
      const m2 = s.members[1] ? members.find(m => m.id === s.members[1]) : null;
      standsBySection[section].push({
        num: secCtr[section],
        left: m1?.name || '?',
        right: m2 ? m2.name : (s.members.length === 1 ? `(Solo)` : ''),
      });
    });

    if (Object.keys(standsBySection).length > 0) {
      const detailBody = [];
      Object.entries(standsBySection).forEach(([section, sStands]) => {
        sStands.forEach((s, i) => {
          detailBody.push([i === 0 ? section : '', `#${s.num}`, s.left, s.right]);
        });
      });

      autoTable(doc, {
        startY: STAGE_TOP - 2,
        head: [[t('th_section'), '#', L, R]],
        body: detailBody,
        styles: { font: fontName, fontSize: 7, cellPadding: 2 },
        headStyles: { fillColor: [37, 99, 235], fontSize: 7 },
        margin: { left: TABLE_LEFT, right: 10 },
        tableWidth: 95,
        columnStyles: { 0: { fontStyle: 'bold', cellWidth: 28 }, 1: { cellWidth: 10 } },
      });
    }
  });

  doc.save(`${concert.name}_seating.pdf`);
}
