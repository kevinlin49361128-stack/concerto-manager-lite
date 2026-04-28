import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useI18n } from '../i18n';
import {
  concerts, members as membersApi, pieces as piecesApi,
  rehearsals as rehearsalsApi, attachments as attachmentsApi,
  statusMatrix as statusMatrixApi, transitions as transitionsApi,
  seating as seatingApi, sectionOrdering as sectionOrderingApi, dataExport,
} from '../services/api';
import Modal from '../components/Modal';
import SeatingDesigner from '../features/SeatingDesigner';
import SectionOrdering from '../features/SectionOrdering';
import { exportMemberRoster, exportProgramme, exportAttendanceSheet, exportStatusMatrix, exportSeatingAssignments } from '../utils/pdfExport';
import { trackEvent } from '../utils/analytics';

export default function ConcertDetail() {
  const { id } = useParams();
  const { t } = useI18n();
  const [concert, setConcert] = useState(null);
  const [activeTab, setActiveTab] = useState('info');
  const [loading, setLoading] = useState(true);

  const [allMembers, setAllMembers] = useState([]);
  const [allPieces, setAllPieces] = useState([]);
  const [rehearsalList, setRehearsalList] = useState([]);
  const [attachmentList, setAttachmentList] = useState([]);
  const [matrix, setMatrix] = useState([]);
  const [transitionList, setTransitionList] = useState([]);

  const [addMemberModal, setAddMemberModal] = useState(false);
  const [addPieceModal, setAddPieceModal] = useState(false);
  const [addRehearsalModal, setAddRehearsalModal] = useState(false);
  const [tagModal, setTagModal] = useState(false);
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);
  const [selectedPieceId, setSelectedPieceId] = useState('');
  const [selectedMovements, setSelectedMovements] = useState([]); // indices of selected movements
  const [seatingPieceId, setSeatingPieceId] = useState('');
  const [scheduleMemberId, setScheduleMemberId] = useState('');
  const [scheduleData, setScheduleData] = useState(null);
  const [pdfLoading, setPdfLoading] = useState('');
  const [sectionOrderData, setSectionOrderData] = useState(null);
  const [tagForm, setTagForm] = useState({ name: '', layer: 'scope', color: '' });
  const [rehearsalForm, setRehearsalForm] = useState({ type: 'tutti', date: '', start_time: '', end_time: '', notes: '', piece_ids: [] });
  const [editingRehearsal, setEditingRehearsal] = useState(null);
  const [expandedRehearsal, setExpandedRehearsal] = useState(null);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [editingTransition, setEditingTransition] = useState(null);
  const [transitionEventModal, setTransitionEventModal] = useState(null);
  const [eventForm, setEventForm] = useState({ type: 'move', description: '', concert_member_id: '', duration_seconds: 30 });

  const SESSION_TYPES = [
    { value: 'sectional', key: 'rehearsal_type_sectional' },
    { value: 'tutti', key: 'rehearsal_type_tutti' },
    { value: 'dress', key: 'rehearsal_type_dress' },
    { value: 'performance', key: 'rehearsal_type_performance' },
  ];

  const STATUS_OPTIONS = [
    { value: 'on_stage', key: 'status_on_stage', color: '#16a34a', bg: 'var(--tag-scope-bg)', fg: 'var(--tag-scope-color)' },
    { value: 'offstage_standby', key: 'status_offstage_standby', color: '#d97706', bg: 'var(--tag-group-bg)', fg: 'var(--tag-group-color)' },
    { value: 'transitioning', key: 'status_transitioning', color: '#2563eb', bg: 'var(--primary-light)', fg: 'var(--primary)' },
    { value: 'not_required', key: 'status_not_required', color: '#94a3b8', bg: 'var(--bg)', fg: 'var(--text-secondary)' },
  ];

  const loadConcert = useCallback(async () => {
    try { setConcert(await concerts.get(id)); } catch (e) { console.error(e); }
    setLoading(false);
  }, [id]);

  useEffect(() => { loadConcert(); }, [loadConcert]);
  useEffect(() => {
    membersApi.list().then(setAllMembers).catch(() => {});
    piecesApi.list().then(setAllPieces).catch(() => {});
  }, []);
  useEffect(() => {
    if (activeTab === 'rehearsals' || activeTab === 'pdf') rehearsalsApi.list(id).then(setRehearsalList).catch(() => {});
    if (activeTab === 'attachments') attachmentsApi.list(id).then(setAttachmentList).catch(() => {});
    if (activeTab === 'matrix' || activeTab === 'pdf' || activeTab === 'schedule') statusMatrixApi.get(id).then(setMatrix).catch(() => {});
    if (activeTab === 'transitions') transitionsApi.list(id).then(setTransitionList).catch(() => {});
    if (activeTab === 'section_order' || activeTab === 'seating') {
      sectionOrderingApi.get(id).then(setSectionOrderData).catch(() => {});
    }
  }, [activeTab, id]);

  if (loading) return <div><p>{t('loading')}</p></div>;
  if (!concert) return <div><p>{t('not_found')}</p></div>;

  // Handlers
  const handleAddMembers = async () => {
    if (selectedMemberIds.length === 0) return;
    await concerts.addMembers(id, { member_ids: selectedMemberIds });
    setAddMemberModal(false); setSelectedMemberIds([]); loadConcert();
  };
  const handleRemoveMember = async (memberId) => {
    if (!confirm(t('concert_members_confirm_remove'))) return;
    await concerts.removeMember(id, memberId); loadConcert();
  };
  const handleAddPiece = async () => {
    if (!selectedPieceId) return;
    const piece = allPieces.find(p => p.id === selectedPieceId);
    const mvts = piece?.movements_json || [];
    // If movements exist and some are selected (not all), pass selection
    const sel = selectedMovements.length > 0 && selectedMovements.length < mvts.length
      ? selectedMovements.map(i => mvts[i])
      : null;
    await concerts.addPiece(id, { piece_id: selectedPieceId, selected_movements: sel });
    setAddPieceModal(false); setSelectedPieceId(''); setSelectedMovements([]); loadConcert();
  };
  const handleRemovePiece = async (pieceId) => {
    if (!confirm(t('concert_programme_confirm_remove'))) return;
    await concerts.removePiece(id, pieceId); loadConcert();
  };
  const handleMovePiece = async (index, direction) => {
    const items = [...concert.pieces];
    const swapIndex = index + direction;
    if (swapIndex < 0 || swapIndex >= items.length) return;
    [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
    await concerts.reorderPieces(id, items.map((item, i) => ({ id: item.id, order_index: i })));
    loadConcert();
  };
  const handleCreateTag = async () => {
    if (!tagForm.name.trim()) return;
    await concerts.createTag(id, tagForm);
    setTagModal(false); setTagForm({ name: '', layer: 'scope', color: '' }); loadConcert();
  };
  const handleDeleteTag = async (tagId) => {
    if (!confirm(t('concert_tags_confirm_delete'))) return;
    await concerts.deleteTag(id, tagId); loadConcert();
  };
  const handleCreateRehearsal = async () => {
    if (!rehearsalForm.date) return alert(t('rehearsals_date_required'));
    if (editingRehearsal) {
      await rehearsalsApi.update(id, editingRehearsal, rehearsalForm);
    } else {
      await rehearsalsApi.create(id, rehearsalForm);
    }
    setAddRehearsalModal(false); setEditingRehearsal(null);
    setRehearsalForm({ type: 'tutti', date: '', start_time: '', end_time: '', notes: '', piece_ids: [] });
    rehearsalsApi.list(id).then(setRehearsalList);
  };
  const handleEditRehearsal = (r) => {
    setEditingRehearsal(r.id);
    setRehearsalForm({
      type: r.type || 'tutti', date: r.date || '', start_time: r.start_time || '',
      end_time: r.end_time || '', notes: r.notes || '',
      piece_ids: (r.pieces || []).map(p => p.id),
    });
    setAddRehearsalModal(true);
  };
  const handleDeleteRehearsal = async (sessionId) => {
    if (!confirm(t('rehearsals_confirm_delete'))) return;
    await rehearsalsApi.delete(id, sessionId);
    if (expandedRehearsal === sessionId) setExpandedRehearsal(null);
    rehearsalsApi.list(id).then(setRehearsalList);
  };
  const ATTENDANCE_STATUSES = [
    { value: 'present', key: 'attendance_present', color: '#16a34a' },
    { value: 'late', key: 'attendance_late', color: '#d97706' },
    { value: 'excused', key: 'attendance_excused', color: '#2563eb' },
    { value: 'absent', key: 'attendance_absent', color: '#dc2626' },
  ];
  const toggleRehearsalExpand = (r) => {
    if (expandedRehearsal === r.id) { setExpandedRehearsal(null); return; }
    setExpandedRehearsal(r.id);
    const map = {};
    (r.attendance || []).forEach(a => { map[a.concert_member_id] = a.status; });
    setAttendanceMap(map);
  };
  const handleAttendanceChange = async (sessionId, concertMemberId, status) => {
    setAttendanceMap(prev => ({ ...prev, [concertMemberId]: status }));
    await rehearsalsApi.updateAttendance(id, sessionId, {
      attendance: [{ concert_member_id: concertMemberId, status }],
    });
  };
  const handleFileUpload = async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const formData = new FormData(); formData.append('file', file);
    await attachmentsApi.upload(id, formData);
    attachmentsApi.list(id).then(setAttachmentList); e.target.value = '';
  };
  const handleDeleteAttachment = async (attId) => {
    if (!confirm(t('attachments_confirm_delete'))) return;
    await attachmentsApi.delete(id, attId); attachmentsApi.list(id).then(setAttachmentList);
  };
  const handleStatusChange = async (concertMemberId, concertPieceId, status) => {
    await statusMatrixApi.update(id, [{ concert_member_id: concertMemberId, concert_piece_id: concertPieceId, status }]);
    statusMatrixApi.get(id).then(setMatrix);
  };

  const concertMemberIds = new Set((concert.members || []).map(m => m.member_id));
  const availableMembers = allMembers.filter(m => !concertMemberIds.has(m.id));
  const concertPieceIds = new Set((concert.pieces || []).map(p => p.piece_id));
  const availablePieces = allPieces.filter(p => !concertPieceIds.has(p.id));
  const matrixMembers = concert.members || [];
  const matrixPieces = concert.pieces || [];
  const matrixMap = {};
  matrix.forEach(e => { matrixMap[`${e.concert_member_id}_${e.concert_piece_id}`] = e.status; });

  const tabs = [
    { key: 'info', label: t('concert_tab_info') },
    { key: 'members', label: `${t('concert_tab_members')} (${concert.members?.length || 0})` },
    { key: 'programme', label: `${t('concert_tab_programme')} (${concert.pieces?.length || 0})` },
    { key: 'section_order', label: t('concert_tab_section_order') || '聲部排序' },
    { key: 'seating', label: t('concert_tab_seating') },
    { key: 'tags', label: `${t('concert_tab_tags')} (${concert.tags?.length || 0})` },
    { key: 'rehearsals', label: t('concert_tab_rehearsals') },
    { key: 'matrix', label: t('concert_tab_matrix') },
    { key: 'transitions', label: t('concert_tab_transitions') },
    { key: 'attachments', label: t('concert_tab_attachments') },
    { key: 'schedule', label: t('schedule_title') },
    { key: 'pdf', label: t('pdf_export') },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/concerts" style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{t('concert_back')}</Link>
          <h2>{concert.name}</h2>
          <span className={`status-badge status-${concert.status}`}>{t(`status_${concert.status}`)}</span>
        </div>
        <div className="flex gap-2">
          <a href={dataExport.l2(id)} className="btn btn-secondary" target="_blank" rel="noreferrer">{t('btn_export')}</a>
        </div>
      </div>

      <div className="tabs">
        {tabs.map(tb => (
          <button key={tb.key} className={`tab ${activeTab === tb.key ? 'active' : ''}`} onClick={() => setActiveTab(tb.key)}>{tb.label}</button>
        ))}
      </div>

      {/* Info */}
      {activeTab === 'info' && (
        <div className="card">
          <div className="form-row">
            <div><strong>{t('concert_date')}:</strong> {concert.date || t('no_data')}</div>
            <div><strong>{t('concert_start_time')}:</strong> {concert.performance_start_time || t('no_data')}</div>
            <div><strong>{t('concert_venue')}:</strong> {concert.venue_name || t('no_data')}</div>
            <div><strong>{t('concert_organizer')}:</strong> {concert.organizer || t('no_data')}</div>
          </div>
          {concert.notes && <p className="mt-4">{concert.notes}</p>}
        </div>
      )}

      {/* Members */}
      {activeTab === 'members' && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3>{t('concert_members_title')}</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setAddMemberModal(true)}>{t('concert_members_add')}</button>
          </div>
          {(concert.members || []).length === 0 ? (
            <div className="empty-state"><p>{t('concert_members_empty')}</p></div>
          ) : (
            <table>
              <thead><tr><th>{t('th_name')}</th><th>{t('th_section')}</th><th>{t('th_instrument')}</th><th>{t('th_role')}</th><th>{t('th_tags')}</th><th></th></tr></thead>
              <tbody>
                {(concert.members || []).map(m => (
                  <tr key={m.id}>
                    <td><strong>{m.name}</strong></td>
                    <td>{m.section || t('no_data')}</td>
                    <td>{m.instrument || t('no_data')}</td>
                    <td><span className="tag">{m.role}</span></td>
                    <td>{(m.tags || []).map(tg => <span key={tg.id} className={`tag tag-${tg.layer}`} style={{ marginRight: 4 }}>{tg.name}</span>)}</td>
                    <td className="text-right"><button className="btn btn-sm btn-danger" onClick={() => handleRemoveMember(m.member_id)}>{t('btn_remove')}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Programme */}
      {activeTab === 'programme' && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3>{t('concert_programme_title')}</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setAddPieceModal(true)}>{t('concert_programme_add')}</button>
          </div>
          {(concert.pieces || []).length === 0 ? (
            <div className="empty-state"><p>{t('concert_programme_empty')}</p></div>
          ) : (
            <table>
              <thead><tr><th>#</th><th>{t('th_title')}</th><th>{t('th_composer')}</th><th>{t('pieces_movements')}</th><th>{t('th_duration')}</th><th>{t('th_half')}</th><th></th></tr></thead>
              <tbody>
                {(concert.pieces || []).map((p, idx) => {
                  const selMvts = p.selected_movements_json;
                  const allMvts = p.movements_json || [];
                  const displayMvts = selMvts || allMvts;
                  return (
                  <tr key={p.id}>
                    <td>{idx + 1}</td>
                    <td><strong>{p.title}</strong></td>
                    <td>{p.composer || t('no_data')}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-secondary)', maxWidth: 200 }}>
                      {displayMvts.length > 0 ? (
                        <span title={displayMvts.join('\n')}>
                          {selMvts ? `${selMvts.length}/${allMvts.length}: ` : ''}{displayMvts.join(', ')}
                        </span>
                      ) : t('no_data')}
                    </td>
                    <td>{p.duration_minutes ? `${p.duration_minutes} min` : t('no_data')}</td>
                    <td>{p.half === 1 ? 'I' : 'II'}</td>
                    <td className="text-right">
                      <button className="btn-icon" onClick={() => handleMovePiece(idx, -1)} disabled={idx === 0}>&uarr;</button>
                      <button className="btn-icon" onClick={() => handleMovePiece(idx, 1)} disabled={idx === concert.pieces.length - 1}>&darr;</button>{' '}
                      <button className="btn btn-sm btn-danger" onClick={() => handleRemovePiece(p.id)}>{t('btn_remove')}</button>
                    </td>
                  </tr>
                  );})}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Tags */}
      {activeTab === 'tags' && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3>{t('concert_tags_title')}</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setTagModal(true)}>{t('concert_tags_create')}</button>
          </div>
          {(concert.tags || []).length === 0 ? (
            <div className="empty-state"><p>{t('concert_tags_empty')}</p></div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {(concert.tags || []).map(tg => (
                <div key={tg.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <span className={`tag tag-${tg.layer}`}>{tg.name}</span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>({tg.layer})</span>
                  <button className="btn-icon" style={{ padding: 2, fontSize: 14, border: 'none' }} onClick={() => handleDeleteTag(tg.id)}>&times;</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Rehearsals */}
      {activeTab === 'rehearsals' && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3>{t('rehearsals_title')}</h3>
            <button className="btn btn-primary btn-sm" onClick={() => {
              setEditingRehearsal(null);
              setRehearsalForm({ type: 'tutti', date: '', start_time: '', end_time: '', notes: '', piece_ids: [] });
              setAddRehearsalModal(true);
            }}>{t('rehearsals_add')}</button>
          </div>
          {rehearsalList.length === 0 ? (
            <div className="empty-state"><p>{t('rehearsals_empty')}</p></div>
          ) : (
            <div>
              {rehearsalList.map(r => {
                const isExpanded = expandedRehearsal === r.id;
                const attendCount = Object.values(isExpanded ? attendanceMap : {}).filter(s => s === 'present' || s === 'late').length;
                const savedAttendCount = (r.attendance || []).filter(a => a.status === 'present' || a.status === 'late').length;
                const totalMembers = matrixMembers.length;
                const displayCount = isExpanded ? attendCount : savedAttendCount;
                return (
                  <div key={r.id} style={{ border: '1px solid var(--border)', borderRadius: 8, marginBottom: 10, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', cursor: 'pointer', background: isExpanded ? 'var(--bg)' : 'transparent' }}
                      onClick={() => toggleRehearsalExpand(r)}>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{isExpanded ? '▼' : '▶'}</span>
                      <strong style={{ minWidth: 90 }}>{r.date}</strong>
                      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        {r.start_time || ''}{r.start_time && r.end_time ? ' - ' : ''}{r.end_time || ''}
                      </span>
                      <span className="tag">{t(`rehearsal_type_${r.type}`)}</span>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)', flex: 1 }}>
                        {(r.pieces || []).length > 0 ? (r.pieces || []).map(p => p.title).join(', ') : t('rehearsals_all_pieces')}
                      </span>
                      {totalMembers > 0 && (r.attendance?.length > 0 || isExpanded) && (
                        <span style={{ fontSize: 12, fontWeight: 600, color: displayCount >= totalMembers * 0.8 ? '#16a34a' : displayCount >= totalMembers * 0.5 ? '#d97706' : '#dc2626' }}>
                          {displayCount}/{totalMembers} ({Math.round(displayCount / totalMembers * 100)}%)
                        </span>
                      )}
                      <button className="btn btn-sm btn-secondary" onClick={e => { e.stopPropagation(); handleEditRehearsal(r); }}>{t('btn_edit')}</button>
                      <button className="btn btn-sm btn-danger" onClick={e => { e.stopPropagation(); handleDeleteRehearsal(r.id); }}>{t('btn_delete')}</button>
                    </div>
                    {isExpanded && (
                      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
                        {r.notes && <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>{r.notes}</p>}
                        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>{t('rehearsals_attendance')}</div>
                        <div className="table-container">
                          <table style={{ fontSize: 13 }}>
                            <thead><tr>
                              <th>{t('matrix_member')}</th>
                              <th>{t('rehearsals_status')}</th>
                            </tr></thead>
                            <tbody>
                              {matrixMembers.map(m => {
                                const status = attendanceMap[m.id] || '';
                                const statusInfo = ATTENDANCE_STATUSES.find(s => s.value === status);
                                return (
                                  <tr key={m.id}>
                                    <td style={{ whiteSpace: 'nowrap' }}>
                                      {m.name} <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{m.section}</span>
                                    </td>
                                    <td style={{ width: 120 }}>
                                      <select value={status}
                                        onChange={e => handleAttendanceChange(r.id, m.id, e.target.value)}
                                        style={{
                                          fontSize: 11, padding: '2px 4px', border: '1px solid var(--border)', borderRadius: 4, width: 100,
                                          fontWeight: 600,
                                          background: statusInfo ? statusInfo.color + '22' : 'var(--bg)',
                                          color: statusInfo ? statusInfo.color : 'var(--text-secondary)',
                                        }}>
                                        <option value="">—</option>
                                        {ATTENDANCE_STATUSES.map(s => <option key={s.value} value={s.value}>{t(s.key)}</option>)}
                                      </select>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Status Matrix */}
      {activeTab === 'matrix' && (
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>{t('matrix_title')}</h3>
          {matrixMembers.length === 0 || matrixPieces.length === 0 ? (
            <div className="empty-state"><p>{t('matrix_empty')}</p></div>
          ) : (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px', marginBottom: 12, fontSize: 12, color: 'var(--text-secondary)' }}>
                {matrixPieces.map((p, idx) => {
                  const label = p.catalog_number || `P${idx + 1}`;
                  return (
                    <span key={p.id}>
                      <strong style={{ color: 'var(--text)', fontWeight: 700 }}>{label}</strong>{' '}{p.title}
                    </span>
                  );
                })}
              </div>
              <div className="table-container">
                <table style={{ fontSize: 13 }}>
                  <thead>
                    <tr>
                      <th style={{ position: 'sticky', left: 0, background: 'var(--bg)', zIndex: 1 }}>{t('matrix_member')}</th>
                      {matrixPieces.map((p, idx) => (
                        <th key={p.id} style={{ textAlign: 'center', padding: '8px 6px', whiteSpace: 'nowrap' }} title={p.title}>
                          {p.catalog_number || `P${idx + 1}`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matrixMembers.map(m => (
                      <tr key={m.id}>
                        <td style={{ position: 'sticky', left: 0, background: 'var(--bg-card)', zIndex: 1, whiteSpace: 'nowrap' }}>
                          {m.name} <span style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{m.section}</span>
                        </td>
                        {matrixPieces.map(p => {
                          const status = matrixMap[`${m.id}_${p.id}`] || 'not_required';
                          const opt = STATUS_OPTIONS.find(o => o.value === status);
                          return (
                            <td key={p.id} style={{ textAlign: 'center', padding: 4 }}>
                              <select value={status} onChange={e => handleStatusChange(m.id, p.id, e.target.value)}
                                style={{ fontSize: 11, padding: '2px 4px', border: '1px solid var(--border)', borderRadius: 4, background: opt?.bg, color: opt?.fg, fontWeight: 600, width: 80 }}>
                                {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{t(o.key)}</option>)}
                              </select>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* Transitions */}
      {activeTab === 'transitions' && (
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>{t('transitions_title')}</h3>
          {matrixPieces.length < 2 ? (
            <div className="empty-state"><p>{t('transitions_empty')}</p></div>
          ) : (
            <div>
              {matrixPieces.slice(0, -1).map((p, idx) => {
                const nextPiece = matrixPieces[idx + 1];
                const tr = transitionList.find(x => x.from_piece_id === p.id && x.to_piece_id === nextPiece?.id);
                const isEditing = editingTransition === tr?.id;
                const EVENT_COLORS = { move: '#2563eb', setup: '#16a34a', teardown: '#d97706', other: '#94a3b8' };

                // Group events by phase
                const phases = {};
                (tr?.events || []).forEach(e => {
                  const ph = e.phase || 1;
                  if (!phases[ph]) phases[ph] = [];
                  phases[ph].push(e);
                });
                const phaseNums = Object.keys(phases).map(Number).sort((a, b) => a - b);
                const maxPhase = phaseNums.length > 0 ? Math.max(...phaseNums) : 0;

                // Critical path: sum of max duration per phase
                const criticalPath = phaseNums.reduce((sum, ph) => {
                  const maxDur = Math.max(...phases[ph].map(e => e.duration_seconds || 0));
                  return sum + maxDur;
                }, 0);

                // Total linear time (for comparison)
                const totalEventTime = tr?.events?.reduce((sum, e) => sum + (e.duration_seconds || 0), 0) || 0;

                return (
                  <div key={p.id} style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 8, marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                      <div style={{ flex: 1 }}><strong>{p.title}</strong> &rarr; <strong>{nextPiece?.title}</strong></div>
                      {tr ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {isEditing ? (
                            <input type="number" value={tr.estimated_duration_seconds} style={{ width: 60, fontSize: 12, padding: '2px 4px', border: '1px solid var(--border)', borderRadius: 4, textAlign: 'center' }}
                              onChange={async e => {
                                const val = parseInt(e.target.value) || 0;
                                await transitionsApi.update(id, tr.id, { estimated_duration_seconds: val });
                                transitionsApi.list(id).then(setTransitionList);
                              }} />
                          ) : (
                            <span style={{ fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}
                              onClick={() => setEditingTransition(tr.id)}>
                              {t('transitions_estimated', { n: tr.estimated_duration_seconds })}
                            </span>
                          )}
                          <button className="btn btn-sm btn-secondary" onClick={() => setEditingTransition(isEditing ? null : tr.id)}>
                            {isEditing ? '✓' : t('btn_edit')}
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={async () => {
                            if (!confirm(t('transitions_confirm_delete'))) return;
                            await transitionsApi.delete(id, tr.id);
                            transitionsApi.list(id).then(setTransitionList);
                          }}>
                            {t('btn_delete')}
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{t('transitions_no_def')}</span>
                      )}
                    </div>

                    {/* Edit area: notes */}
                    {tr && isEditing && (
                      <div style={{ marginTop: 8 }}>
                        <div className="form-group" style={{ marginBottom: 8 }}>
                          <label style={{ fontSize: 12 }}>{t('th_notes')}</label>
                          <input value={tr.notes || ''} placeholder={t('transitions_notes_hint')}
                            style={{ fontSize: 12, padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 4, width: '100%' }}
                            onBlur={async e => {
                              await transitionsApi.update(id, tr.id, { notes: e.target.value });
                              transitionsApi.list(id).then(setTransitionList);
                            }}
                            onChange={e => {
                              setTransitionList(prev => prev.map(x => x.id === tr.id ? { ...x, notes: e.target.value } : x));
                            }} />
                        </div>
                      </div>
                    )}

                    {/* Phase-grouped timeline bar */}
                    {tr && tr.events?.length > 0 && criticalPath > 0 && (
                      <div style={{ marginTop: 10 }}>
                        <div style={{ display: 'flex', height: 20, borderRadius: 4, overflow: 'hidden', marginBottom: 8, background: 'var(--bg)', gap: 1 }}>
                          {phaseNums.map(ph => {
                            const phaseEvents = phases[ph];
                            const phaseMax = Math.max(...phaseEvents.map(e => e.duration_seconds || 0));
                            const widthPct = (phaseMax / criticalPath) * 100;
                            return (
                              <div key={ph} style={{ width: `${widthPct}%`, display: 'flex', flexDirection: 'column', gap: 1, position: 'relative' }}
                                title={`${t('transitions_phase', { n: ph })}: ${phaseMax}s (${phaseEvents.length} ${t('transitions_phase_parallel')})`}>
                                {phaseEvents.map(e => (
                                  <div key={e.id} style={{
                                    flex: 1, minHeight: 3,
                                    background: EVENT_COLORS[e.type] || EVENT_COLORS.other,
                                    opacity: e.duration_seconds === phaseMax ? 1 : 0.5,
                                    borderRadius: 1,
                                  }} />
                                ))}
                                <span style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                                  fontSize: 9, fontWeight: 600, color: '#fff', textShadow: '0 0 2px rgba(0,0,0,0.5)',
                                  pointerEvents: 'none', whiteSpace: 'nowrap' }}>
                                  {phaseNums.length > 1 ? `P${ph}` : ''}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Events grouped by phase */}
                    {tr && tr.events?.length > 0 && (
                      <div style={{ marginTop: phaseNums.length > 0 && criticalPath > 0 ? 0 : 10 }}>
                        {phaseNums.map(ph => {
                          const phaseEvents = phases[ph];
                          const phaseMax = Math.max(...phaseEvents.map(e => e.duration_seconds || 0));
                          return (
                            <div key={ph} style={{ marginBottom: 6 }}>
                              {/* Phase header */}
                              {phaseNums.length > 1 && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                                    {t('transitions_phase', { n: ph })}
                                  </span>
                                  {phaseEvents.length > 1 && (
                                    <span style={{ fontSize: 10, color: 'var(--text-secondary)', background: 'var(--bg)', padding: '1px 6px', borderRadius: 8 }}>
                                      {t('transitions_phase_parallel')} &middot; {phaseMax}s
                                    </span>
                                  )}
                                  {phaseEvents.length === 1 && (
                                    <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{phaseMax}s</span>
                                  )}
                                </div>
                              )}
                              <table style={{ fontSize: 12, width: '100%' }}>
                                <tbody>
                                  {phaseEvents.map(e => (
                                    <tr key={e.id}>
                                      <td style={{ width: 8, padding: '3px 8px 3px 0' }}>
                                        <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: EVENT_COLORS[e.type] || EVENT_COLORS.other }} />
                                      </td>
                                      <td style={{ padding: '3px 8px', fontWeight: 600 }}>{t(`transition_event_${e.type}`)}</td>
                                      <td style={{ padding: '3px 8px', color: 'var(--text-secondary)' }}>{e.description || ''}</td>
                                      <td style={{ padding: '3px 8px', color: 'var(--text-secondary)' }}>{e.member_name || ''}</td>
                                      <td style={{ padding: '3px 8px', textAlign: 'right', whiteSpace: 'nowrap' }}>{e.duration_seconds}s</td>
                                      {isEditing && (
                                        <td style={{ padding: '3px 4px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                          <select value={e.phase || 1} style={{ fontSize: 11, padding: '1px 2px', border: '1px solid var(--border)', borderRadius: 3, width: 40 }}
                                            onChange={async ev => {
                                              await transitionsApi.updateEvent(id, tr.id, e.id, { phase: parseInt(ev.target.value) });
                                              transitionsApi.list(id).then(setTransitionList);
                                            }}>
                                            {Array.from({ length: maxPhase + 1 }, (_, i) => i + 1).map(n => (
                                              <option key={n} value={n}>P{n}</option>
                                            ))}
                                          </select>
                                        </td>
                                      )}
                                      {isEditing && (
                                        <td style={{ padding: '3px 0 3px 4px', textAlign: 'right' }}>
                                          <button className="btn-icon" style={{ fontSize: 14, border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: 2 }}
                                            onClick={async () => {
                                              await transitionsApi.deleteEvent(id, tr.id, e.id);
                                              transitionsApi.list(id).then(setTransitionList);
                                            }}>&times;</button>
                                        </td>
                                      )}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          );
                        })}
                        {criticalPath > 0 && (
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4, textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                            {phaseNums.length > 1 && (
                              <span style={{ fontWeight: 600 }}>
                                {t('transitions_critical_path')}: {criticalPath}s
                              </span>
                            )}
                            {phaseNums.length <= 1 && (
                              <span>{t('transitions_event_total')}: {totalEventTime}s</span>
                            )}
                            {(() => {
                              const effectiveTime = phaseNums.length > 1 ? criticalPath : totalEventTime;
                              if (effectiveTime !== tr.estimated_duration_seconds) {
                                const diff = effectiveTime - tr.estimated_duration_seconds;
                                return (
                                  <span style={{ color: diff > 0 ? '#dc2626' : '#d97706' }}>
                                    ({diff > 0 ? '+' : ''}{diff}s)
                                  </span>
                                );
                              }
                              return null;
                            })()}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Add event / Add phase / Auto-generate buttons */}
                    {tr && isEditing && (
                      <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                        <button className="btn btn-sm btn-secondary"
                          onClick={() => {
                            const targetPhase = maxPhase || 1;
                            setTransitionEventModal(tr.id);
                            setEventForm({ type: 'move', description: '', concert_member_id: '', duration_seconds: 30, phase: targetPhase });
                          }}>
                          + {t('transitions_add_event')}
                        </button>
                        {tr.events?.length > 0 && (
                          <button className="btn btn-sm btn-secondary"
                            onClick={() => {
                              setTransitionEventModal(tr.id);
                              setEventForm({ type: 'move', description: '', concert_member_id: '', duration_seconds: 30, phase: maxPhase + 1 });
                            }}>
                            + {t('transitions_add_phase')}
                          </button>
                        )}
                        <button className="btn btn-sm btn-primary"
                          onClick={async () => {
                            if (tr.events?.length > 0 && !confirm(t('transitions_auto_generate_confirm'))) return;
                            const result = await transitionsApi.generate(id, tr.id);
                            if (result.generated) {
                              alert(t('transitions_auto_generated', { n: result.generated.eventCount, exit: result.generated.exitCount, enter: result.generated.enterCount }));
                            }
                            transitionsApi.list(id).then(setTransitionList);
                          }}>
                          {t('transitions_auto_generate')}
                        </button>
                      </div>
                    )}

                    {!tr && (
                      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                        <button className="btn btn-sm btn-secondary" onClick={async () => {
                          await transitionsApi.create(id, { from_piece_id: p.id, to_piece_id: nextPiece.id });
                          transitionsApi.list(id).then(setTransitionList);
                        }}>{t('transitions_create')}</button>
                        <button className="btn btn-sm btn-primary" onClick={async () => {
                          const created = await transitionsApi.create(id, { from_piece_id: p.id, to_piece_id: nextPiece.id });
                          const result = await transitionsApi.generate(id, created.id);
                          if (result.generated) {
                            alert(t('transitions_auto_generated', { n: result.generated.eventCount, exit: result.generated.exitCount, enter: result.generated.enterCount }));
                          }
                          transitionsApi.list(id).then(setTransitionList);
                          setEditingTransition(created.id);
                        }}>{t('transitions_auto_generate')}</button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Transition Event Modal */}
      <Modal open={!!transitionEventModal} onClose={() => setTransitionEventModal(null)} title={t('transitions_add_event')}
        footer={<>
          <button className="btn btn-secondary" onClick={() => setTransitionEventModal(null)}>{t('btn_cancel')}</button>
          <button className="btn btn-primary" onClick={async () => {
            await transitionsApi.addEvent(id, transitionEventModal, {
              ...eventForm,
              concert_member_id: eventForm.concert_member_id || null,
              duration_seconds: parseInt(eventForm.duration_seconds) || 30,
              phase: parseInt(eventForm.phase) || 1,
            });
            setTransitionEventModal(null);
            transitionsApi.list(id).then(setTransitionList);
          }}>{t('btn_create')}</button>
        </>}
      >
        <div className="form-row">
          <div className="form-group">
            <label>{t('th_type')}</label>
            <select value={eventForm.type} onChange={e => setEventForm(f => ({ ...f, type: e.target.value }))}>
              <option value="move">{t('transition_event_move')}</option>
              <option value="setup">{t('transition_event_setup')}</option>
              <option value="teardown">{t('transition_event_teardown')}</option>
              <option value="other">{t('transition_event_other')}</option>
            </select>
          </div>
          <div className="form-group">
            <label>{t('transitions_event_duration')}</label>
            <input type="number" value={eventForm.duration_seconds} onChange={e => setEventForm(f => ({ ...f, duration_seconds: e.target.value }))} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>{t('transitions_event_description')}</label>
            <input value={eventForm.description} onChange={e => setEventForm(f => ({ ...f, description: e.target.value }))} placeholder={t('transitions_event_description_hint')} />
          </div>
          <div className="form-group" style={{ maxWidth: 80 }}>
            <label>{t('transitions_event_phase')}</label>
            <input type="number" min="1" value={eventForm.phase || 1} onChange={e => setEventForm(f => ({ ...f, phase: e.target.value }))} />
          </div>
        </div>
        <div className="form-group">
          <label>{t('transitions_event_member')}</label>
          <select value={eventForm.concert_member_id} onChange={e => setEventForm(f => ({ ...f, concert_member_id: e.target.value }))}>
            <option value="">— {t('no_data')} —</option>
            {matrixMembers.map(m => <option key={m.id} value={m.id}>{m.name} ({m.section})</option>)}
          </select>
        </div>
      </Modal>

      {/* Attachments */}
      {activeTab === 'attachments' && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3>{t('attachments_title')}</h3>
            <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}>
              {t('btn_upload')}<input type="file" hidden onChange={handleFileUpload} />
            </label>
          </div>
          {attachmentList.length === 0 ? (
            <div className="empty-state"><p>{t('attachments_empty')}</p></div>
          ) : (
            <table>
              <thead><tr><th>{t('th_file')}</th><th>{t('th_type')}</th><th>{t('th_size')}</th><th>{t('th_uploaded')}</th><th></th></tr></thead>
              <tbody>
                {attachmentList.map(a => (
                  <tr key={a.id}>
                    <td><a href={attachmentsApi.downloadUrl(id, a.id)} target="_blank" rel="noreferrer">{a.original_name}</a></td>
                    <td>{a.mime_type || t('no_data')}</td>
                    <td>{a.size ? `${(a.size / 1024).toFixed(1)} KB` : t('no_data')}</td>
                    <td>{new Date(a.created_at).toLocaleDateString()}</td>
                    <td className="text-right"><button className="btn btn-sm btn-danger" onClick={() => handleDeleteAttachment(a.id)}>{t('btn_delete')}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Section Ordering */}
      {activeTab === 'section_order' && (
        <SectionOrdering
          concert={concert}
          onSaved={data => setSectionOrderData(data ? { sections: data } : null)}
        />
      )}

      {/* Seating */}
      {activeTab === 'seating' && (
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>{t('seating_title')}</h3>
          {matrixMembers.length === 0 || matrixPieces.length === 0 ? (
            <div className="empty-state"><p>{t('seating_empty')}</p></div>
          ) : (
            <>
              <div className="form-group" style={{ maxWidth: 400, marginBottom: 16 }}>
                <label style={{ fontWeight: 500, fontSize: 14 }}>{t('seating_select_piece')}</label>
                <select value={seatingPieceId} onChange={e => setSeatingPieceId(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6 }}>
                  <option value="">{t('concert_programme_choose')}</option>
                  {matrixPieces.map((p, idx) => (
                    <option key={p.id} value={p.id}>{idx + 1}. {p.title}</option>
                  ))}
                </select>
              </div>
              <SeatingDesigner
                concert={concert}
                concertPieceId={seatingPieceId}
                sectionOrder={sectionOrderData}
                onSaved={loadConcert}
              />
            </>
          )}
        </div>
      )}

      {/* Personal Schedule */}
      {activeTab === 'schedule' && (
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>{t('schedule_title')}</h3>
          {matrixMembers.length === 0 || matrixPieces.length === 0 ? (
            <div className="empty-state"><p>{t('schedule_empty')}</p></div>
          ) : (
            <>
              <div className="form-group" style={{ maxWidth: 400, marginBottom: 16 }}>
                <label style={{ fontWeight: 500, fontSize: 14 }}>{t('schedule_select_member')}</label>
                <select value={scheduleMemberId}
                  onChange={async (e) => {
                    const mid = e.target.value;
                    setScheduleMemberId(mid);
                    if (mid) {
                      const data = await statusMatrixApi.getPersonalSchedule(id, mid);
                      setScheduleData(data);
                    } else {
                      setScheduleData(null);
                    }
                  }}
                  style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6 }}>
                  <option value="">{t('schedule_choose')}</option>
                  {matrixMembers.map(m => (
                    <option key={m.id} value={m.id}>{m.name} - {m.section || ''}</option>
                  ))}
                </select>
              </div>
              {scheduleData && (
                <div>
                  <div style={{ marginBottom: 12, padding: 12, background: 'var(--bg)', borderRadius: 8 }}>
                    <strong>{scheduleData.member.name}</strong> ({scheduleData.member.section} / {scheduleData.member.instrument})
                    <span style={{ float: 'right', color: 'var(--text-secondary)' }}>
                      {t('schedule_total')}: {Math.round(scheduleData.total_duration_minutes)} min
                    </span>
                  </div>
                  <table>
                    <thead>
                      <tr><th></th><th>{t('schedule_piece')}</th><th>{t('schedule_status')}</th><th>{t('schedule_start')}</th><th>{t('schedule_duration')}</th></tr>
                    </thead>
                    <tbody>
                      {scheduleData.timeline.map((item, idx) => (
                        <tr key={idx} style={{
                          background: item.type === 'transition' ? 'var(--tag-group-bg)' : 'var(--bg-card)',
                          opacity: item.status === 'not_required' ? 0.5 : 1,
                        }}>
                          <td style={{ width: 30, textAlign: 'center', fontSize: 12 }}>
                            {item.type === 'piece' ? '♪' : '↔'}
                          </td>
                          <td>
                            {item.type === 'piece' ? (
                              <strong>{item.title}</strong>
                            ) : (
                              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                                {t('schedule_transition')}: {item.from_piece} → {item.to_piece}
                              </span>
                            )}
                          </td>
                          <td>
                            {item.type === 'piece' && (
                              <span className={`status-badge status-schedule-${item.status}`}>
                                {t(`status_${item.status}`)}
                              </span>
                            )}
                          </td>
                          <td>{Math.round(item.start_offset_minutes)} min</td>
                          <td>{item.type === 'piece' ? `${item.duration_minutes || 0} min` : `${item.duration_minutes?.toFixed(1) || 0} min`}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* PDF Export */}
      {activeTab === 'pdf' && (
        <div>
          <div className="card">
            <h3 style={{ marginBottom: 16 }}>PDF</h3>
            <div className="grid-2">
              <button className="btn btn-secondary" style={{ padding: 20, fontSize: 15 }} disabled={!!pdfLoading}
                onClick={async () => { setPdfLoading('members'); trackEvent('pdf_export', { type: 'members' }); await exportMemberRoster(concert, t); setPdfLoading(''); }}>
                {pdfLoading === 'members' ? t('pdf_generating') : t('pdf_members')}
              </button>
              <button className="btn btn-secondary" style={{ padding: 20, fontSize: 15 }} disabled={!!pdfLoading}
                onClick={async () => { setPdfLoading('programme'); trackEvent('pdf_export', { type: 'programme' }); await exportProgramme(concert, t); setPdfLoading(''); }}>
                {pdfLoading === 'programme' ? t('pdf_generating') : t('pdf_programme')}
              </button>
              <button className="btn btn-secondary" style={{ padding: 20, fontSize: 15 }} disabled={!!pdfLoading}
                onClick={async () => { setPdfLoading('attendance'); trackEvent('pdf_export', { type: 'attendance' }); await exportAttendanceSheet(concert, rehearsalList, t); setPdfLoading(''); }}>
                {pdfLoading === 'attendance' ? t('pdf_generating') : t('pdf_attendance')}
              </button>
              <button className="btn btn-secondary" style={{ padding: 20, fontSize: 15 }} disabled={!!pdfLoading}
                onClick={async () => { setPdfLoading('matrix'); trackEvent('pdf_export', { type: 'matrix' }); await exportStatusMatrix(concert, matrix, t); setPdfLoading(''); }}>
                {pdfLoading === 'matrix' ? t('pdf_generating') : t('pdf_matrix')}
              </button>
              <button className="btn btn-secondary" style={{ padding: 20, fontSize: 15 }} disabled={!!pdfLoading}
                onClick={async () => {
                  setPdfLoading('seating');
                  trackEvent('pdf_export', { type: 'seating' });
                  try {
                    const seatingData = await seatingApi.getAll(id);
                    await exportSeatingAssignments(concert, seatingData, t);
                  } catch (e) { console.error(e); }
                  setPdfLoading('');
                }}>
                {pdfLoading === 'seating' ? t('pdf_generating') : t('pdf_seating')}
              </button>
            </div>
          </div>
          <div className="card" style={{ marginTop: 16 }}>
            <h3 style={{ marginBottom: 12 }}>HTML</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
              {t('concert_tab_programme')} + {t('schedule_title')} — self-contained, shareable via LINE/email
            </p>
            <a href={dataExport.html(id)} className="btn btn-primary" target="_blank" rel="noreferrer">
              Download Interactive HTML
            </a>
          </div>
        </div>
      )}

      {/* Modals */}
      <Modal open={addMemberModal} onClose={() => setAddMemberModal(false)} title={t('concert_members_add_title')}
        footer={<>
          <button className="btn btn-secondary" onClick={() => setAddMemberModal(false)}>{t('btn_cancel')}</button>
          <button className="btn btn-primary" onClick={handleAddMembers}>{t('concert_members_add_btn')} ({selectedMemberIds.length})</button>
        </>}
      >
        {availableMembers.length === 0 ? <p>{t('concert_members_all_added')}</p> : (
          <div style={{ maxHeight: 400, overflowY: 'auto' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '2px solid var(--border)', cursor: 'pointer', fontWeight: 'bold' }}>
              <input type="checkbox"
                checked={selectedMemberIds.length === availableMembers.length && availableMembers.length > 0}
                onChange={e => setSelectedMemberIds(e.target.checked ? availableMembers.map(m => m.id) : [])} />
              <span>{t('select_all') || '全選'}</span>
            </label>
            {availableMembers.map(m => (
              <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}>
                <input type="checkbox" checked={selectedMemberIds.includes(m.id)}
                  onChange={e => setSelectedMemberIds(prev => e.target.checked ? [...prev, m.id] : prev.filter(x => x !== m.id))} />
                <span><strong>{m.name}</strong> - {m.section || t('concert_members_no_section')} ({m.instrument || t('no_data')})</span>
              </label>
            ))}
          </div>
        )}
      </Modal>

      <Modal open={addPieceModal} onClose={() => { setAddPieceModal(false); setSelectedPieceId(''); setSelectedMovements([]); }} title={t('concert_programme_add_title')}
        footer={<>
          <button className="btn btn-secondary" onClick={() => { setAddPieceModal(false); setSelectedPieceId(''); setSelectedMovements([]); }}>{t('btn_cancel')}</button>
          <button className="btn btn-primary" onClick={handleAddPiece} disabled={!selectedPieceId}>{t('btn_add')}</button>
        </>}
      >
        {availablePieces.length === 0 ? <p>{t('concert_programme_all_added')}</p> : (
          <>
          <div className="form-group">
            <label>{t('concert_programme_select')}</label>
            <select value={selectedPieceId} onChange={e => { setSelectedPieceId(e.target.value); setSelectedMovements([]); }}>
              <option value="">{t('concert_programme_choose')}</option>
              {availablePieces.map(p => <option key={p.id} value={p.id}>{p.title} - {p.composer || '?'}</option>)}
            </select>
          </div>
          {/* Movement selection */}
          {selectedPieceId && (() => {
            const piece = allPieces.find(p => p.id === selectedPieceId);
            const mvts = piece?.movements_json || [];
            if (mvts.length === 0) return null;
            return (
              <div className="form-group" style={{ marginTop: 4 }}>
                <label>{t('pieces_movements_select')}</label>
                <div style={{ maxHeight: 200, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 8, padding: 8 }}>
                  {mvts.map((mvt, i) => (
                    <label key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0', cursor: 'pointer', fontSize: 13 }}>
                      <input type="checkbox"
                        checked={selectedMovements.length === 0 || selectedMovements.includes(i)}
                        onChange={e => {
                          if (selectedMovements.length === 0) {
                            // First uncheck: select all except this one
                            setSelectedMovements(mvts.map((_, idx) => idx).filter(idx => idx !== i));
                          } else if (e.target.checked) {
                            const next = [...selectedMovements, i].sort();
                            setSelectedMovements(next.length === mvts.length ? [] : next);
                          } else {
                            setSelectedMovements(selectedMovements.filter(idx => idx !== i));
                          }
                        }}
                      />
                      <span>{mvt}</span>
                    </label>
                  ))}
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                  {selectedMovements.length === 0
                    ? t('pieces_movements_all')
                    : t('pieces_movements_selected', { n: selectedMovements.length })}
                </p>
              </div>
            );
          })()}
          </>
        )}
      </Modal>

      <Modal open={tagModal} onClose={() => setTagModal(false)} title={t('concert_tags_create_title')}
        footer={<>
          <button className="btn btn-secondary" onClick={() => setTagModal(false)}>{t('btn_cancel')}</button>
          <button className="btn btn-primary" onClick={handleCreateTag}>{t('btn_create')}</button>
        </>}
      >
        <div className="form-group"><label>{t('th_name')} *</label><input value={tagForm.name} onChange={e => setTagForm(f => ({ ...f, name: e.target.value }))} placeholder={t('concert_tags_name_hint')} /></div>
        <div className="form-group">
          <label>{t('concert_tags_layer')}</label>
          <select value={tagForm.layer} onChange={e => setTagForm(f => ({ ...f, layer: e.target.value }))}>
            <option value="scope">{t('concert_tags_layer_scope')}</option>
            <option value="group">{t('concert_tags_layer_group')}</option>
          </select>
        </div>
      </Modal>

      <Modal open={addRehearsalModal} onClose={() => { setAddRehearsalModal(false); setEditingRehearsal(null); }}
        title={editingRehearsal ? t('rehearsals_edit_title') : t('rehearsals_add_title')}
        footer={<>
          <button className="btn btn-secondary" onClick={() => { setAddRehearsalModal(false); setEditingRehearsal(null); }}>{t('btn_cancel')}</button>
          <button className="btn btn-primary" onClick={handleCreateRehearsal}>{editingRehearsal ? t('btn_save') : t('btn_create')}</button>
        </>}
      >
        <div className="form-row">
          <div className="form-group">
            <label>{t('th_type')}</label>
            <select value={rehearsalForm.type} onChange={e => setRehearsalForm(f => ({ ...f, type: e.target.value }))}>
              {SESSION_TYPES.map(st => <option key={st.value} value={st.value}>{t(st.key)}</option>)}
            </select>
          </div>
          <div className="form-group"><label>{t('th_date')} *</label><input type="date" value={rehearsalForm.date} onChange={e => setRehearsalForm(f => ({ ...f, date: e.target.value }))} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>{t('rehearsals_start_time')}</label><input type="time" value={rehearsalForm.start_time} onChange={e => setRehearsalForm(f => ({ ...f, start_time: e.target.value }))} /></div>
          <div className="form-group"><label>{t('rehearsals_end_time')}</label><input type="time" value={rehearsalForm.end_time} onChange={e => setRehearsalForm(f => ({ ...f, end_time: e.target.value }))} /></div>
        </div>
        {matrixPieces.length > 0 && (
          <div className="form-group">
            <label>{t('rehearsals_select_pieces')}</label>
            <div style={{ maxHeight: 160, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 8, padding: 8 }}>
              {matrixPieces.map(p => (
                <label key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0', cursor: 'pointer', fontSize: 13 }}>
                  <input type="checkbox"
                    checked={rehearsalForm.piece_ids.length === 0 || rehearsalForm.piece_ids.includes(p.id)}
                    onChange={e => {
                      setRehearsalForm(f => {
                        if (f.piece_ids.length === 0) {
                          return { ...f, piece_ids: matrixPieces.map(x => x.id).filter(x => x !== p.id) };
                        }
                        if (e.target.checked) {
                          const next = [...f.piece_ids, p.id];
                          return { ...f, piece_ids: next.length === matrixPieces.length ? [] : next };
                        }
                        return { ...f, piece_ids: f.piece_ids.filter(x => x !== p.id) };
                      });
                    }} />
                  <span>{p.title}</span>
                </label>
              ))}
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
              {rehearsalForm.piece_ids.length === 0 ? t('rehearsals_all_pieces') : `${rehearsalForm.piece_ids.length} / ${matrixPieces.length}`}
            </p>
          </div>
        )}
        <div className="form-group"><label>{t('th_notes')}</label><textarea rows={2} value={rehearsalForm.notes} onChange={e => setRehearsalForm(f => ({ ...f, notes: e.target.value }))} /></div>
      </Modal>
    </div>
  );
}
