const { getDb } = require('../db/connection');

function generateInteractiveHTML(concertId) {
  const db = getDb();
  const concert = db.prepare(`SELECT c.*, v.name as venue_name FROM concerts c LEFT JOIN venues v ON c.venue_id = v.id WHERE c.id = ?`).get(concertId);
  if (!concert) throw new Error('Concert not found');

  const members = db.prepare(`
    SELECT cm.id as concert_member_id, cm.role, m.name, m.nickname, m.section, m.instrument, m.email, m.phone
    FROM concert_members cm JOIN members m ON cm.member_id = m.id
    WHERE cm.concert_id = ? ORDER BY m.section, m.name
  `).all(concertId);

  const pieces = db.prepare(`
    SELECT cp.id as concert_piece_id, cp.order_index, cp.half, p.title, p.composer, p.duration_minutes
    FROM concert_pieces cp JOIN pieces p ON cp.piece_id = p.id
    WHERE cp.concert_id = ? ORDER BY cp.order_index
  `).all(concertId);

  const matrix = db.prepare(`
    SELECT sm.concert_member_id, sm.concert_piece_id, sm.status
    FROM status_matrix sm JOIN concert_members cm ON sm.concert_member_id = cm.id
    WHERE cm.concert_id = ?
  `).all(concertId);

  const rehearsals = db.prepare(`
    SELECT rs.*, v.name as venue_name FROM rehearsal_sessions rs
    LEFT JOIN venues v ON rs.venue_id = v.id WHERE rs.concert_id = ? ORDER BY rs.date, rs.start_time
  `).all(concertId);

  const transitions = db.prepare(`
    SELECT t.*, p1.title as from_title, p2.title as to_title
    FROM transitions t
    JOIN concert_pieces cp1 ON t.from_piece_id = cp1.id JOIN pieces p1 ON cp1.piece_id = p1.id
    JOIN concert_pieces cp2 ON t.to_piece_id = cp2.id JOIN pieces p2 ON cp2.piece_id = p2.id
    WHERE t.concert_id = ? ORDER BY cp1.order_index
  `).all(concertId);

  // Fetch seating data for all pieces
  const seatingByPiece = {};
  pieces.forEach(piece => {
    const layout = db.prepare('SELECT * FROM seating_layouts WHERE concert_piece_id = ?').get(piece.concert_piece_id);
    if (!layout) return;
    const config = JSON.parse(layout.config_json || '{}');
    const positions = db.prepare(`
      SELECT sp.*, m.name, m.section, m.instrument
      FROM seat_positions sp
      JOIN concert_members cm ON sp.concert_member_id = cm.id
      JOIN members m ON cm.member_id = m.id
      WHERE sp.layout_id = ?
      ORDER BY m.section, m.name
    `).all(layout.id);
    seatingByPiece[piece.concert_piece_id] = {
      stands: config.stands || [],
      conductor: config.conductor || null,
      polygon: config.polygon || null,
      positions,
    };
  });

  const data = JSON.stringify({ concert, members, pieces, matrix, rehearsals, transitions, seatingByPiece });

  return `<!DOCTYPE html>
<html lang="zh-TW">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${concert.name} - Query</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,'Noto Sans TC',sans-serif;background:#f8fafc;color:#1e293b;line-height:1.6;padding:16px}
.header{text-align:center;padding:20px;background:#fff;border-radius:12px;margin-bottom:16px;box-shadow:0 1px 3px rgba(0,0,0,.1)}
.header h1{font-size:22px;color:#2563eb}
.header p{font-size:14px;color:#64748b}
.search-box{padding:12px;background:#fff;border-radius:8px;margin-bottom:16px;box-shadow:0 1px 3px rgba(0,0,0,.1)}
.search-box input{width:100%;padding:10px 14px;border:2px solid #e2e8f0;border-radius:8px;font-size:16px;outline:none}
.search-box input:focus{border-color:#2563eb}
.card{background:#fff;border-radius:8px;padding:16px;margin-bottom:12px;box-shadow:0 1px 3px rgba(0,0,0,.1)}
.card h3{font-size:16px;margin-bottom:8px;color:#2563eb}
.badge{display:inline-block;padding:2px 8px;border-radius:12px;font-size:12px;font-weight:500}
.badge-stage{background:#dcfce7;color:#166534}
.badge-standby{background:#fef3c7;color:#92400e}
.badge-transition{background:#dbeafe;color:#1e40af}
.badge-off{background:#f1f5f9;color:#475569}
table{width:100%;border-collapse:collapse;font-size:13px}
th,td{padding:8px;text-align:left;border-bottom:1px solid #e2e8f0}
th{font-weight:600;color:#64748b;font-size:12px}
.timeline-item{padding:8px 12px;border-left:3px solid #2563eb;margin-bottom:8px;background:#f8fafc;border-radius:0 8px 8px 0}
.timeline-item.off{border-left-color:#94a3b8;opacity:.6}
.hidden{display:none}
.result-count{font-size:13px;color:#64748b;margin-bottom:8px}
.member-list{cursor:pointer}
.member-list:hover{background:#f1f5f9}
.seating-section{margin-top:24px}
.seating-section h2{font-size:18px;color:#2563eb;margin-bottom:16px;padding-bottom:8px;border-bottom:2px solid #e2e8f0}
.piece-seating{background:#fff;border-radius:12px;padding:20px;margin-bottom:20px;box-shadow:0 1px 3px rgba(0,0,0,.1)}
.piece-seating h3{font-size:15px;margin-bottom:4px;color:#1e293b}
.piece-seating .composer{font-size:12px;color:#64748b;margin-bottom:12px}
.stage-container{display:flex;gap:20px;flex-wrap:wrap;align-items:flex-start}
.stage-svg-wrap{flex:1;min-width:320px;max-width:600px}
.stage-svg-wrap svg{width:100%;height:auto;border-radius:8px;background:#f1f5f9}
.stand-table-wrap{flex:0 0 280px}
.stand-table-wrap table{font-size:12px}
.stand-table-wrap th{background:#f1f5f9;font-size:11px}
.section-legend{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;font-size:11px;color:#475569}
.section-legend span{display:flex;align-items:center;gap:3px}
.section-legend .dot{width:10px;height:10px;border-radius:50%;display:inline-block}
</style>
</head>
<body>
<div class="header">
  <h1>${concert.name}</h1>
  <p>${concert.date || ''} ${concert.performance_start_time ? '| ' + concert.performance_start_time : ''} ${concert.venue_name ? '| ' + concert.venue_name : ''}</p>
</div>
<div class="search-box">
  <input type="text" id="search" placeholder="搜尋成員姓名 / Search member name..." autofocus>
</div>
<div id="results"></div>
<div id="seating-diagrams"></div>
<div id="all-members" class="card">
  <h3>All Members (${members.length})</h3>
  <table><thead><tr><th>Name</th><th>Section</th><th>Instrument</th><th>Role</th></tr></thead>
  <tbody id="member-table"></tbody></table>
</div>

<script>
const DATA = ${data};
const statusLabels = {on_stage:'On Stage / 上台',offstage_standby:'Standby / 待命',transitioning:'Transitioning / 換場中',not_required:'Not Required / 無需參與'};
const statusClass = {on_stage:'stage',offstage_standby:'standby',transitioning:'transition',not_required:'off'};

// Build stand lookup: pieceId → memberId → { num, side }
const standLookup = {};
Object.entries(DATA.seatingByPiece || {}).forEach(([pieceId, sdata]) => {
  const map = {};
  const stands = sdata.stands || [];
  const cond = sdata.conductor;
  const sorted = [...stands];
  if (cond) sorted.sort((a, b) => Math.hypot(a.x-cond.x,a.y-cond.y) - Math.hypot(b.x-cond.x,b.y-cond.y));
  const secCtr = {};
  sorted.forEach(s => {
    const m1 = DATA.members.find(m => m.concert_member_id === s.members[0]);
    const sec = m1 ? m1.section : '?';
    if (!secCtr[sec]) secCtr[sec] = 0;
    secCtr[sec]++;
    s.members.forEach((cmId, i) => {
      map[cmId] = { num: secCtr[sec], side: s.members.length===1 ? '' : (i===0 ? 'L' : 'R') };
    });
  });
  standLookup[pieceId] = map;
});

// Build matrix map
const matrixMap = {};
DATA.matrix.forEach(m => { matrixMap[m.concert_member_id + '_' + m.concert_piece_id] = m.status; });

// Render member table
const tbody = document.getElementById('member-table');
DATA.members.forEach(m => {
  const tr = document.createElement('tr');
  tr.className = 'member-list';
  tr.innerHTML = '<td><strong>' + m.name + '</strong></td><td>' + (m.section||'') + '</td><td>' + (m.instrument||'') + '</td><td>' + m.role + '</td>';
  tr.onclick = () => { document.getElementById('search').value = m.name; doSearch(); };
  tbody.appendChild(tr);
});

// Search
const searchInput = document.getElementById('search');
searchInput.addEventListener('input', doSearch);

// Section colors
const SECTION_COLORS = {
  'Violin I':'#3b82f6','第一小提琴':'#3b82f6',
  'Violin II':'#8b5cf6','第二小提琴':'#8b5cf6',
  'Viola':'#a855f7','中提琴':'#a855f7',
  'Cello':'#ec4899','大提琴':'#ec4899',
  'Double Bass':'#d946ef','低音提琴':'#d946ef',
  'Flute':'#06b6d4','長笛':'#06b6d4',
  'Oboe':'#0891b2','雙簧管':'#0891b2',
  'Clarinet':'#0d9488','單簧管':'#0d9488',
  'Bassoon':'#059669','巴松管':'#059669',
  'Horn':'#ca8a04','法國號':'#ca8a04',
  'Trumpet':'#ea580c','小號':'#ea580c',
  'Trombone':'#dc2626','長號':'#dc2626',
  'Tuba':'#b91c1c','低音號':'#b91c1c',
  'Timpani':'#78716c','定音鼓':'#78716c',
  'Percussion':'#a8a29e','打擊樂':'#a8a29e',
  'Harp':'#f472b6','豎琴':'#f472b6',
  'Piano':'#64748b','鋼琴':'#64748b',
};
function secColor(s) { return SECTION_COLORS[s] || '#94a3b8'; }

// Render seating diagrams
function renderSeatingDiagrams() {
  const container = document.getElementById('seating-diagrams');
  if (!DATA.pieces.length) return;
  const hasAny = DATA.pieces.some(p => DATA.seatingByPiece[p.concert_piece_id]);
  if (!hasAny) return;

  let html = '<div class="seating-section"><h2>Seating Arrangements / 座位安排</h2>';

  DATA.pieces.forEach((piece, pi) => {
    const sd = DATA.seatingByPiece[piece.concert_piece_id];
    if (!sd) return;
    const positions = sd.positions || [];
    const stands = sd.stands || [];
    const cond = sd.conductor;
    if (positions.length === 0 && stands.length === 0) return;

    const boundary = sd.polygon || [{x:50,y:50},{x:850,y:50},{x:850,y:500},{x:50,y:500}];
    const xs = boundary.map(p=>p.x), ys = boundary.map(p=>p.y);
    const bMinX=Math.min(...xs), bMaxX=Math.max(...xs), bMinY=Math.min(...ys), bMaxY=Math.max(...ys);
    const bW=bMaxX-bMinX||1, bH=bMaxY-bMinY||1;

    const svgW=500, svgH=Math.round(bH/bW*svgW);
    const pad=30;
    const sW=svgW-2*pad, sH=svgH-2*pad;
    const scaleX=sW/bW, scaleY=sH/bH, sc=Math.min(scaleX,scaleY);
    const ox=pad+(sW-bW*sc)/2, oy=pad+(sH-bH*sc)/2;
    const tx=x=>ox+(x-bMinX)*sc, ty=y=>oy+(y-bMinY)*sc;

    const polyPts = boundary.map(p=>tx(p.x)+','+ty(p.y)).join(' ');
    const standMemberIds = new Set(stands.flatMap(s=>s.members));
    const R=12;

    // Build stand numbering
    const sorted=[...stands];
    if(cond) sorted.sort((a,b)=>Math.hypot(a.x-cond.x,a.y-cond.y)-Math.hypot(b.x-cond.x,b.y-cond.y));
    const secCtr={};
    const standNums=new Map();
    sorted.forEach(s=>{
      const m1=DATA.members.find(m=>m.concert_member_id===s.members[0]);
      const sec=m1?m1.section:'?';
      if(!secCtr[sec])secCtr[sec]=0;
      secCtr[sec]++;
      standNums.set(s, {num:secCtr[sec], section:sec});
    });

    let svg = '<svg viewBox="0 0 '+svgW+' '+(svgH+20)+'" xmlns="http://www.w3.org/2000/svg">';
    svg += '<rect width="100%" height="100%" fill="#f8fafc" rx="8"/>';
    // Boundary polygon
    svg += '<polygon points="'+polyPts+'" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/>';
    // Front edge highlight (bottom = audience)
    const botPts=boundary.filter(p=>Math.abs(p.y-bMaxY)<20).sort((a,b)=>a.x-b.x);
    if(botPts.length>=2) svg+='<line x1="'+tx(botPts[0].x)+'" y1="'+ty(botPts[0].y)+'" x2="'+tx(botPts[botPts.length-1].x)+'" y2="'+ty(botPts[botPts.length-1].y)+'" stroke="#2563eb" stroke-width="3"/>';
    // Labels
    const cx=tx((bMinX+bMaxX)/2);
    svg+='<text x="'+cx+'" y="'+(ty(bMinY)-8)+'" text-anchor="middle" fill="#94a3b8" font-size="10" font-weight="600">STAGE</text>';
    svg+='<text x="'+cx+'" y="'+(ty(bMaxY)+14)+'" text-anchor="middle" fill="#2563eb" font-size="10" font-weight="600">AUDIENCE / 觀眾</text>';

    // Stands
    stands.forEach(s=>{
      const sx=tx(s.x), sy=ty(s.y);
      const info=standNums.get(s);
      const m1=DATA.members.find(m=>m.concert_member_id===s.members[0]);
      const m2=s.members[1]?DATA.members.find(m=>m.concert_member_id===s.members[1]):null;
      const isSolo=s.members.length===1;
      const w=56, h=36;
      // Stand rect
      svg+='<rect x="'+(sx-w/2)+'" y="'+(sy-h/2)+'" width="'+w+'" height="'+h+'" rx="6" fill="white" stroke="#cbd5e1" stroke-width="1"/>';
      // Stand number
      if(info) svg+='<text x="'+sx+'" y="'+(sy-h/2-3)+'" text-anchor="middle" fill="#64748b" font-size="8">#'+info.num+'</text>';
      // Member 1
      const m1x=m2?sx-w/4:sx;
      const c1=secColor(m1?m1.section:'');
      svg+='<circle cx="'+m1x+'" cy="'+sy+'" r="'+R+'" fill="'+c1+'"/>';
      svg+='<text x="'+m1x+'" y="'+(sy+4)+'" text-anchor="middle" fill="white" font-size="8" font-weight="600">'+(m1?m1.name:'?').slice(0,2)+'</text>';
      // Member 2 or empty
      if(m2){
        const c2=secColor(m2.section);
        svg+='<circle cx="'+(sx+w/4)+'" cy="'+sy+'" r="'+R+'" fill="'+c2+'"/>';
        svg+='<text x="'+(sx+w/4)+'" y="'+(sy+4)+'" text-anchor="middle" fill="white" font-size="8" font-weight="600">'+m2.name.slice(0,2)+'</text>';
      } else if(isSolo){
        svg+='<circle cx="'+(sx+w/4)+'" cy="'+sy+'" r="'+R+'" fill="none" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3,2"/>';
      }
    });

    // Individual members (not in stands)
    positions.forEach(pos=>{
      if(standMemberIds.has(pos.concert_member_id)) return;
      const px=tx(pos.x), py=ty(pos.y);
      const col=secColor(pos.section);
      svg+='<circle cx="'+px+'" cy="'+py+'" r="'+R+'" fill="'+col+'"/>';
      svg+='<text x="'+px+'" y="'+(py+4)+'" text-anchor="middle" fill="white" font-size="8" font-weight="600">'+(pos.name||'?').slice(0,2)+'</text>';
    });

    // Conductor
    if(cond){
      const ccx=tx(cond.x), ccy=ty(cond.y);
      svg+='<circle cx="'+ccx+'" cy="'+ccy+'" r="15" fill="#d97706" stroke="#b45309" stroke-width="2"/>';
      svg+='<text x="'+ccx+'" y="'+(ccy+5)+'" text-anchor="middle" fill="white" font-size="12">♪</text>';
    }

    svg+='</svg>';

    // Section legend
    const usedSections={};
    positions.forEach(p=>{if(p.section)usedSections[p.section]=secColor(p.section);});
    stands.forEach(s=>s.members.forEach(id=>{
      const m=DATA.members.find(mm=>mm.concert_member_id===id);
      if(m&&m.section)usedSections[m.section]=secColor(m.section);
    }));

    // Stand detail table
    const standsBySection={};
    const secCtr2={};
    sorted.forEach(s=>{
      const m1=DATA.members.find(m=>m.concert_member_id===s.members[0]);
      const sec=m1?m1.section:'?';
      if(!secCtr2[sec])secCtr2[sec]=0;
      secCtr2[sec]++;
      if(!standsBySection[sec])standsBySection[sec]=[];
      const m2=s.members[1]?DATA.members.find(m=>m.concert_member_id===s.members[1]):null;
      standsBySection[sec].push({num:secCtr2[sec],left:m1?m1.name:'?',right:m2?m2.name:(s.members.length===1?'(Solo)':'')});
    });

    let tbl='';
    if(Object.keys(standsBySection).length>0){
      tbl='<table><thead><tr><th>Section</th><th>#</th><th>L</th><th>R</th></tr></thead><tbody>';
      Object.entries(standsBySection).forEach(([sec,sts])=>{
        sts.forEach((s,i)=>{
          tbl+='<tr><td>'+(i===0?'<strong>'+sec+'</strong>':'')+'</td><td>#'+s.num+'</td><td>'+s.left+'</td><td>'+s.right+'</td></tr>';
        });
      });
      tbl+='</tbody></table>';
    }

    html+='<div class="piece-seating"><h3>'+(pi+1)+'. '+piece.title+'</h3>';
    if(piece.composer) html+='<div class="composer">'+piece.composer+'</div>';
    html+='<div class="stage-container"><div class="stage-svg-wrap">'+svg;
    html+='<div class="section-legend">'+Object.entries(usedSections).map(([s,c])=>'<span><span class="dot" style="background:'+c+'"></span>'+s+'</span>').join('')+'</div>';
    html+='</div>';
    if(tbl) html+='<div class="stand-table-wrap">'+tbl+'</div>';
    html+='</div></div>';
  });

  html+='</div>';
  container.innerHTML = html;
}

function doSearch() {
  const q = searchInput.value.trim().toLowerCase();
  const resultsDiv = document.getElementById('results');
  const allDiv = document.getElementById('all-members');

  if (!q) { resultsDiv.innerHTML = ''; allDiv.classList.remove('hidden'); return; }
  allDiv.classList.add('hidden');

  const matches = DATA.members.filter(m =>
    m.name.toLowerCase().includes(q) || (m.nickname||'').toLowerCase().includes(q)
  );

  if (matches.length === 0) {
    resultsDiv.innerHTML = '<div class="card"><p>No results found.</p></div>';
    return;
  }

  resultsDiv.innerHTML = '<div class="result-count">' + matches.length + ' member(s) found</div>' +
    matches.map(m => renderMember(m)).join('');
}

function renderMember(m) {
  let html = '<div class="card"><h3>' + m.name + (m.nickname ? ' (' + m.nickname + ')' : '') + '</h3>';
  html += '<p>' + (m.section||'') + ' | ' + (m.instrument||'') + ' | ' + m.role + '</p>';
  if (m.email) html += '<p>Email: ' + m.email + '</p>';
  if (m.phone) html += '<p>Phone: ' + m.phone + '</p>';

  // Schedule
  html += '<h3 style="margin-top:12px">Schedule</h3>';
  let offset = 0;
  DATA.pieces.forEach((p, i) => {
    const status = matrixMap[m.concert_member_id + '_' + p.concert_piece_id] || 'not_required';
    const cls = statusClass[status] || 'off';
    html += '<div class="timeline-item ' + (status==='not_required'?'off':'') + '">';
    html += '<strong>' + (i+1) + '. ' + p.title + '</strong> - ' + (p.composer||'') + '<br>';
    html += '<span class="badge badge-' + cls + '">' + statusLabels[status] + '</span>';
    const sl = (standLookup[p.concert_piece_id] || {})[m.concert_member_id];
    if (sl) html += ' | <strong>Stand #' + sl.num + (sl.side ? ' ' + sl.side : '') + '</strong>';
    html += ' | +' + offset + ' min | ' + (p.duration_minutes||'?') + ' min';
    html += '</div>';
    offset += (p.duration_minutes || 0);
  });

  // Rehearsals
  if (DATA.rehearsals.length > 0) {
    html += '<h3 style="margin-top:12px">Rehearsals</h3><table><thead><tr><th>Date</th><th>Time</th><th>Type</th><th>Venue</th></tr></thead><tbody>';
    DATA.rehearsals.forEach(r => {
      html += '<tr><td>' + r.date + '</td><td>' + (r.start_time||'') + '-' + (r.end_time||'') + '</td><td>' + r.type + '</td><td>' + (r.venue_name||'') + '</td></tr>';
    });
    html += '</tbody></table>';
  }

  html += '</div>';
  return html;
}

renderSeatingDiagrams();
</script>
</body>
</html>`;
}

module.exports = { generateInteractiveHTML };
