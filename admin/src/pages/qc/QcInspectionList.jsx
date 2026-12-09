// 智能质检管理 · 质检核查管理
// 页面结构：质检统计概览（6 项指标）→ 筛选条（日期范围 / 违规程度 / 员工姓名·所属部门 / 查询 / 导出）→ 命中记录列表
// 交互：点「员工姓名」→ 该员工**全部会话日期**的命中规则清单；点「命中次数」→ 该员工**当日**的命中规则清单；
//       规则清单中点「查看详情」→ 该规则命中的全部原始会话消息，可「返回」规则清单；
//       规则清单底部操作栏支持「撤消质检结果」，撤消后操作栏标记为「已撤消」
import React, { useMemo, useState } from 'react';
import { Icon, Empty } from '../../components/Common.jsx';
import { Modal } from '../../components/Overlay.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import {
  qcRows, QC_DATE_RANGE, getQcStats, getStaffRules, getRuleSessions,
} from '../../data/qcMock.js';

const SEVERITY_OPTIONS = ['严重违规', '中度违规', '轻度违规'];
const SEVERITY_COLOR = { 严重违规: '#DC2626', 中度违规: '#B45309', 轻度违规: '#6B7280' };

const fmtNum = (n) => n.toLocaleString('en-US');

// ---------- 日期范围选择（原型内自实现，无三方依赖） ----------
function DateRangePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const label = value.start || value.end
    ? `${value.start || '开始'} ~ ${value.end || '结束'}`
    : '日期范围';

  const openPanel = () => { setDraft(value); setOpen(true); };
  const apply = () => { onChange(draft); setOpen(false); };
  const clear = () => { const empty = { start: '', end: '' }; setDraft(empty); onChange(empty); setOpen(false); };

  return (
    <div style={{ position: 'relative' }}>
      <div
        onClick={openPanel}
        style={{
          width: 200, height: 32, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 8,
          padding: '0 10px', border: '1px solid #E5E7EB', borderRadius: 4, background: '#fff',
          cursor: 'pointer', fontSize: 13, color: value.start || value.end ? '#1F2937' : '#9CA3AF',
        }}
      >
        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" style={{ flex: '0 0 15px' }}>
          <rect x="3" y="5" width="18" height="16" rx="2" stroke="#9CA3AF" strokeWidth="1.6" />
          <path d="M3 10h18M8 3v4M16 3v4" stroke="#9CA3AF" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>

      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 900 }} onClick={() => setOpen(false)} />
          <div style={{
            position: 'absolute', top: 38, left: 0, zIndex: 901, width: 280, background: '#fff',
            border: '1px solid #E5E7EB', borderRadius: 8, boxShadow: '0 8px 24px rgba(16,24,40,0.12)', padding: 14,
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: '#6B7280', width: 34 }}>开始</span>
                <input
                  type="date"
                  className="input"
                  value={draft.start}
                  onChange={(e) => setDraft({ ...draft, start: e.target.value })}
                  style={{ flex: 1 }}
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: '#6B7280', width: 34 }}>结束</span>
                <input
                  type="date"
                  className="input"
                  value={draft.end}
                  onChange={(e) => setDraft({ ...draft, end: e.target.value })}
                  style={{ flex: 1 }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button className="btn btn-default" style={{ height: 28 }} onClick={clear}>清空</button>
              <button className="btn btn-primary" style={{ height: 28 }} onClick={apply}>确定</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ---------- 分页条（与设计稿一致：共 N 条数据 / 页码 / 每页条数 / 跳至第 N 页） ----------
function QcPager({ page, pageSize, total, onChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safe = Math.min(page, totalPages);

  const pages = useMemo(() => {
    const list = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) list.push(i);
      return list;
    }
    const windowStart = Math.min(Math.max(1, safe - 2), totalPages - 4);
    for (let i = windowStart; i < windowStart + 5; i++) list.push(i);
    if (windowStart + 5 < totalPages) list.push('…', totalPages);
    return list;
  }, [safe, totalPages]);

  const jump = (v) => {
    const n = Number(v);
    if (!n || Number.isNaN(n)) return;
    onChange(Math.min(Math.max(1, Math.trunc(n)), totalPages));
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, padding: '14px 4px 2px', fontSize: 12.5, color: '#6B7280' }}>
      <span style={{ marginRight: 4 }}>共 {fmtNum(total)} 条数据</span>
      <button className="page-btn" disabled={safe === 1} onClick={() => onChange(safe - 1)} style={pagerBtn(safe === 1)}>‹</button>
      {pages.map((p, i) => (
        typeof p === 'number' ? (
          <button
            key={i}
            className="page-btn"
            onClick={() => onChange(p)}
            style={{
              ...pagerBtn(false),
              ...(p === safe ? { background: '#E89E57', borderColor: '#E89E57', color: '#fff', fontWeight: 600 } : {}),
            }}
          >{p}</button>
        ) : (
          <span key={i} style={{ width: 22, textAlign: 'center', color: '#9CA3AF' }}>…</span>
        )
      ))}
      <button className="page-btn" disabled={safe === totalPages} onClick={() => onChange(safe + 1)} style={pagerBtn(safe === totalPages)}>›</button>
      <select
        className="select"
        value={pageSize}
        onChange={(e) => onChange(1, Number(e.target.value))}
        style={{ width: 96, height: 28, fontSize: 12.5 }}
      >
        <option value={10}>10 条/页</option>
        <option value={20}>20 条/页</option>
        <option value={50}>50 条/页</option>
      </select>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        跳至
        <input
          className="input"
          defaultValue=""
          onKeyDown={(e) => { if (e.key === 'Enter') { jump(e.currentTarget.value); e.currentTarget.value = ''; } }}
          onBlur={(e) => { if (e.target.value) { jump(e.target.value); e.target.value = ''; } }}
          style={{ width: 52, height: 28, textAlign: 'center' }}
        />
        页
      </span>
    </div>
  );
}

function pagerBtn(disabled) {
  return {
    width: 28, height: 28, border: '1px solid #E5E7EB', borderRadius: 4, background: '#fff',
    color: disabled ? '#D1D5DB' : '#4B5563', cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 12,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  };
}

// ---------- 页面 ----------
export function QcInspectionList() {
  const toast = useToast();
  const stats = useMemo(() => getQcStats(), []);

  const [range, setRange] = useState({ start: '', end: '' });
  const [severity, setSeverity] = useState('');
  const [keyword, setKeyword] = useState('');
  const [applied, setApplied] = useState({ range: { start: '', end: '' }, severity: '', keyword: '' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // 规则明细弹窗：scope='all' 表示该员工全部会话日期（点姓名），scope='day' 表示当日（点命中次数）
  const [detail, setDetail] = useState(null); // { staffName, dept, date, scope }
  const [rulePage, setRulePage] = useState(1);
  const [rulePageSize, setRulePageSize] = useState(20);
  // 原始会话弹窗：{ ruleId, ruleName, date }
  const [session, setSession] = useState(null);
  const [sessionPage, setSessionPage] = useState(1);
  const [sessionPageSize, setSessionPageSize] = useState(20);
  // 已撤消的质检结果：按「员工 + 会话日期口径」记录（原型内保存在内存中）
  const [revokedKeys, setRevokedKeys] = useState({});

  const doSearch = () => {
    setApplied({ range, severity, keyword: keyword.trim() });
    setPage(1);
  };
  const resetAll = () => {
    const empty = { start: '', end: '' };
    setRange(empty); setSeverity(''); setKeyword('');
    setApplied({ range: empty, severity: '', keyword: '' });
    setPage(1);
  };

  const filtered = useMemo(() => {
    const k = applied.keyword.toLowerCase();
    return qcRows.filter((r) => {
      if (applied.range.start && r.date < applied.range.start) return false;
      if (applied.range.end && r.date > applied.range.end) return false;
      if (applied.severity && r.severity !== applied.severity) return false;
      if (k && !(r.staffName.toLowerCase().includes(k) || r.dept.toLowerCase().includes(k))) return false;
      return true;
    });
  }, [applied]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const onPageChange = (p, size) => {
    if (size) { setPageSize(size); setPage(1); return; }
    setPage(p);
  };

  // 导出当前筛选结果（原型：前端生成 CSV）
  const exportCsv = () => {
    const header = ['员工', '会话日期', '所属部门', '质检方案', '命中次数', '违规程度', '质检时间'];
    const lines = filtered.map((r) => [r.staffName, r.date, r.dept, r.scheme, r.hits, r.severity, r.checkTime]);
    const csv = '\ufeff' + [header, ...lines].map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `质检核查记录_${filtered.length}条.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${fmtNum(filtered.length)} 条质检核查记录`);
  };

  const openByStaff = (row) => {
    setDetail({ staffName: row.staffName, dept: row.dept, date: '', scope: 'all' });
    setRulePage(1);
    setSession(null);
  };
  const openByHits = (row) => {
    setDetail({ staffName: row.staffName, dept: row.dept, date: row.date, scope: 'day' });
    setRulePage(1);
    setSession(null);
  };

  const detailData = useMemo(
    () => (detail ? getStaffRules(detail.staffName, detail.scope === 'day' ? detail.date : '') : null),
    [detail],
  );
  const ruleRows = detailData ? detailData.rules : [];
  const pagedRules = ruleRows.slice((rulePage - 1) * rulePageSize, rulePage * rulePageSize);

  const sessions = useMemo(
    () => (session && detail
      ? getRuleSessions(detail.staffName, session.ruleId, detail.scope === 'day' ? detail.date : '')
      : []),
    [session, detail],
  );
  const pagedSessions = sessions.slice((sessionPage - 1) * sessionPageSize, sessionPage * sessionPageSize);

  const closeDetail = () => { setDetail(null); setSession(null); };

  // 当前详情对应的结果唯一键（员工 + 全部日期 / 当日）
  const detailKey = detail ? `${detail.staffName}|${detail.scope === 'day' ? detail.date : ''}` : '';
  const isRevoked = !!revokedKeys[detailKey];
  const revokeResult = () => {
    setRevokedKeys((m) => ({ ...m, [detailKey]: true }));
    toast.success('已撤消该质检结果');
  };

  return (
    <div className="fade-enter">
      <div className="page-body">
        <div className="page-header">
          <div>
            <h1 className="page-title">质检核查管理</h1>
            <div className="page-desc">
              汇总各处室（营业部）会话质检命中情况，支持按会话日期、违规程度与员工/部门筛选核查；点员工姓名可查看该员工全部命中规则，点命中次数可查看当日命中规则，并可下钻到命中的原始会话消息。
            </div>
          </div>
        </div>

        {/* 质检统计概览 */}
        <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 8, overflow: 'hidden', marginBottom: 16 }}>
          <div style={{ padding: '13px 20px', fontSize: 13, fontWeight: 600, color: '#1F2937', borderBottom: '1px solid #F2F4F7' }}>
            质检统计概览
          </div>
          <div style={{ background: '#F8F9FB', display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', padding: '18px 8px' }}>
            {[
              { label: '昨日命中员工数', value: stats.yStaff },
              { label: '昨日命中部门数', value: stats.yDept },
              { label: '昨日命中次数', value: stats.yHits },
              { label: '累计命中员工数', value: stats.tStaff },
              { label: '累计命中部门数', value: stats.tDept },
              { label: '累计命中次数', value: stats.tHits },
            ].map((s) => (
              <div key={s.label} style={{ padding: '0 18px' }}>
                <div style={{ fontSize: 12.5, color: '#6B7280', marginBottom: 8 }}>{s.label}</div>
                <div style={{ fontSize: 22, fontWeight: 600, color: '#1F2937', lineHeight: 1.2 }}>{fmtNum(s.value)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 筛选条 */}
        <div className="filter-bar" style={{ alignItems: 'center' }}>
          <DateRangePicker value={range} onChange={(v) => setRange(v)} />
          <select
            className="select"
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            style={{ width: 150 }}
          >
            <option value="">违规程度</option>
            {SEVERITY_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input
            className="input"
            placeholder="员工姓名/所属部门"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') doSearch(); }}
            style={{ width: 220 }}
          />
          <button className="btn btn-default" onClick={doSearch}>查询</button>
          {(applied.keyword || applied.severity || applied.range.start || applied.range.end) && (
            <button className="btn btn-text" onClick={resetAll} style={{ color: '#6B7280' }}>重置</button>
          )}
          <button className="btn btn-default" style={{ marginLeft: 'auto' }} onClick={exportCsv}>导出</button>
        </div>

        {/* 列表 */}
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th width={110}>员工</th>
                <th width={130}>会话日期</th>
                <th width={130}>所属部门</th>
                <th width={230}>质检方案</th>
                <th width={110}>命中次数</th>
                <th width={120}>违规程度</th>
                <th>质检时间</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((r) => (
                <tr key={r.id}>
                  <td>
                    <span
                      className="qc-link"
                      onClick={() => openByStaff(r)}
                      title="查看该员工全部命中规则"
                      style={{ color: '#1677FF', cursor: 'pointer' }}
                    >{r.staffName}</span>
                  </td>
                  <td style={{ color: '#4B5563' }}>{r.date}</td>
                  <td style={{ color: '#4B5563' }}>{r.dept}</td>
                  <td style={{ color: '#4B5563' }}>{r.scheme}</td>
                  <td>
                    <span
                      onClick={() => openByHits(r)}
                      title="查看该员工当日命中规则"
                      style={{ color: '#1677FF', cursor: 'pointer' }}
                    >{r.hits}</span>
                  </td>
                  <td style={{ color: '#4B5563' }}>{r.severity}</td>
                  <td style={{ color: '#4B5563' }}>{r.checkTime}</td>
                </tr>
              ))}
              {paged.length === 0 && (
                <tr>
                  <td colSpan={7}><Empty icon="🧭" tip="没有符合条件的质检记录" /></td>
                </tr>
              )}
            </tbody>
          </table>
          <QcPager page={page} pageSize={pageSize} total={filtered.length} onChange={onPageChange} />
        </div>
      </div>

      {/* 弹窗：规则明细 / 原始会话（同一弹窗内两级切换） */}
      {detail && !session && (
        <Modal open title="质检结果详情" width={1000} onClose={closeDetail}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 48, padding: '2px 4px 16px', flexWrap: 'wrap' }}>
            <HeadItem label="员工" value={detail.staffName} />
            <HeadItem label="命中规则数" value={detailData.ruleCount} />
            <HeadItem label="累计命中次数" value={detailData.totalHits} />
            <HeadItem
              label="会话日期"
              value={detail.scope === 'day' ? detail.date : `全部（${QC_DATE_RANGE.start} 至 ${QC_DATE_RANGE.end}）`}
            />
          </div>
          <div style={{ border: '1px solid #F2F4F7', borderRadius: 8, overflow: 'auto', maxHeight: 400 }}>
            <table className="table" style={{ background: '#FBFCFD' }}>
              <thead>
                <tr>
                  <th width={110}>规则ID</th>
                  <th>规则名称</th>
                  <th width={160}>规则类型</th>
                  <th width={110}>命中次数</th>
                  <th width={120}>违规程度</th>
                  <th width={110}>操作</th>
                </tr>
              </thead>
              <tbody>
                {pagedRules.map((r) => (
                  <tr key={r.id}>
                    <td style={{ color: '#6B7280' }}>{r.id}</td>
                    <td style={{ color: '#B87136' }}>{r.name}</td>
                    <td style={{ color: '#4B5563' }}>{r.type}</td>
                    <td style={{ color: '#4B5563' }}>{r.hits}</td>
                    <td style={{ color: '#4B5563' }}>{r.severity}</td>
                    <td>
                      <span
                        className="link"
                        onClick={() => { setSession({ ruleId: r.id, ruleName: r.name }); setSessionPage(1); }}
                      >查看详情</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <QcPager
            page={rulePage}
            pageSize={rulePageSize}
            total={ruleRows.length}
            onChange={(p, size) => { if (size) { setRulePageSize(size); setRulePage(1); return; } setRulePage(p); }}
          />

          {/* 操作栏：撤消质检结果 */}
          <div
            style={{
              marginTop: 16, paddingTop: 14, borderTop: '1px solid #F2F4F7',
              display: 'flex', alignItems: 'center', gap: 12,
            }}
          >
            <span style={{ fontSize: 13, color: '#6B7280' }}>操作</span>
            {isRevoked ? (
              <span
                className="qc-revoked"
                style={{
                  marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6,
                  height: 26, padding: '0 12px', borderRadius: 13,
                  background: '#F3F4F6', color: '#6B7280', fontSize: 12.5,
                }}
              >
                <Icon name="check" size={12} color="#9CA3AF" />
                已撤消
              </span>
            ) : (
              <button
                className="btn btn-default"
                onClick={revokeResult}
                style={{ marginLeft: 'auto', color: '#DC2626', borderColor: '#FCA5A5' }}
              >
                撤消质检结果
              </button>
            )}
          </div>
        </Modal>
      )}

      {detail && session && (
        <Modal open title="质检结果详情" width={1000} onClose={closeDetail}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 48, padding: '2px 4px 16px' }}>
            <HeadItem label="员工" value={detail.staffName} />
            <HeadItem label="命中规则" value={session.ruleName} />
            <span
              onClick={() => setSession(null)}
              style={{
                marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4,
                cursor: 'pointer', color: '#4B5563', fontSize: 13,
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#E89E57'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#4B5563'; }}
            >
              <Icon name="chevronRight" size={12} style={{ transform: 'rotate(180deg)' }} />
              返回
            </span>
          </div>
          <div style={{ border: '1px solid #F2F4F7', borderRadius: 8, overflow: 'auto', maxHeight: 420 }}>
            <table className="table" style={{ background: '#FBFCFD' }}>
              <thead>
                <tr>
                  <th width={180}>会话时间</th>
                  <th>会话内容</th>
                </tr>
              </thead>
              <tbody>
                {pagedSessions.map((s) => (
                  <tr key={s.id}>
                    <td style={{ color: '#4B5563', verticalAlign: 'top' }}>{s.time}</td>
                    <td style={{ color: '#4B5563', lineHeight: 1.9 }}>{s.content}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <QcPager
            page={sessionPage}
            pageSize={sessionPageSize}
            total={sessions.length}
            onChange={(p, size) => { if (size) { setSessionPageSize(size); setSessionPage(1); return; } setSessionPage(p); }}
          />
        </Modal>
      )}
    </div>
  );
}

function HeadItem({ label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
      <span style={{ color: '#6B7280' }}>{label}：</span>
      <span style={{ color: '#1F2937' }}>{value}</span>
    </div>
  );
}
