// 伴随助理统计分析（Buddy运营看板之下同级的看板页）
// 顶部：时间范围筛选（今日/昨日/近7日/近30日/累计/自定义）+ 导出报表 + 标题 + 页签（整体概览 / 财客&基客-会话辅助 / 托管-会话辅助 / 数金-质检 / 金投-质检）
// 整体概览：5 个 KPI 卡片（悬停 ⓘ 展示计算口径）→ 气泡访问 PV/UV 趋势 + 触发→采纳转化链路趋势 → 各领域使用情况对比 → 各领域伴随触发量占比
// 财客&基客-会话辅助：4 个 KPI 卡片 → 5 个伴随场景卡片 → 场景触发 VS 采纳 + 伴随触发趋势 → 场景伴随详细数据
// 托管-会话辅助：4 个 KPI 卡片 → 5 个伴随应用（客户安抚/知识问答/进度查询/菜单伴随/文档伴随）→ 触发 VS 采纳 + 伴随触发趋势 → 详细数据
// 数金-质检 / 金投-质检：仅质检伴随应用「合规质检」，保留卡片与相关统计（触发/采纳/采纳率/环比）
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useToast } from '../../contexts/ToastContext.jsx';
import {
  TIME_RANGES, BOARD_TABS, KPI_TIPS, fmtNum, buildSessionBoard, getBoardDateRange,
} from '../../data/sessionBoardMock.js';

// ---------- 设计稿配色 ----------
const C = {
  blue: '#0065F4',
  blueDot: '#0093FF',
  green: '#00A76D',
  orange: '#F68C00',
  purple: '#8030E0',
  teal: '#00ABA9',
  red: '#F41444',
  lineBlue: '#406CFF',
  text: '#1F2937',
  text2: '#4B5563',
  text3: '#6B7280',
  text4: '#9CA3AF',
  border: '#EEF0F3',
  cardLine: '#F0F1F4',
  pageBg: '#F6F7F9',
  track: '#EDF0F5',
};

const cardStyle = {
  background: '#fff',
  border: `1px solid ${C.border}`,
  borderRadius: 10,
};

// ---------- 指标口径提示（ⓘ 悬停） ----------
function MetricTip({ tip }) {
  const [pos, setPos] = useState(null);
  const ref = useRef(null);

  const show = () => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const half = 138;
    const left = Math.min(Math.max(r.left + r.width / 2, half + 8), window.innerWidth - half - 8);
    const above = r.top > 240;
    setPos({ left, above, anchor: above ? window.innerHeight - r.top + 12 : r.bottom + 12 });
  };

  const box = (
    <span
      ref={ref}
      onMouseEnter={show}
      onMouseLeave={() => setPos(null)}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 14, height: 14, borderRadius: '50%', border: '1px solid #A8B0BD',
        color: '#8B95A5', fontSize: 9, fontWeight: 600, fontStyle: 'italic',
        cursor: 'help', lineHeight: 1, flexShrink: 0, marginLeft: 5,
      }}
    >
      i
      {pos && createPortal(
        <span
          onMouseEnter={show}
          onMouseLeave={() => setPos(null)}
          style={{
            position: 'fixed', left: pos.left, width: 276, transform: 'translateX(-50%)',
            ...(pos.above ? { bottom: pos.anchor } : { top: pos.anchor }),
            zIndex: 9999, background: '#fff', borderRadius: 8,
            boxShadow: '0 6px 26px rgba(15, 23, 42, 0.16), 0 1px 4px rgba(15, 23, 42, 0.08)',
            padding: '16px 18px 15px', textAlign: 'left', cursor: 'default',
            boxSizing: 'border-box',
          }}
        >
          <span style={{ display: 'block', fontSize: 15, fontWeight: 700, color: C.text }}>
            {tip.title}
          </span>
          <span style={{ display: 'block', marginTop: 10, fontSize: 13, fontWeight: 600, color: C.blue }}>
            计算口径
          </span>
          <span style={{ display: 'block', marginTop: 5, fontSize: 13, lineHeight: 1.8, color: C.text2 }}>
            {tip.scope}
          </span>
          <span style={{ display: 'block', marginTop: 10, fontSize: 13, fontWeight: 600, color: C.text2 }}>
            统计范围
          </span>
          <span style={{ display: 'block', marginTop: 5, fontSize: 13, lineHeight: 1.8, color: C.text3 }}>
            {tip.range}
          </span>
          {/* 指向 ⓘ 的小三角 */}
          <span style={{
            position: 'absolute', left: '50%', width: 10, height: 10, background: '#fff',
            transform: 'translateX(-50%) rotate(45deg)',
            ...(pos.above ? { bottom: -5 } : { top: -5 }),
            boxShadow: pos.above ? '2px 2px 4px rgba(15,23,42,0.06)' : '-2px -2px 4px rgba(15,23,42,0.05)',
          }} />
        </span>,
        document.body
      )}
    </span>
  );
  return box;
}

// ---------- KPI 卡片 ----------
function KpiCard({ label, value, unit, color, delta, tip }) {
  const deltaColor = delta ? (delta.dir === 'down' ? C.green : C.red) : null;
  return (
    <div style={{ ...cardStyle, padding: '16px 20px 18px', minHeight: 96, boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', fontSize: 13, color: C.text3 }}>
        <span>{label}</span>
        {tip && <MetricTip tip={tip} />}
      </div>
      <div style={{ marginTop: 9, display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 27, fontWeight: 700, color, lineHeight: 1.1, letterSpacing: '-0.3px' }}>
          {value}
        </span>
        {unit && <span style={{ fontSize: 13, color, marginLeft: 1 }}>{unit}</span>}
        {delta && (
          <span style={{ fontSize: 12.5, fontWeight: 500, color: deltaColor, display: 'inline-flex', alignItems: 'center', gap: 2 }}>
            <span style={{ fontSize: 11.5, lineHeight: 1 }}>{delta.dir === 'down' ? '↘' : '↗'}</span>
            {delta.text}
          </span>
        )}
      </div>
    </div>
  );
}

// ---------- 自研平滑折线图（SVG，零依赖） ----------
function smoothPath(pts) {
  if (!pts.length) return '';
  if (pts.length === 1) return `M${pts[0][0]},${pts[0][1]}`;
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

const fmtTick = (v) => (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-US') : String(v));

function SmoothChart({
  labels = [], series = [], leftTicks = [0, 1], rightTicks = null, height = 232, rightPct = false,
}) {
  const W = 560;
  const H = height;
  const hasRight = Array.isArray(rightTicks) && rightTicks.length > 0;
  const PAD = { top: 12, right: hasRight ? 46 : 12, bottom: 24, left: 42 };
  const iw = W - PAD.left - PAD.right;
  const ih = H - PAD.top - PAD.bottom;
  const n = Math.max(series[0]?.data.length || 0, 2);
  const leftMax = Math.max(...leftTicks, 1e-6);
  const rightMax = hasRight ? Math.max(...rightTicks, 1e-6) : 1;

  const xAt = (i) => PAD.left + (i / (n - 1)) * iw;
  const yLeft = (v) => PAD.top + ih - (v / leftMax) * ih;
  const yRight = (v) => PAD.top + ih - (v / rightMax) * ih;

  const labelMap = new Map(labels.map((l) => [l.index, l.text]));

  return (
    <div style={{ width: '100%' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} preserveAspectRatio="none">
        {/* 横向网格 + 左轴刻度 */}
        {leftTicks.map((tv, i) => (
          <g key={`ly${i}`}>
            <line
              x1={PAD.left} x2={W - PAD.right} y1={yLeft(tv)} y2={yLeft(tv)}
              stroke={i === 0 ? '#E9ECF1' : '#F1F3F6'}
              strokeWidth="1"
              strokeDasharray={i === 0 ? '' : '3 4'}
            />
            <text x={PAD.left - 8} y={yLeft(tv) + 3.5} textAnchor="end" fontSize="10.5" fill="#9CA3AF">
              {fmtTick(tv)}
            </text>
          </g>
        ))}

        {/* 右轴刻度 */}
        {hasRight && rightTicks.map((tv, i) => (
          <text
            key={`ry${i}`} x={W - PAD.right + 8} y={yRight(tv) + 3.5}
            textAnchor="start" fontSize="10.5" fill="#9CA3AF"
          >
            {rightPct ? `${tv}%` : fmtTick(tv)}
          </text>
        ))}

        {/* 纵向网格 + x 轴标签 */}
        {labels.map((l, i) => (
          <g key={`x${i}`}>
            <line
              x1={xAt(l.index)} x2={xAt(l.index)} y1={PAD.top} y2={PAD.top + ih}
              stroke="#F2F4F7" strokeWidth="1" strokeDasharray="3 4"
            />
            <text x={xAt(l.index)} y={H - 6} textAnchor="middle" fontSize="10.5" fill="#9CA3AF">
              {labelMap.get(l.index)}
            </text>
          </g>
        ))}

        {/* 折线（平滑） */}
        {series.map((s) => {
          const yMap = s.axis === 'right' ? yRight : yLeft;
          const pts = s.data.map((v, i) => [xAt(i), yMap(v)]);
          return (
            <path
              key={s.name}
              d={smoothPath(pts)}
              fill="none"
              stroke={s.color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
      </svg>

      {/* 图例 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '8px 26px', marginTop: 8 }}>
        {series.map((s) => (
          <span key={s.name} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: C.text3 }}>
            <svg width="22" height="8" viewBox="0 0 22 8" style={{ display: 'block' }}>
              <line x1="0" y1="4" x2="22" y2="4" stroke={s.color} strokeWidth="2" />
              <circle cx="11" cy="4" r="3" fill="#fff" stroke={s.color} strokeWidth="1.6" />
            </svg>
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

// ---------- 小圆点 ----------
function Dot({ color }) {
  return <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, display: 'inline-block', flexShrink: 0 }} />;
}

// ---------- 场景卡片（财客&基客页签） ----------
function MiniBox({ label, value, accent }) {
  return (
    <div style={{
      flex: 1, minWidth: 0, borderRadius: 6, padding: '9px 4px 10px', textAlign: 'center',
      background: accent ? '#FFF3E6' : '#F6F8FB',
    }}>
      <div style={{ fontSize: 12, color: accent ? '#9A7A56' : C.text3, lineHeight: 1.2 }}>{label}</div>
      <div style={{
        marginTop: 6, fontSize: 16, fontWeight: 700, lineHeight: 1.2,
        color: accent ? C.orange : C.text,
      }}>
        {value}
      </div>
    </div>
  );
}

function ScenarioCard({ s }) {
  return (
    <div style={{ ...cardStyle, padding: '14px 16px 12px', minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Dot color={s.color} />
        <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{s.name}</span>
        <span style={{ marginLeft: 'auto', fontSize: 12, color: s.hasRate ? (s.deltaUp ? C.red : C.green) : '#C2C7D0' }}>
          {s.hasRate ? s.delta : '—'}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <MiniBox label="触发" value={String(s.trigger)} />
        <MiniBox label="采纳" value={String(s.adopt)} />
        <MiniBox label="采纳率" value={s.rateText} accent />
      </div>
      <div style={{ marginTop: 12, height: 4, borderRadius: 2, background: C.track }} />
    </div>
  );
}

// ---------- 专题场景统计卡片（页面底部独立主题维度） ----------
function TopicCard({ t }) {
  const metrics = [
    { label: 'UV', value: fmtNum(t.uv), color: C.blue },
    { label: 'PV', value: fmtNum(t.pv), color: C.green },
  ];
  return (
    <div style={{ ...cardStyle, padding: '16px 18px 18px', minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Dot color={t.color} />
        <span style={{ fontSize: 13.5, fontWeight: 600, color: C.text }}>{t.name}</span>
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
        {metrics.map((m) => (
          <div
            key={m.label}
            style={{
              flex: 1, minWidth: 0, borderRadius: 6, padding: '10px 12px 11px',
              background: '#F6F8FB',
            }}
          >
            <div style={{ fontSize: 12, color: C.text3, lineHeight: 1.2 }}>{m.label}</div>
            <div style={{ marginTop: 6, fontSize: 20, fontWeight: 700, color: m.color, lineHeight: 1.2 }}>
              {m.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- 页面 ----------
export function SessionAssistBoard() {
  const toast = useToast();
  const [rangeKey, setRangeKey] = useState('30d');
  const [custom, setCustom] = useState(() => {
    const r = getBoardDateRange('30d');
    return { start: r.start, end: r.end };
  });
  const [tab, setTab] = useState('overview');
  const [showTop, setShowTop] = useState(false);

  const data = useMemo(() => buildSessionBoard(rangeKey, custom), [rangeKey, custom]);
  const rangeLabel = TIME_RANGES.find((r) => r.key === rangeKey)?.label || '近30日';
  const rangeDateText = getBoardDateRange(rangeKey, custom).text;

  // 顶部「回到顶部」浮钮（滚动容器为 Layout 的 main）
  useEffect(() => {
    const main = document.querySelector('main');
    if (!main) return undefined;
    const onScroll = () => setShowTop(main.scrollTop > 240);
    onScroll();
    main.addEventListener('scroll', onScroll, { passive: true });
    return () => main.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTop = () => {
    const main = document.querySelector('main');
    main?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tabLabel = BOARD_TABS.find((t) => t.key === tab)?.label || '整体概览';

  const exportReport = () => {
    let header; let rows; let name;
    if (tab === 'overview') {
      name = '整体概览';
      header = ['渠道', '气泡PV', '气泡UV', '触发数', '采纳数', '采纳率'];
      rows = data.domainUsage.map((d) => [d.name, d.pv, d.uv, d.trigger, d.adopt, d.rate]);
    } else if (tab === 'shujinQc' || tab === 'jintouQc') {
      const d = data.qc[tab];
      name = tabLabel;
      header = ['伴随场景', '触发数', '采纳数', '采纳率', '环比', '触发占比'];
      rows = d.scenarios.map((s) => [
        s.name, s.trigger, s.adopt, s.rateText, s.delta, `${s.sharePct.toFixed(1)}%`,
      ]);
    } else {
      const d = tab === 'hosted' ? data.hosted : data.customer;
      const colName = tab === 'hosted' ? '伴随应用' : '伴随场景';
      name = tabLabel;
      header = [colName, '触发数', '采纳数', '采纳率', '环比', '触发占比'];
      rows = d.scenarios.map((s) => [
        s.name, s.trigger, s.adopt, s.rateText, s.delta, `${s.sharePct.toFixed(1)}%`,
      ]);
    }
    const csv = '\ufeff' + [header, ...rows]
      .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `伴随助理统计分析_${name}_${rangeLabel}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`已导出报表：${name}（${rangeLabel}）`);
  };

  // ---- 整体概览 KPI ----
  const kpiList = [
    { label: '气泡访问PV', value: data.kpis.pvText, color: C.blue, delta: data.kpis.pvDelta, tip: KPI_TIPS.pv },
    { label: '气泡访问UV', value: data.kpis.uvText, color: C.green, delta: data.kpis.uvDelta, tip: KPI_TIPS.uv },
    { label: '伴随触发数', value: data.kpis.triggerText, color: C.orange, delta: data.kpis.triggerDelta, tip: KPI_TIPS.trigger },
    { label: '伴随采纳数', value: data.kpis.adoptText, color: C.purple, delta: data.kpis.adoptDelta, tip: KPI_TIPS.adopt },
    { label: '伴随采纳率', value: data.kpis.rateText, color: C.teal, delta: data.kpis.rateDelta, tip: KPI_TIPS.rate },
  ];

  // ---- 质检页签（数金-质检 / 金投-质检）：仅质检伴随应用「合规质检」的卡片与相关统计 ----
  const renderQcTab = (d) => {
    const s = d.scenarios[0];
    return (
      <>
        {/* 合规质检卡片（触发 / 采纳 / 采纳率） */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 14 }}>
          <ScenarioCard s={s} />
        </div>

        {/* 场景触发 VS 采纳 */}
        <div style={{ ...cardStyle, padding: '16px 20px 8px', marginTop: 16 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text2 }}>{tabLabel} — 场景触发 VS 采纳</div>
          <div style={{ marginTop: 14 }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Dot color={s.color} />
                <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{s.name}</span>
                <span style={{ marginLeft: 'auto', fontSize: 12.5, color: s.hasRate ? C.orange : C.text4 }}>{s.hasRate ? s.rateText : '--'}</span>
              </div>
              {[['触发', s.trigger], ['采纳', s.adopt]].map(([lb, val]) => (
                <div key={lb} style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 9 }}>
                  <span style={{ width: 28, fontSize: 12, color: C.text3, flexShrink: 0 }}>{lb}</span>
                  <div style={{ flex: 1, height: 10, borderRadius: 5, background: C.track, overflow: 'hidden' }}>
                    {val > 0 && (
                      <div style={{
                        width: `${Math.max(4, Math.round((val / d.maxTrigger) * 100))}%`,
                        height: '100%', borderRadius: 5, background: s.color,
                      }} />
                    )}
                  </div>
                  <span style={{ width: 42, textAlign: 'right', fontSize: 12.5, color: C.text2, flexShrink: 0 }}>{fmtNum(val)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 场景伴随详细数据 */}
        <div style={{ ...cardStyle, padding: '18px 22px 10px', marginTop: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.text2, marginBottom: 10 }}>场景伴随详细数据</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.cardLine}` }}>
                <th style={{ textAlign: 'left', padding: '11px 12px', fontWeight: 500, color: C.text2, width: '24%' }}>伴随场景</th>
                {['触发数', '采纳数', '采纳率', '环比', '触发占比'].map((h) => (
                  <th key={h} style={{ textAlign: 'center', padding: '11px 12px', fontWeight: 500, color: C.text2 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #F4F5F7' }}>
                <td style={{ padding: '15px 12px', color: C.text2 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                    <Dot color={s.color} />{s.name}
                  </span>
                </td>
                <td style={{ padding: '15px 12px', textAlign: 'center', color: C.text2 }}>{fmtNum(s.trigger)}</td>
                <td style={{ padding: '15px 12px', textAlign: 'center', color: C.text2 }}>{fmtNum(s.adopt)}</td>
                <td style={{ padding: '15px 12px', textAlign: 'center', color: C.orange }}>{s.rateText}</td>
                <td style={{ padding: '15px 12px', textAlign: 'center', color: s.hasRate ? (s.deltaUp ? C.red : C.green) : '#C2C7D0' }}>{s.delta}</td>
                <td style={{ padding: '15px 12px', textAlign: 'center', color: C.text2 }}>{s.sharePct.toFixed(1)}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </>
    );
  };

  // ---- 场景页签（财客&基客 / 托管）区块渲染 ----
  const renderScenarioTab = (d, isHosted) => {
    const kpiList2 = [
      { label: '伴随触发总数', value: d.kpis.triggerText, color: C.blueDot, delta: d.kpis.triggerDelta },
      { label: '伴随采纳总数', value: d.kpis.adoptText, color: C.green, delta: d.kpis.adoptDelta },
      { label: '整体采纳率', value: d.kpis.rateText, color: C.teal, delta: d.kpis.rateDelta, tip: KPI_TIPS.overallRate },
      { label: d.activeLabel, value: d.kpis.activeText, unit: '个', color: C.purple, delta: d.kpis.activeDelta },
    ];
    const colName = isHosted ? '伴随应用' : '伴随场景';
    return (
      <>
        {/* 4 个 KPI */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14 }}>
          {kpiList2.map((k) => <KpiCard key={k.label} {...k} />)}
        </div>

        {/* 5 个场景卡片 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 14, marginTop: 14 }}>
          {d.scenarios.map((s) => <ScenarioCard key={s.key} s={s} />)}
        </div>

        {/* 场景触发 VS 采纳 + 伴随触发趋势 */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: 14, marginTop: 16 }}>
          <div style={{ ...cardStyle, padding: '16px 20px 8px' }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text2 }}>{tabLabel} — 场景触发 VS 采纳</div>
            <div style={{ marginTop: 14 }}>
              {d.scenarios.map((s) => (
                <div key={s.key} style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Dot color={s.color} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{s.name}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 12.5, color: s.hasRate ? C.orange : C.text4 }}>{s.hasRate ? s.rateText : '--'}</span>
                  </div>
                  {[['触发', s.trigger], ['采纳', s.adopt]].map(([lb, val]) => (
                    <div key={lb} style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 9 }}>
                      <span style={{ width: 28, fontSize: 12, color: C.text3, flexShrink: 0 }}>{lb}</span>
                      <div style={{ flex: 1, height: 10, borderRadius: 5, background: C.track, overflow: 'hidden' }}>
                        {val > 0 && (
                          <div style={{
                            width: `${Math.max(4, Math.round((val / d.maxTrigger) * 100))}%`,
                            height: '100%', borderRadius: 5, background: s.color,
                          }} />
                        )}
                      </div>
                      <span style={{ width: 42, textAlign: 'right', fontSize: 12.5, color: C.text2, flexShrink: 0 }}>{fmtNum(val)}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...cardStyle, padding: '16px 20px 14px' }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text2 }}>伴随触发趋势 — 各场景</div>
            <div style={{ marginTop: 8 }}>
              <SmoothChart
                labels={data.labels}
                leftTicks={d.chartTicks}
                height={304}
                series={d.scenarios.map((s, i) => ({ name: s.name, data: d.trigSeries[i], color: s.color }))}
              />
            </div>
          </div>
        </div>

        {/* 场景伴随详细数据 */}
        <div style={{ ...cardStyle, padding: '18px 22px 10px', marginTop: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.text2, marginBottom: 10 }}>场景伴随详细数据</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.cardLine}` }}>
                <th style={{ textAlign: 'left', padding: '11px 12px', fontWeight: 500, color: C.text2, width: '24%' }}>{colName}</th>
                {['触发数', '采纳数', '采纳率', '环比', '触发占比'].map((h) => (
                  <th key={h} style={{ textAlign: 'center', padding: '11px 12px', fontWeight: 500, color: C.text2 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {d.scenarios.map((s) => (
                <tr key={s.key} style={{ borderBottom: '1px solid #F4F5F7' }}>
                  <td style={{ padding: '15px 12px', color: C.text2 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                      <Dot color={s.color} />{s.name}
                    </span>
                  </td>
                  <td style={{ padding: '15px 12px', textAlign: 'center', color: C.text2 }}>{fmtNum(s.trigger)}</td>
                  <td style={{ padding: '15px 12px', textAlign: 'center', color: C.text2 }}>{fmtNum(s.adopt)}</td>
                  <td style={{ padding: '15px 12px', textAlign: 'center', color: C.orange }}>{s.rateText}</td>
                  <td style={{ padding: '15px 12px', textAlign: 'center', color: s.hasRate ? (s.deltaUp ? C.red : C.green) : '#C2C7D0' }}>{s.delta}</td>
                  <td style={{ padding: '15px 12px', textAlign: 'center', color: C.text2 }}>{s.sharePct.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  };

  return (
    <div style={{ background: C.pageBg, minHeight: '100%' }}>
      {/* ===== 顶部：时间筛选 + 标题 + 页签 ===== */}
      <div style={{ background: '#fff', padding: '16px 24px 0', borderBottom: `1px solid ${C.cardLine}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {TIME_RANGES.map((r) => {
            const active = rangeKey === r.key;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => setRangeKey(r.key)}
                style={{
                  height: 34, padding: '0 16px', borderRadius: 6, fontSize: 13,
                  cursor: 'pointer', border: 'none', transition: 'all .15s',
                  background: active ? C.blue : '#F5F6F8',
                  color: active ? '#fff' : C.text2,
                  fontWeight: active ? 500 : 400,
                }}
              >
                {r.label}
              </button>
            );
          })}

          {rangeKey === 'custom' && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginLeft: 4 }}>
              <input
                type="date"
                className="input"
                value={custom.start}
                max={custom.end}
                onChange={(e) => setCustom((c) => ({ ...c, start: e.target.value || c.start }))}
                style={{ width: 142, height: 34, fontSize: 12.5 }}
              />
              <span style={{ color: C.text4, fontSize: 12.5 }}>至</span>
              <input
                type="date"
                className="input"
                value={custom.end}
                min={custom.start}
                onChange={(e) => setCustom((c) => ({ ...c, end: e.target.value || c.end }))}
                style={{ width: 142, height: 34, fontSize: 12.5 }}
              />
            </span>
          )}

          <div style={{ flex: 1 }} />

          <button
            type="button"
            onClick={exportReport}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, height: 36, padding: '0 14px',
              background: '#fff', border: '1px solid #E3E6EB', borderRadius: 6,
              fontSize: 13, color: C.text2, cursor: 'pointer',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.text2} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
            </svg>
            导出报表
          </button>
        </div>

        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: C.text, letterSpacing: 0.2 }}>伴随助理统计分析</div>
          <div style={{ marginTop: 8, fontSize: 12.5, color: C.text4 }}>访问 · 触发 · 采纳 全链路 · 多场景精细化分析</div>
        </div>

        {/* 常驻统计卡片（位于页签之上，三个页签共用） */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 14, marginTop: 16 }}>
          {kpiList.map((k) => <KpiCard key={k.label} {...k} />)}
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 32, marginTop: 18 }}>
          {BOARD_TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                style={{
                  padding: '6px 0 12px', border: 'none', background: 'transparent', cursor: 'pointer',
                  fontSize: 14, fontWeight: active ? 600 : 400,
                  color: active ? C.blue : C.text2,
                  borderBottom: `2px solid ${active ? C.blue : 'transparent'}`,
                  marginBottom: -1,
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ===== 内容区 ===== */}
      <div style={{ padding: '20px 24px 56px' }}>
        {tab === 'overview' ? (
          <>
            {/* 两个趋势图 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 16 }}>
              <div style={{ ...cardStyle, padding: '16px 20px 14px' }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text2 }}>气泡访问 PV / UV</div>
                <div style={{ marginTop: 8 }}>
                  <SmoothChart
                    labels={data.labels}
                    leftTicks={data.leftTicks}
                    height={228}
                    series={[
                      { name: 'PV 气泡访问', data: data.pv, color: C.lineBlue },
                      { name: 'UV 活跃用户', data: data.uv, color: C.green },
                    ]}
                  />
                </div>
              </div>

              <div style={{ ...cardStyle, padding: '16px 20px 14px' }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: C.text2 }}>触发 → 采纳转化链路趋势</div>
                <div style={{ marginTop: 8 }}>
                  <SmoothChart
                    labels={data.labels}
                    leftTicks={data.rightTicks}
                    rightTicks={[0, 20, 40, 60, 80, 100]}
                    rightPct
                    height={228}
                    series={[
                      { name: '触发数', data: data.trigger, color: C.orange },
                      { name: '采纳数', data: data.adopt, color: C.green },
                      { name: '采纳率', data: data.rate, color: C.teal, axis: 'right' },
                    ]}
                  />
                </div>
              </div>
            </div>

            {/* 各领域使用情况对比 */}
            <div style={{ ...cardStyle, padding: '18px 22px 10px', marginTop: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.text2, marginBottom: 10 }}>各领域使用情况对比</div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: `1px solid ${C.cardLine}` }}>
                    <th style={{ textAlign: 'left', padding: '11px 12px', fontWeight: 500, color: C.text2, width: '28%' }}>渠道</th>
                    {['气泡PV', '气泡UV', '触发数', '采纳数', '采纳率'].map((h) => (
                      <th key={h} style={{ textAlign: 'right', padding: '11px 12px', fontWeight: 500, color: C.text2 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.domainUsage.map((d) => (
                    <tr key={d.name} style={{ borderBottom: '1px solid #F4F5F7' }}>
                      <td style={{ padding: '15px 12px', color: C.text2 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                          <Dot color={d.color} />{d.name}
                        </span>
                      </td>
                      {[d.pv, d.uv, d.trigger, d.adopt].map((v, i) => (
                        <td key={i} style={{ padding: '15px 12px', textAlign: 'right', color: C.text2 }}>{v}</td>
                      ))}
                      <td style={{ padding: '15px 12px', textAlign: 'right', color: C.text2 }}>{d.rate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 各领域伴随触发量占比 */}
            <div style={{ ...cardStyle, padding: '18px 22px 8px', marginTop: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.text2, marginBottom: 6 }}>各领域伴随触发量占比</div>
              {data.domainShare.map((d) => (
                <div key={d.name} style={{ padding: '13px 0 15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Dot color={d.color} />
                    <span style={{ fontSize: 13, color: C.text2 }}>{d.name}</span>
                    <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'baseline', gap: 24 }}>
                      <span style={{ fontSize: 13, color: C.text2, minWidth: 34, textAlign: 'right' }}>{d.value}</span>
                      <span style={{ fontSize: 13, color: C.text2, minWidth: 48, textAlign: 'right' }}>{d.pct}%</span>
                    </span>
                  </div>
                  <div style={{ marginTop: 10, height: 8, borderRadius: 4, background: C.track, overflow: 'hidden' }}>
                    {d.pct > 0 && (
                      <div style={{ width: `${d.pct}%`, height: '100%', borderRadius: 4, background: d.color }} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (tab === 'shujinQc' || tab === 'jintouQc') ? (
          renderQcTab(data.qc[tab])
        ) : tab === 'hosted' ? (
          renderScenarioTab(data.hosted, true)
        ) : (
          renderScenarioTab(data.customer, false)
        )}

        {/* ===== 页面底部：专题场景统计分析（独立主题维度，跟随统计周期，可扩展更多卡片） ===== */}
        <div style={{ marginTop: 28, paddingTop: 24, borderTop: '1px solid #E9ECF1' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: C.text, letterSpacing: 0.2 }}>专题场景统计分析</div>
              <div style={{ marginTop: 8, fontSize: 12.5, color: C.text4 }}>为各类专属个性化场景提供访问使用统计概览</div>
            </div>
            <div
              title="当前统计时间段"
              style={{
                flexShrink: 0, marginTop: 3, fontSize: 13, color: C.text2, whiteSpace: 'nowrap',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {rangeDateText}
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 14, marginTop: 16 }}>
            {data.topics.map((t) => <TopicCard key={t.key} t={t} />)}
          </div>
        </div>
      </div>

      {/* 回到顶部浮钮 */}
      {showTop && (
        <button
          type="button"
          onClick={scrollTop}
          title="回到顶部"
          style={{
            position: 'fixed', right: 30, bottom: 30, width: 44, height: 44, borderRadius: '50%',
            background: 'rgba(140, 145, 150, 0.88)', border: 'none', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(0,0,0,0.18)', zIndex: 60,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5m0 0l-6 6m6-6l6 6" />
            <path d="M5 21h14" opacity="0.8" />
          </svg>
        </button>
      )}
    </div>
  );
}
