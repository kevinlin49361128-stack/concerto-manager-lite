import React, { useState, useRef } from 'react';
import Papa from 'papaparse';
import { useI18n } from '../i18n';
import { members as membersApi } from '../services/api';
import Modal from '../components/Modal';

// Auto-detect column mapping
const FIELD_ALIASES = {
  name:       ['name', '姓名', '名字', '名稱', 'full name', 'fullname'],
  nickname:   ['nickname', '暱稱', '綽號', 'nick'],
  section:    ['section', '聲部', '分部', 'part', 'group'],
  instrument: ['instrument', '樂器', 'instr'],
  email:      ['email', 'e-mail', '電子郵件', '信箱', 'mail'],
  phone:      ['phone', '電話', '手機', 'tel', 'mobile', 'cell'],
  seat_preference: ['seat_preference', '座位偏好', 'seat', 'preference', '席位'],
};

function autoMapColumns(headers) {
  const mapping = {};
  for (const header of headers) {
    const lower = header.toLowerCase().trim();
    for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
      if (aliases.some(a => lower === a || lower.includes(a))) {
        mapping[header] = field;
        break;
      }
    }
  }
  return mapping;
}

function parseTextInput(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  return lines.map(line => {
    // Try tab-separated first, then comma
    const parts = line.includes('\t') ? line.split('\t') : line.split(',');
    const trimmed = parts.map(p => p.trim());
    // Heuristic: first col = name, then section, instrument, email, phone
    return {
      name: trimmed[0] || '',
      section: trimmed[1] || '',
      instrument: trimmed[2] || '',
      email: trimmed[3] || '',
      phone: trimmed[4] || '',
    };
  });
}

const FIELDS = ['name', 'nickname', 'section', 'instrument', 'email', 'phone', 'seat_preference'];
const FIELD_LABELS = {
  name: 'th_name', nickname: 'th_nickname', section: 'th_section',
  instrument: 'th_instrument', email: 'th_email', phone: 'th_phone',
  seat_preference: 'members_seat_pref',
};

export default function MemberImportModal({ open, onClose, onDone }) {
  const { t } = useI18n();
  const fileRef = useRef();
  const [step, setStep] = useState(1); // 1=source, 2=preview, 3=done
  const [sourceTab, setSourceTab] = useState('csv'); // csv | paste
  const [pasteText, setPasteText] = useState('');

  // Parsed data
  const [rawHeaders, setRawHeaders] = useState([]);
  const [rawRows, setRawRows] = useState([]);
  const [colMapping, setColMapping] = useState({});
  const [parsedMembers, setParsedMembers] = useState([]);

  // Duplicate checking
  const [duplicates, setDuplicates] = useState({}); // { name: existingMemberObj }
  const [decisions, setDecisions] = useState({}); // { name: 'skip' | 'update' }

  // Result
  const [result, setResult] = useState(null);
  const [importing, setImporting] = useState(false);

  const reset = () => {
    setStep(1); setSourceTab('csv'); setPasteText('');
    setRawHeaders([]); setRawRows([]); setColMapping({});
    setParsedMembers([]); setDuplicates({}); setDecisions({});
    setResult(null); setImporting(false);
  };

  // ---- Step 1: Parse source ----
  const handleCSVFile = (file) => {
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data.length === 0) return;
        const headers = results.meta.fields || [];
        setRawHeaders(headers);
        setRawRows(results.data);
        const mapping = autoMapColumns(headers);
        setColMapping(mapping);
        applyMapping(results.data, mapping);
      },
    });
  };

  const handlePaste = () => {
    const members = parseTextInput(pasteText);
    if (members.length === 0) return;
    setParsedMembers(members);
    setRawHeaders([]);
    setRawRows([]);
    checkDuplicates(members);
  };

  const applyMapping = (rows, mapping) => {
    const members = rows.map(row => {
      const m = {};
      for (const [csvCol, field] of Object.entries(mapping)) {
        if (field && row[csvCol] !== undefined) {
          m[field] = row[csvCol]?.trim() || '';
        }
      }
      return m;
    }).filter(m => m.name);
    setParsedMembers(members);
    checkDuplicates(members);
  };

  const checkDuplicates = async (members) => {
    const names = members.map(m => m.name).filter(Boolean);
    try {
      const dupes = await membersApi.checkDuplicates(names);
      setDuplicates(dupes);
      // Default all duplicates to 'skip'
      const decs = {};
      for (const name of Object.keys(dupes)) decs[name] = 'skip';
      setDecisions(decs);
    } catch (e) {
      console.error(e);
    }
    setStep(2);
  };

  const handleMappingChange = (csvCol, field) => {
    const next = { ...colMapping, [csvCol]: field };
    setColMapping(next);
    applyMapping(rawRows, next);
  };

  // ---- Step 2: Submit ----
  const handleImport = async () => {
    setImporting(true);
    try {
      const res = await membersApi.import({ members: parsedMembers, decisions });
      setResult(res);
      setStep(3);
      if (onDone) onDone();
    } catch (e) {
      console.error(e);
      setResult({ error: e.message });
    }
    setImporting(false);
  };

  const newCount = parsedMembers.filter(m => m.name && !duplicates[m.name]).length;
  const dupeCount = parsedMembers.filter(m => m.name && duplicates[m.name]).length;
  const errorCount = parsedMembers.filter(m => !m.name).length;

  const handleClose = () => { reset(); onClose(); };

  return (
    <Modal open={open} onClose={handleClose} title={t('import_members_title')}>
      {/* Step indicator */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 20 }}>
        {[
          { n: 1, label: t('import_members_step_source') },
          { n: 2, label: t('import_members_step_preview') },
          { n: 3, label: t('import_members_step_done') },
        ].map(s => (
          <div key={s.n} style={{
            flex: 1, textAlign: 'center', padding: '8px 4px', fontSize: 13, fontWeight: step === s.n ? 700 : 400,
            color: step >= s.n ? 'var(--primary)' : 'var(--text-secondary)',
            borderBottom: step === s.n ? '3px solid var(--primary)' : '1px solid var(--border)',
          }}>
            {s.n}. {s.label}
          </div>
        ))}
      </div>

      {/* ---- Step 1: Source ---- */}
      {step === 1 && (
        <div>
          <div className="tabs" style={{ marginBottom: 16 }}>
            <button className={`tab ${sourceTab === 'csv' ? 'active' : ''}`} onClick={() => setSourceTab('csv')}>{t('import_members_upload')}</button>
            <button className={`tab ${sourceTab === 'paste' ? 'active' : ''}`} onClick={() => setSourceTab('paste')}>{t('import_members_paste')}</button>
          </div>

          {sourceTab === 'csv' && (
            <div>
              <div
                onClick={() => fileRef.current?.click()}
                onDrop={e => { e.preventDefault(); handleCSVFile(e.dataTransfer.files[0]); }}
                onDragOver={e => e.preventDefault()}
                style={{
                  border: '2px dashed var(--border)', borderRadius: 12, padding: 40,
                  textAlign: 'center', cursor: 'pointer', background: 'var(--bg)',
                }}
              >
                <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>{t('import_members_drop_csv')}</p>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{t('import_members_excel_hint')}</p>
              </div>
              <input ref={fileRef} type="file" accept=".csv,.tsv,.txt" hidden
                onChange={e => handleCSVFile(e.target.files[0])} />
            </div>
          )}

          {sourceTab === 'paste' && (
            <div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>{t('import_members_paste_hint')}</p>
              <textarea
                rows={10}
                value={pasteText}
                onChange={e => setPasteText(e.target.value)}
                placeholder="Kevin Lin, Violin I, Violin\nJane, Cello, Cello\n..."
                style={{ width: '100%', padding: 12, border: '1px solid var(--border)', borderRadius: 8, fontFamily: 'monospace', fontSize: 13, background: 'var(--input-bg)', color: 'var(--text)' }}
              />
              <div style={{ marginTop: 8, textAlign: 'right' }}>
                <button className="btn btn-primary" onClick={handlePaste} disabled={!pasteText.trim()}>
                  {t('import_members_parse')} →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---- Step 2: Preview & Resolve ---- */}
      {step === 2 && (
        <div>
          {/* Column mapping (only for CSV) */}
          {rawHeaders.length > 0 && (
            <div style={{ marginBottom: 16, padding: 12, background: 'var(--bg)', borderRadius: 8, fontSize: 13 }}>
              <strong>{t('import_members_mapping')}</strong>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
                {rawHeaders.map(h => (
                  <div key={h} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ minWidth: 80, color: 'var(--text-secondary)' }}>{h}:</span>
                    <select value={colMapping[h] || ''} onChange={e => handleMappingChange(h, e.target.value)}
                      style={{ flex: 1, padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 4, fontSize: 12, background: 'var(--input-bg)', color: 'var(--text)' }}>
                      <option value="">— {t('import_members_skip')} —</option>
                      {FIELDS.map(f => <option key={f} value={f}>{t(FIELD_LABELS[f])}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stats */}
          <div style={{ display: 'flex', gap: 16, marginBottom: 12, fontSize: 13 }}>
            <span style={{ color: 'var(--success)', fontWeight: 600 }}>{t('import_members_new')}: {newCount}</span>
            <span style={{ color: 'var(--warning)', fontWeight: 600 }}>{t('import_members_conflict')}: {dupeCount}</span>
            {errorCount > 0 && <span style={{ color: 'var(--danger)', fontWeight: 600 }}>{t('import_members_errors', { n: errorCount })}</span>}
            <span style={{ color: 'var(--text-secondary)' }}>Total: {parsedMembers.length}</span>
          </div>

          {/* Preview table */}
          <div style={{ maxHeight: 350, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 8 }}>
            <table style={{ fontSize: 12 }}>
              <thead>
                <tr>
                  <th style={{ width: 55 }}></th>
                  <th>{t('th_name')}</th>
                  <th>{t('th_section')}</th>
                  <th>{t('th_instrument')}</th>
                  <th>{t('th_email')}</th>
                  <th>{t('th_phone')}</th>
                  <th style={{ width: 100 }}></th>
                </tr>
              </thead>
              <tbody>
                {parsedMembers.map((m, idx) => {
                  const isDupe = !!duplicates[m.name];
                  const noName = !m.name;
                  const decision = decisions[m.name];
                  return (
                    <tr key={idx} style={{
                      background: noName ? 'rgba(220,38,38,0.1)' : isDupe ? 'rgba(217,119,6,0.1)' : undefined,
                    }}>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>
                        {noName ? (
                          <span style={{ color: 'var(--danger)', fontSize: 11 }}>{t('import_members_no_name')}</span>
                        ) : isDupe ? (
                          <span style={{ color: 'var(--warning)', fontSize: 11 }}>{t('import_members_conflict')}</span>
                        ) : (
                          <span style={{ color: 'var(--success)', fontSize: 11 }}>{t('import_members_new')}</span>
                        )}
                      </td>
                      <td><strong>{m.name || '—'}</strong></td>
                      <td>{m.section || ''}</td>
                      <td>{m.instrument || ''}</td>
                      <td>{m.email || ''}</td>
                      <td>{m.phone || ''}</td>
                      <td>
                        {isDupe && (
                          <select value={decision || 'skip'} onChange={e => setDecisions(d => ({ ...d, [m.name]: e.target.value }))}
                            style={{ fontSize: 11, padding: '2px 6px', border: '1px solid var(--border)', borderRadius: 4, background: 'var(--input-bg)', color: 'var(--text)' }}>
                            <option value="skip">{t('import_members_skip')}</option>
                            <option value="update">{t('import_members_update')}</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
            <button className="btn btn-secondary" onClick={() => setStep(1)}>← {t('import_members_back')}</button>
            <button className="btn btn-primary" onClick={handleImport} disabled={importing || parsedMembers.filter(m => m.name).length === 0}>
              {importing ? '...' : t('import_members_confirm')} ({parsedMembers.filter(m => m.name).length})
            </button>
          </div>
        </div>
      )}

      {/* ---- Step 3: Result ---- */}
      {step === 3 && result && (
        <div style={{ textAlign: 'center', padding: 20 }}>
          {result.error ? (
            <div className="alert alert-danger">{result.error}</div>
          ) : (
            <>
              <div style={{ fontSize: 48, marginBottom: 12 }}>✓</div>
              <h3 style={{ marginBottom: 16 }}>{t('import_members_result')}</h3>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 24, fontSize: 15 }}>
                {result.inserted > 0 && <span style={{ color: 'var(--success)', fontWeight: 600 }}>{t('import_members_inserted', { n: result.inserted })}</span>}
                {result.updated > 0 && <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{t('import_members_updated', { n: result.updated })}</span>}
                {result.skipped > 0 && <span style={{ color: 'var(--text-secondary)' }}>{t('import_members_skipped', { n: result.skipped })}</span>}
              </div>
              {result.errors?.length > 0 && (
                <div style={{ marginTop: 12, color: 'var(--danger)', fontSize: 13 }}>
                  {t('import_members_errors', { n: result.errors.length })}
                </div>
              )}
              <div style={{ marginTop: 24 }}>
                <button className="btn btn-primary" onClick={handleClose}>{t('btn_close')}</button>
              </div>
            </>
          )}
        </div>
      )}
    </Modal>
  );
}
