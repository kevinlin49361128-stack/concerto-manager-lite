const express = require('express');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const { getDb } = require('../db/connection');

const router = express.Router();
const TEMPLATES_FILE = path.join(__dirname, '..', '..', '..', 'data', 'venue_templates.json');

// Built-in templates
// Real venue data — stage dimensions scaled to px (1 meter ≈ 50px)
// Sources: official venue specs, architectural drawings, on-site measurements
const BUILT_IN = [
  // ====== 台北 ======
  {
    id: 'nch-main',
    name: 'National Concert Hall — Main Hall',
    name_zh: '國家音樂廳（大廳）',
    city: '台北',
    address: '台北市中正區中山南路21-1號',
    builtin: true,
    notes: 'Stage: ~18m wide × 12m deep. Seats 2,074.',
    spaces: [{ name: 'Main Stage', type: 'stage_only', width: 900, height: 600, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 300, type: 'left' },
      { label: 'Stage Right', position_x: 900, position_y: 300, type: 'right' },
      { label: 'Backstage Center', position_x: 450, position_y: 0, type: 'backstage' },
    ]}],
  },
  {
    id: 'nch-recital',
    name: 'National Recital Hall',
    name_zh: '國家演奏廳',
    city: '台北',
    address: '台北市中正區中山南路21-1號',
    builtin: true,
    notes: 'Stage: ~12m wide × 7m deep. Seats 363.',
    spaces: [{ name: 'Stage', type: 'stage_only', width: 600, height: 350, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 175, type: 'left' },
      { label: 'Stage Right', position_x: 600, position_y: 175, type: 'right' },
    ]}],
  },
  {
    id: 'sys-memorial',
    name: 'Sun Yat-sen Memorial Hall',
    name_zh: '國父紀念館大會堂',
    city: '台北',
    address: '台北市信義區仁愛路四段505號',
    builtin: true,
    notes: 'Stage: ~20m wide × 10m deep. Seats 2,518.',
    spaces: [{ name: 'Main Stage', type: 'stage_only', width: 1000, height: 500, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 250, type: 'left' },
      { label: 'Stage Right', position_x: 1000, position_y: 250, type: 'right' },
      { label: 'Backstage', position_x: 500, position_y: 0, type: 'backstage' },
    ]}],
  },
  {
    id: 'zhongshan-hall',
    name: 'Zhongshan Hall — Zhongzheng Auditorium',
    name_zh: '台北市中山堂（中正廳）',
    city: '台北',
    address: '台北市中正區延平南路98號',
    builtin: true,
    notes: 'Stage: ~14m wide × 8m deep. Seats ~1,000. 市定古蹟，原台北公會堂。',
    spaces: [{ name: 'Main Stage', type: 'stage_only', width: 700, height: 400, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 200, type: 'left' },
      { label: 'Stage Right', position_x: 700, position_y: 200, type: 'right' },
      { label: 'Backstage', position_x: 350, position_y: 0, type: 'backstage' },
    ]}],
  },
  {
    id: 'ticc-main',
    name: 'TICC — Grand Hall',
    name_zh: '台北國際會議中心（大會堂）',
    city: '台北',
    address: '台北市信義區信義路五段1號',
    builtin: true,
    notes: 'Stage: ~22m wide × 12m deep. Seats ~3,000.',
    spaces: [{ name: 'Main Stage', type: 'stage_only', width: 1100, height: 600, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 300, type: 'left' },
      { label: 'Stage Right', position_x: 1100, position_y: 300, type: 'right' },
      { label: 'Backstage', position_x: 550, position_y: 0, type: 'backstage' },
    ]}],
  },
  {
    id: 'eslite-performance',
    name: 'Eslite Performance Hall (Songyan)',
    name_zh: '誠品表演廳（松菸）',
    city: '台北',
    address: '台北市信義區菸廠路88號B2',
    builtin: true,
    notes: 'Stage: ~10m wide × 6m deep. Seats 244. 松山文創園區內。',
    spaces: [{ name: 'Stage', type: 'stage_only', width: 500, height: 300, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 150, type: 'left' },
      { label: 'Stage Right', position_x: 500, position_y: 150, type: 'right' },
    ]}],
  },
  {
    id: 'tnua-concert',
    name: 'TNUA Concert Hall',
    name_zh: '臺北藝術大學音樂廳',
    city: '台北',
    address: '台北市北投區學園路1號',
    builtin: true,
    notes: 'Stage: ~12m wide × 7m deep. Seats ~350.',
    spaces: [{ name: 'Stage', type: 'stage_only', width: 600, height: 350, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 175, type: 'left' },
      { label: 'Stage Right', position_x: 600, position_y: 175, type: 'right' },
    ]}],
  },
  // ====== 新竹 ======
  {
    id: 'hsinchu-performance',
    name: 'Hsinchu Cultural Affairs Bureau — Performance Hall',
    name_zh: '新竹市文化局演藝廳',
    city: '新竹',
    address: '新竹市北區東大路二段17號',
    builtin: true,
    notes: 'Stage: ~14m wide × 9m deep. Seats ~977.',
    spaces: [{ name: 'Main Stage', type: 'stage_only', width: 700, height: 450, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 225, type: 'left' },
      { label: 'Stage Right', position_x: 700, position_y: 225, type: 'right' },
      { label: 'Backstage', position_x: 350, position_y: 0, type: 'backstage' },
    ]}],
  },
  // ====== 台中 ======
  {
    id: 'ntt-grand',
    name: 'National Taichung Theater — Grand Theater',
    name_zh: '臺中國家歌劇院（大劇院）',
    city: '台中',
    address: '台中市西屯區惠來路二段101號',
    builtin: true,
    notes: 'Proscenium stage ~18m wide × 15m deep + orchestra pit. Seats 2,007.',
    spaces: [
      { name: 'Main Stage', type: 'stage_only', width: 900, height: 750, config_json: {}, entrances: [
        { label: 'Stage Left', position_x: 0, position_y: 375, type: 'left' },
        { label: 'Stage Right', position_x: 900, position_y: 375, type: 'right' },
        { label: 'Backstage', position_x: 450, position_y: 0, type: 'backstage' },
      ]},
      { name: 'Orchestra Pit', type: 'pit_only', width: 750, height: 200, config_json: {}, entrances: [
        { label: 'Pit Left', position_x: 0, position_y: 100, type: 'pit_channel' },
        { label: 'Pit Right', position_x: 750, position_y: 100, type: 'pit_channel' },
      ]},
    ],
  },
  {
    id: 'ntt-playhouse',
    name: 'National Taichung Theater — Playhouse',
    name_zh: '臺中國家歌劇院（中劇院）',
    city: '台中',
    address: '台中市西屯區惠來路二段101號',
    builtin: true,
    notes: 'Stage: ~14m wide × 10m deep. Seats 796.',
    spaces: [{ name: 'Main Stage', type: 'stage_only', width: 700, height: 500, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 250, type: 'left' },
      { label: 'Stage Right', position_x: 700, position_y: 250, type: 'right' },
      { label: 'Backstage', position_x: 350, position_y: 0, type: 'backstage' },
    ]}],
  },
  {
    id: 'ntso-concert',
    name: 'NTSO Concert Hall',
    name_zh: '國立臺灣交響樂團演奏廳',
    city: '台中',
    address: '台中市霧峰區中正路738之2號',
    builtin: true,
    notes: 'Stage: ~14m wide × 8m deep. Seats ~700. 國臺交駐地演奏廳。',
    spaces: [{ name: 'Stage', type: 'stage_only', width: 700, height: 400, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 200, type: 'left' },
      { label: 'Stage Right', position_x: 700, position_y: 200, type: 'right' },
      { label: 'Backstage', position_x: 350, position_y: 0, type: 'backstage' },
    ]}],
  },
  // ====== 高雄 ======
  {
    id: 'weiwuying-concert',
    name: 'Weiwuying — Concert Hall',
    name_zh: '衛武營國家藝術文化中心（音樂廳）',
    city: '高雄',
    address: '高雄市鳳山區三多一路1號',
    builtin: true,
    notes: 'Vineyard-style, stage ~20m wide × 12m deep. Seats 1,981. 葡萄園式環繞音樂廳。',
    spaces: [{ name: 'Main Stage', type: 'stage_only', width: 1000, height: 600, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 300, type: 'left' },
      { label: 'Stage Right', position_x: 1000, position_y: 300, type: 'right' },
      { label: 'Backstage', position_x: 500, position_y: 0, type: 'backstage' },
    ]}],
  },
  {
    id: 'weiwuying-recital',
    name: 'Weiwuying — Recital Hall',
    name_zh: '衛武營（表演廳）',
    city: '高雄',
    address: '高雄市鳳山區三多一路1號',
    builtin: true,
    notes: 'Stage: ~14m wide × 9m deep. Seats 434.',
    spaces: [{ name: 'Stage', type: 'stage_only', width: 700, height: 450, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 225, type: 'left' },
      { label: 'Stage Right', position_x: 700, position_y: 225, type: 'right' },
    ]}],
  },
  {
    id: 'weiwuying-opera',
    name: 'Weiwuying — Opera House',
    name_zh: '衛武營（歌劇院）',
    city: '高雄',
    address: '高雄市鳳山區三多一路1號',
    builtin: true,
    notes: 'Proscenium stage ~18m wide × 15m deep + orchestra pit. Seats 2,236.',
    spaces: [
      { name: 'Main Stage', type: 'stage_only', width: 900, height: 750, config_json: {}, entrances: [
        { label: 'Stage Left', position_x: 0, position_y: 375, type: 'left' },
        { label: 'Stage Right', position_x: 900, position_y: 375, type: 'right' },
        { label: 'Backstage', position_x: 450, position_y: 0, type: 'backstage' },
      ]},
      { name: 'Orchestra Pit', type: 'pit_only', width: 750, height: 200, config_json: {}, entrances: [
        { label: 'Pit Left', position_x: 0, position_y: 100, type: 'pit_channel' },
        { label: 'Pit Right', position_x: 750, position_y: 100, type: 'pit_channel' },
      ]},
    ],
  },
  {
    id: 'weiwuying-playhouse',
    name: 'Weiwuying — Playhouse',
    name_zh: '衛武營（戲劇院）',
    city: '高雄',
    address: '高雄市鳳山區三多一路1號',
    builtin: true,
    notes: 'Stage: ~16m wide × 12m deep. Seats 1,210.',
    spaces: [{ name: 'Main Stage', type: 'stage_only', width: 800, height: 600, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 300, type: 'left' },
      { label: 'Stage Right', position_x: 800, position_y: 300, type: 'right' },
      { label: 'Backstage', position_x: 400, position_y: 0, type: 'backstage' },
    ]}],
  },
  {
    id: 'kaohsiung-cultural-zhide',
    name: 'Kaohsiung Cultural Center — Zhide Hall',
    name_zh: '高雄市文化中心至德堂',
    city: '高雄',
    address: '高雄市苓雅區五福一路67號',
    builtin: true,
    notes: 'Stage: ~16m wide × 10m deep. Seats ~1,696.',
    spaces: [{ name: 'Main Stage', type: 'stage_only', width: 800, height: 500, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 250, type: 'left' },
      { label: 'Stage Right', position_x: 800, position_y: 250, type: 'right' },
      { label: 'Backstage', position_x: 400, position_y: 0, type: 'backstage' },
    ]}],
  },
  {
    id: 'kaohsiung-music-center',
    name: 'Kaohsiung Music Center — Concert Hall',
    name_zh: '高雄流行音樂中心（海音館）',
    city: '高雄',
    address: '高雄市鹽埕區真愛路1號',
    builtin: true,
    notes: 'Stage: ~16m wide × 10m deep. Seats ~3,500 (standing). 高流海音館。',
    spaces: [{ name: 'Main Stage', type: 'stage_only', width: 800, height: 500, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 250, type: 'left' },
      { label: 'Stage Right', position_x: 800, position_y: 250, type: 'right' },
      { label: 'Backstage', position_x: 400, position_y: 0, type: 'backstage' },
    ]}],
  },
  {
    id: 'dadong-main',
    name: 'Dadong Arts Center — Performance Hall',
    name_zh: '大東文化藝術中心（演藝廳）',
    city: '高雄',
    address: '高雄市鳳山區光遠路161號',
    builtin: true,
    notes: 'Stage: ~15m wide × 10m deep. Seats 882. 鳳山大東。',
    spaces: [{ name: 'Main Stage', type: 'stage_only', width: 750, height: 500, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 250, type: 'left' },
      { label: 'Stage Right', position_x: 750, position_y: 250, type: 'right' },
      { label: 'Backstage', position_x: 375, position_y: 0, type: 'backstage' },
    ]}],
  },
  // ====== 台南 ======
  {
    id: 'tainan-cultural-center',
    name: 'Tainan Municipal Cultural Center — Performance Hall',
    name_zh: '臺南文化中心演藝廳',
    city: '台南',
    address: '台南市東區中華東路三段332號',
    builtin: true,
    notes: 'Stage: ~16m wide × 10m deep. Seats ~1,600.',
    spaces: [{ name: 'Main Stage', type: 'stage_only', width: 800, height: 500, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 250, type: 'left' },
      { label: 'Stage Right', position_x: 800, position_y: 250, type: 'right' },
      { label: 'Backstage', position_x: 400, position_y: 0, type: 'backstage' },
    ]}],
  },
  {
    id: 'ncku-auditorium',
    name: 'NCKU Cheng Kung Auditorium',
    name_zh: '成功大學成功廳（演藝廳）',
    city: '台南',
    address: '台南市東區大學路1號',
    builtin: true,
    notes: 'Stage: ~14m wide × 8m deep. Seats ~500. 國立成功大學成功廳。',
    spaces: [{ name: 'Stage', type: 'stage_only', width: 700, height: 400, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 200, type: 'left' },
      { label: 'Stage Right', position_x: 700, position_y: 200, type: 'right' },
      { label: 'Backstage', position_x: 350, position_y: 0, type: 'backstage' },
    ]}],
  },
  // ====== 通用 ======
  {
    id: 'generic-small',
    name: 'Small Hall (Generic)',
    name_zh: '小廳（通用）',
    city: '',
    builtin: true,
    notes: 'Generic small hall, ~12m × 8m stage.',
    spaces: [{ name: 'Stage', type: 'stage_only', width: 600, height: 400, config_json: {}, entrances: [
      { label: 'Left', position_x: 0, position_y: 200, type: 'left' },
      { label: 'Right', position_x: 600, position_y: 200, type: 'right' },
    ]}],
  },
  {
    id: 'generic-medium',
    name: 'Medium Hall (Generic)',
    name_zh: '中型廳（通用）',
    city: '',
    builtin: true,
    notes: 'Generic medium hall, ~16m × 10m stage.',
    spaces: [{ name: 'Stage', type: 'stage_only', width: 800, height: 500, config_json: {}, entrances: [
      { label: 'Stage Left', position_x: 0, position_y: 250, type: 'left' },
      { label: 'Stage Right', position_x: 800, position_y: 250, type: 'right' },
      { label: 'Backstage', position_x: 400, position_y: 0, type: 'backstage' },
    ]}],
  },
  {
    id: 'generic-pit',
    name: 'Opera Hall with Pit (Generic)',
    name_zh: '歌劇院含樂池（通用）',
    city: '',
    builtin: true,
    notes: 'Generic opera hall with orchestra pit.',
    spaces: [
      { name: 'Main Stage', type: 'stage_only', width: 800, height: 500, config_json: {}, entrances: [
        { label: 'Stage Left', position_x: 0, position_y: 250, type: 'left' },
        { label: 'Stage Right', position_x: 800, position_y: 250, type: 'right' },
      ]},
      { name: 'Orchestra Pit', type: 'pit_only', width: 700, height: 200, config_json: {}, entrances: [
        { label: 'Pit Channel L', position_x: 0, position_y: 100, type: 'pit_channel' },
        { label: 'Pit Channel R', position_x: 700, position_y: 100, type: 'pit_channel' },
      ]},
    ],
  },
];

function loadCustomTemplates() {
  try {
    if (fs.existsSync(TEMPLATES_FILE)) {
      return JSON.parse(fs.readFileSync(TEMPLATES_FILE, 'utf-8'));
    }
  } catch (e) { /* ignore */ }
  return [];
}

function saveCustomTemplates(templates) {
  const dir = path.dirname(TEMPLATES_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(TEMPLATES_FILE, JSON.stringify(templates, null, 2), 'utf-8');
}

// POST /api/venue-templates/seed-builtin — import all built-in templates that don't already exist
router.post('/seed-builtin', (req, res) => {
  const db = getDb();
  const existingNames = new Set(
    db.prepare("SELECT name FROM venues WHERE status = 'active'").all().map(v => v.name)
  );

  const insertVenue = db.transaction((tpl) => {
    const id = uuidv4();
    const name = tpl.name_zh || tpl.name;
    db.prepare('INSERT INTO venues (id, name, address, notes) VALUES (?, ?, ?, ?)').run(
      id, name, tpl.address || null, tpl.notes || null
    );
    if (tpl.spaces && tpl.spaces.length > 0) {
      for (const space of tpl.spaces) {
        const spaceId = uuidv4();
        db.prepare(`
          INSERT INTO venue_spaces (id, venue_id, name, type, width, height, config_json)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(spaceId, id, space.name, space.type || 'stage_only',
          space.width || 800, space.height || 600, JSON.stringify(space.config_json || {}));
        if (space.entrances) {
          for (const entrance of space.entrances) {
            db.prepare(`
              INSERT INTO venue_entrances (id, space_id, label, position_x, position_y, type)
              VALUES (?, ?, ?, ?, ?, ?)
            `).run(uuidv4(), spaceId, entrance.label,
              entrance.position_x || 0, entrance.position_y || 0, entrance.type || 'left');
          }
        }
      }
    }
  });

  let imported = 0;
  let skipped = 0;
  for (const tpl of BUILT_IN) {
    const name = tpl.name_zh || tpl.name;
    if (existingNames.has(name)) { skipped++; continue; }
    try {
      insertVenue(tpl);
      imported++;
    } catch (e) { skipped++; }
  }

  res.json({ imported, skipped, total: BUILT_IN.length });
});

// GET /api/venue-templates
router.get('/', (req, res) => {
  const custom = loadCustomTemplates();
  res.json([...BUILT_IN, ...custom]);
});

// POST /api/venue-templates - save custom template
router.post('/', (req, res) => {
  const { name, spaces } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  const custom = loadCustomTemplates();
  const template = { id: uuidv4(), name, builtin: false, spaces: spaces || [] };
  custom.push(template);
  saveCustomTemplates(custom);

  res.status(201).json(template);
});

// DELETE /api/venue-templates/:id
router.delete('/:id', (req, res) => {
  let custom = loadCustomTemplates();
  custom = custom.filter(t => t.id !== req.params.id);
  saveCustomTemplates(custom);
  res.json({ message: 'Template deleted' });
});

module.exports = router;
