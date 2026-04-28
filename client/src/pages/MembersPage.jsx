import React, { useState, useEffect } from 'react';
import { useI18n } from '../i18n';
import { members } from '../services/api';
import Modal from '../components/Modal';
import MemberImportModal from '../features/MemberImportModal';

const SECTION_KEYS = [
  'section_violin1', 'section_violin2', 'section_viola', 'section_cello', 'section_bass',
  'section_flute', 'section_oboe', 'section_clarinet', 'section_bassoon',
  'section_horn', 'section_trumpet', 'section_trombone', 'section_tuba',
  'section_timpani', 'section_percussion', 'section_harp', 'section_piano', 'section_organ',
  'section_voice', 'section_other',
];

const TEST_TAG = '[TEST]';

// Helper: generate N members for a section
function gen(sectionKey, instrument, names) {
  return names.map(name => ({ name, nickname: TEST_TAG, section: sectionKey, instrument }));
}

const TEST_PRESETS = (t) => [
  {
    id: 'piano_quintet',
    label: t('test_preset_piano_quintet'),
    members: [
      { name: 'Elena Petrova', nickname: TEST_TAG, section: t('section_piano'), instrument: 'Piano' },
      { name: '林韻弦', nickname: TEST_TAG, section: t('section_violin1'), instrument: 'Violin' },
      { name: 'Sophie Müller', nickname: TEST_TAG, section: t('section_violin2'), instrument: 'Violin' },
      { name: '田中翔太', nickname: TEST_TAG, section: t('section_viola'), instrument: 'Viola' },
      { name: 'Marco Rossi', nickname: TEST_TAG, section: t('section_cello'), instrument: 'Cello' },
    ],
  },
  {
    id: 'symphony',
    label: t('test_preset_symphony'),
    members: [
      // Violin I (8)
      ...gen(t('section_violin1'), 'Violin', ['趙明輝','Anna Schmidt','孫雅惠','김민지','周慧琳','Isabelle Dupont','吳建宏','Yuki Sato']),
      // Violin II (6)
      ...gen(t('section_violin2'), 'Violin', ['許淑芬','James Wilson','蕭瑞恩','María García','呂俊傑','박서연']),
      // Viola (5)
      ...gen(t('section_viola'), 'Viola', ['林佳蓉','Oliver Brown','曾雅婷','Luca Bianchi','洪美華']),
      // Cello (4)
      ...gen(t('section_cello'), 'Cello', ['張哲瑋','Emily Clarke','潘奕帆','佐藤美咲']),
      // Double Bass (3)
      ...gen(t('section_bass'), 'Double Bass', ['謝宗霖','Hans Weber','鍾大為']),
      // Flute (2)
      ...gen(t('section_flute'), 'Flute', ['江曉雯','Claire Martin']),
      // Oboe (2)
      ...gen(t('section_oboe'), 'Oboe', ['賴品妤','Thomas Berg']),
      // Clarinet (2)
      ...gen(t('section_clarinet'), 'Clarinet', ['郭子彥','Sarah Johnson']),
      // Bassoon (2)
      ...gen(t('section_bassoon'), 'Bassoon', ['邱柏翰','Pierre Lefèvre']),
      // Horn (4)
      ...gen(t('section_horn'), 'Horn', ['石恩典','Natalia Ivanova','彭俊凱','田惠珍']),
      // Trumpet (3)
      ...gen(t('section_trumpet'), 'Trumpet', ['姚承翰','David Miller','湯志明']),
      // Trombone (2)
      ...gen(t('section_trombone'), 'Trombone', ['萬俊宇','Katarina Novak']),
      // Tuba (1)
      ...gen(t('section_tuba'), 'Tuba', ['Stefan Braun']),
      // Timpani (1)
      ...gen(t('section_timpani'), 'Timpani', ['柯振邦']),
      // Percussion (2)
      ...gen(t('section_percussion'), 'Percussion', ['康文哲','André Santos']),
      // Harp (1)
      ...gen(t('section_harp'), 'Harp', ['Camille Moreau']),
    ],
  },
  {
    id: 'string_orchestra',
    label: t('test_preset_strings'),
    members: [
      ...gen(t('section_violin1'), 'Violin', ['白曉燕','Michael Chen','Émilie Laurent','顏宏智','伍雅涵','이수진']),
      ...gen(t('section_violin2'), 'Violin', ['程品辰','Rachel Adams','季子恆','Giulia Ferri','金惟中']),
      ...gen(t('section_viola'), 'Viola', ['左慧敏','Friedrich Keller','余芷晴','渡辺健太']),
      ...gen(t('section_cello'), 'Cello', ['連思涵','Robert Taylor','包怡珊']),
      ...gen(t('section_bass'), 'Double Bass', ['Daniel Kim','常雅筑']),
    ],
  },
  {
    id: 'wind_ensemble',
    label: t('test_preset_winds'),
    members: [
      ...gen(t('section_flute'), 'Flute', ['苗靜儀','Alexandra Popov','祝曉婷']),
      ...gen(t('section_oboe'), 'Oboe', ['藍瑞恩','Hana Yoshida']),
      ...gen(t('section_clarinet'), 'Clarinet', ['辛怡萍','William Park','雷宛如','馮子軒']),
      ...gen(t('section_bassoon'), 'Bassoon', ['童建志','Eva Lindström']),
      ...gen(t('section_horn'), 'Horn', ['凌偉傑','紀佩琳','Jorge Hernández']),
      ...gen(t('section_trumpet'), 'Trumpet', ['項子恩','仇文琪','Patrick O\'Brien']),
      ...gen(t('section_trombone'), 'Trombone', ['阮柏宇','Ingrid Haugen']),
      ...gen(t('section_tuba'), 'Tuba', ['屈大壯']),
    ],
  },
];

const emptyForm = { name: '', nickname: '', email: '', phone: '', section: '', instrument: '', seat_preference: '' };

export default function MembersPage() {
  const { t } = useI18n();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [generating, setGenerating] = useState(null); // preset id being generated
  const [presetError, setPresetError] = useState(null);

  const load = () => {
    const params = {};
    if (search) params.search = search;
    if (sectionFilter) params.section = sectionFilter;
    members.list(params).then(setList).catch(console.error);
  };

  useEffect(() => { load(); }, [search, sectionFilter]);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (member) => {
    setEditing(member);
    setForm({
      name: member.name || '', nickname: member.nickname || '', email: member.email || '',
      phone: member.phone || '', section: member.section || '', instrument: member.instrument || '',
      seat_preference: member.seat_preference || '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return alert(t('members_name_required'));
    try {
      if (editing) { await members.update(editing.id, form); }
      else { await members.create(form); }
      setModalOpen(false); load();
    } catch (e) {
      alert('Error: ' + e.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm(t('members_confirm_delete'))) return;
    await members.delete(id); load();
  };

  const handleGeneratePreset = async (preset) => {
    setGenerating(preset.id);
    setPresetError(null);
    try {
      for (const m of preset.members) {
        await members.create(m);
      }
      load();
    } catch (e) {
      console.error(e);
      setPresetError(e.message || 'Failed to add test members');
    }
    setGenerating(null);
  };

  const testMembers = list.filter(m => m.nickname === TEST_TAG);
  const handleDeleteAllTest = async () => {
    if (!confirm(t('test_preset_confirm_delete', { n: testMembers.length }))) return;
    for (const m of testMembers) {
      await members.delete(m.id);
    }
    load();
  };

  const setField = (key, value) => setForm(f => ({ ...f, [key]: value }));
  const uniqueSections = [...new Set(list.map(m => m.section).filter(Boolean))].sort();
  const presets = TEST_PRESETS(t);

  return (
    <div>
      <div className="page-header">
        <h2>{t('members_title')}</h2>
        <div className="flex gap-2">
          <button className="btn btn-secondary" onClick={() => setImportOpen(true)}>{t('members_import')}</button>
          <button className="btn btn-primary" onClick={openCreate}>{t('members_add')}</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="flex gap-2">
          <input
            placeholder={t('members_search')}
            value={search} onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6 }}
          />
          <select
            value={sectionFilter} onChange={e => setSectionFilter(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6 }}
          >
            <option value="">{t('members_all_sections')}</option>
            {uniqueSections.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Test member presets */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>{t('test_preset_title')}:</span>
          {presets.map(p => (
            <button key={p.id} className="btn btn-sm btn-secondary" disabled={!!generating}
              onClick={() => handleGeneratePreset(p)}>
              {generating === p.id ? '...' : `+ ${p.label} (${p.members.length})`}
            </button>
          ))}
          {testMembers.length > 0 && (
            <>
              <span style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 4px' }} />
              <button className="btn btn-sm btn-danger" onClick={handleDeleteAllTest}>
                {t('test_preset_delete_all', { n: testMembers.length })}
              </button>
            </>
          )}
        </div>
        {presetError && (
          <div style={{ marginTop: 8, color: 'var(--danger)', fontSize: 13 }}>
            ⚠ {presetError}
          </div>
        )}
      </div>

      <div className="card">
        {list.length === 0 ? (
          <div className="empty-state"><p>{t('members_empty')}</p></div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>{t('th_name')}</th><th>{t('th_nickname')}</th><th>{t('th_section')}</th>
                  <th>{t('th_instrument')}</th><th>{t('th_email')}</th><th>{t('th_phone')}</th><th></th>
                </tr>
              </thead>
              <tbody>
                {list.map(m => (
                  <tr key={m.id}>
                    <td>
                      <strong>{m.name}</strong>
                      {m.nickname === TEST_TAG && <span style={{ marginLeft: 6, fontSize: 10, padding: '1px 5px', borderRadius: 4, background: 'var(--warning)', color: '#fff', fontWeight: 600 }}>TEST</span>}
                    </td>
                    <td>{(!m.nickname || m.nickname === TEST_TAG) ? t('no_data') : m.nickname}</td>
                    <td>{m.section || t('no_data')}</td>
                    <td>{m.instrument || t('no_data')}</td>
                    <td>{m.email || t('no_data')}</td>
                    <td>{m.phone || t('no_data')}</td>
                    <td className="text-right">
                      <button className="btn btn-sm btn-secondary" onClick={() => openEdit(m)}>{t('btn_edit')}</button>{' '}
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(m.id)}>{t('btn_delete')}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen} onClose={() => setModalOpen(false)}
        title={editing ? t('members_edit') : t('members_add').replace('+ ', '')}
        footer={<>
          <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>{t('btn_cancel')}</button>
          <button className="btn btn-primary" onClick={handleSave}>{t('btn_save')}</button>
        </>}
      >
        <div className="form-row">
          <div className="form-group">
            <label>{t('th_name')} *</label>
            <input value={form.name} onChange={e => setField('name', e.target.value)} />
          </div>
          <div className="form-group">
            <label>{t('th_nickname')}</label>
            <input value={form.nickname} onChange={e => setField('nickname', e.target.value)} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>{t('th_section')}</label>
            <select value={form.section} onChange={e => setField('section', e.target.value)}>
              <option value="">{t('select')}</option>
              {SECTION_KEYS.map(k => <option key={k} value={t(k)}>{t(k)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>{t('th_instrument')}</label>
            <input value={form.instrument} onChange={e => setField('instrument', e.target.value)} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>{t('th_email')}</label>
            <input type="email" value={form.email} onChange={e => setField('email', e.target.value)} />
          </div>
          <div className="form-group">
            <label>{t('th_phone')}</label>
            <input value={form.phone} onChange={e => setField('phone', e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label>{t('members_seat_pref')}</label>
          <input value={form.seat_preference} onChange={e => setField('seat_preference', e.target.value)} placeholder={t('members_seat_pref_hint')} />
        </div>
      </Modal>

      <MemberImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onDone={load}
      />
    </div>
  );
}
