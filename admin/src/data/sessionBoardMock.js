// 会话辅助看板：时间范围 / 页签 / 指标口径 / 确定性模拟数据
// 所有数据与设计稿口径保持一致（近30日：气泡访问PV 4.1K、气泡访问UV 15、伴随触发数 937、伴随采纳数 0、伴随采纳率 0.00%）

export const TIME_RANGES = [
  { key: 'today', label: '今日' },
  { key: 'yesterday', label: '昨日' },
  { key: '7d', label: '近7日' },
  { key: '30d', label: '近30日' },
  { key: 'total', label: '累计' },
  { key: 'custom', label: '自定义' },
];

export const BOARD_TABS = [
  { key: 'overview', label: '整体概览' },
  { key: 'customer', label: '财客&基客-会话辅助' },
];

// 顶部 KPI 卡片口径说明（悬停 ⓘ 展示）
export const KPI_TIPS = {
  pv: {
    title: '气泡访问PV',
    scope: '会话辅助气泡弹窗/入口页面的总访问次数（含重复访问）',
    range: '每次打开/触发气泡均计入PV',
  },
  uv: {
    title: '气泡访问UV',
    scope: '访问过会话辅助气泡的独立用户数（去重）',
    range: '同一用户当日多次访问只计1次UV',
  },
  trigger: {
    title: '伴随触发数',
    scope: 'AI会话辅助主动弹出或被动呼出智能建议的总次数',
    range: '包含系统自动触发和用户手动呼出两类',
  },
  adopt: {
    title: '伴随采纳数',
    scope: '用户点击采纳、复制或直接使用AI辅助建议内容的有效次数',
    range: '仅计实际点击采纳行为，忽略仅查看未采纳',
  },
  rate: {
    title: '伴随采纳率',
    scope: '伴随采纳数 ÷ 伴随触发数 × 100%，保留2位小数',
    range: '核心质量指标，反映AI建议精准度与用户认可度',
  },
  overallRate: {
    title: '整体采纳率',
    scope: '伴随采纳总数 ÷ 伴随触发总数 × 100%，保留2位小数',
    range: '核心质量指标，反映AI建议精准度与用户认可度',
  },
};

// 「各领域使用情况对比」（整体概览页签）
export const DOMAIN_USAGE = [
  { name: '财客&基客-会话辅助', color: '#0093FF', pv: 0, uv: 0, trigger: 0, adopt: 0, rate: '0%' },
  { name: '托管-企微会话辅助', color: '#00A76D', pv: 2478, uv: 9, trigger: 682, adopt: 0, rate: '0%' },
  { name: '期货-企微会话辅助', color: '#F68C00', pv: 86, uv: 5, trigger: 0, adopt: 0, rate: '0%' },
];

// 「各领域伴随触发量占比」（整体概览页签）
export const DOMAIN_SHARE = [
  { name: '托管会话辅助', color: '#00A76D', value: 682, pct: 100 },
  { name: '期货会话辅助', color: '#F68C00', value: 0, pct: 0 },
  { name: '财客&基客会话辅助', color: '#0093FF', value: 0, pct: 0 },
];

// 「财客&基客-会话辅助」页签：5 个伴随场景
export const SCENARIOS = [
  { key: 'knowledge', name: '知识伴随', color: '#0093FF', trigger: 0, adopt: 0, rateText: '0%', delta: '↗ 0%', hasRate: true },
  { key: 'activity', name: '活动伴随', color: '#00A76D', trigger: 0, adopt: 0, rateText: '--', delta: '--', hasRate: false },
  { key: 'business', name: '业务伴随', color: '#F68C00', trigger: 0, adopt: 0, rateText: '--', delta: '--', hasRate: false },
  { key: 'product', name: '产品伴随', color: '#8030E0', trigger: 0, adopt: 0, rateText: '--', delta: '--', hasRate: false },
  { key: 'compliance', name: '合规质检', color: '#F41444', trigger: 0, adopt: 0, rateText: '--', delta: '--', hasRate: false },
];

// ---------- 工具 ----------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const pad2 = (n) => String(n).padStart(2, '0');
const md = (d) => `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}`;
const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtDate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

export function fmtPv(n) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

function normalize(arr, target) {
  const sum = arr.reduce((s, v) => s + v, 0);
  if (!sum || !target) return arr.map(() => 0);
  return arr.map((v) => Math.round((v / sum) * target));
}

// 0..max 的均匀刻度（nice step）
function niceTicks(max, count = 5) {
  const raw = Math.max(max, 1) / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const stepMul = norm <= 1 ? 1 : norm <= 1.5 ? 1.5 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 3 ? 3 : norm <= 4 ? 4 : norm <= 5 ? 5 : norm <= 6 ? 6 : norm <= 8 ? 8 : 10;
  let step = stepMul * mag;
  if (!Number.isInteger(step)) step = Math.ceil(step);
  const top = Math.max(step, Math.ceil(max / step) * step);
  const ticks = [];
  for (let v = 0; v <= top + 1e-9; v += step) ticks.push(Math.round(v));
  return ticks;
}

// 固定「今日/昨日」基准日 —— 与项目 mock 当前时间保持稳定
export const BOARD_TODAY = '2026-12-18';

// 近30日：按设计稿形态固定的曲线（11/19 ~ 12/18）
const PV_30D = [18, 12, 10, 8, 14, 26, 150, 480, 1350, 90, 16, 10, 310, 190, 380, 460, 280, 330, 210, 70, 78, 22, 12, 14, 230, 255, 60, 18, 10, 8];
const UV_30D = [2, 1, 1, 1, 2, 2, 4, 8, 15, 5, 1, 1, 7, 5, 8, 11, 7, 9, 6, 3, 3, 1, 1, 1, 6, 7, 3, 1, 1, 1];
const TRIGGER_30D = [0, 0, 0, 0, 0, 0, 0, 12, 28, 0, 0, 8, 60, 662, 25, 0, 0, 0, 52, 18, 0, 0, 0, 0, 20, 42, 10, 0, 0, 0];
const ADOPT_30D = new Array(30).fill(0);

// 30 天（11/19 ~ 12/18）的 x 轴标签索引
function labels30d() {
  const start = parseDate('2026-11-19');
  return [0, 6, 12, 18, 24].map((i) => ({ index: i, text: md(addDays(start, i)) }));
}

// 各时间范围参数
const RANGE_CONF = {
  today: { n: 24, pv: 168, uv: 12, trig: 40, delta: { pv: 8.42, uv: 20, trig: 6.5, rate: 0 } },
  yesterday: { n: 24, pv: 146, uv: 10, trig: 36, delta: { pv: 12.8, uv: -16.7, trig: 4.2, rate: 0 } },
  '7d': { n: 7, pv: 1036, uv: 18, trig: 248, delta: { pv: 15.4, uv: 12.5, trig: -8.3, rate: 0 } },
  total: { n: 12, pv: 28650, uv: 96, trig: 6820, delta: { pv: 18.6, uv: 9.1, trig: 22.4, rate: 0 } },
};

function deltaInfo(v) {
  if (v < 0) return { dir: 'down', text: `${Math.abs(v)}%` };
  return { dir: 'up', text: `${Math.abs(v)}%` };
}

// 生成形状化的日/小时序列
function genShape(n, seed, total, spikeRatio = 0.55) {
  const rnd = mulberry32(seed);
  const spikeIdx = Math.floor(n * (0.28 + rnd() * 0.35));
  const arr = [];
  for (let i = 0; i < n; i++) {
    const wave = 0.35 + 0.65 * Math.abs(Math.sin((i / Math.max(1, n)) * Math.PI * 3 + rnd() * 0.6));
    let v = (0.15 + rnd() * 0.55) * wave + 0.08;
    const d = Math.abs(i - spikeIdx);
    if (d === 0) v += spikeRatio;
    else if (d === 1) v += spikeRatio * 0.22;
    arr.push(v);
  }
  return normalize(arr, total);
}

function genUv(n, seed, uvMax) {
  const rnd = mulberry32(seed);
  return Array.from({ length: n }, (_, i) => {
    const v = Math.abs(Math.sin(i * 0.55 + 0.8)) * (0.4 + 0.6 * rnd());
    return Math.max(1, Math.round(uvMax * (0.25 + 0.75 * v)));
  }).map((v, i, a) => (i === 0 ? Math.min(uvMax, Math.max(1, Math.round(uvMax * 0.35))) : Math.min(uvMax, v)));
}

/**
 * 构建看板数据
 * @param {string} rangeKey today | yesterday | 7d | 30d | total | custom
 * @param {{start:string,end:string}} custom
 */
export function buildSessionBoard(rangeKey, custom) {
  // ---- 近30日：完全按设计稿形态 ----
  if (rangeKey === '30d' || !rangeKey) {
    const adopt = ADOPT_30D;
    return {
      n: 30,
      labels: labels30d(),
      pv: PV_30D,
      uv: UV_30D,
      trigger: TRIGGER_30D,
      adopt,
      rate: TRIGGER_30D.map((t, i) => (t > 0 ? (adopt[i] / t) * 100 : 0)),
      leftTicks: [0, 300, 600, 900, 1200, 1500],
      rightTicks: [0, 100, 200, 300, 400, 500, 600, 700],
      kpis: {
        pvText: '4.1K', pvDelta: deltaInfo(-27.11),
        uvText: '15', uvDelta: deltaInfo(36.36),
        triggerText: '937', triggerDelta: deltaInfo(-3.1),
        adoptText: '0', rateText: '0.00%', rateDelta: deltaInfo(0),
      },
    };
  }

  // ---- 自定义区间 ----
  if (rangeKey === 'custom') {
    const start = parseDate(custom?.start || '2026-11-19');
    const endRaw = parseDate(custom?.end || '2026-12-18');
    const end = endRaw < start ? start : endRaw;
    const days = Math.min(60, Math.max(1, Math.round((end - start) / 86400000) + 1));
    const n = days;
    const seed = hashStr(`custom|${fmtDate(start)}|${fmtDate(end)}`);
    const pvTotal = Math.max(1, Math.round(days * 136.6));
    const pv = genShape(n, seed + 11, pvTotal, 0.5);
    const uvMax = Math.min(60, Math.max(3, Math.round(8 + days / 3)));
    const uv = genUv(n, seed + 23, uvMax);
    const trigTotal = Math.max(0, Math.round(days * 31.2));
    const trigger = genShape(n, seed + 37, trigTotal, 0.55);
    const adopt = new Array(n).fill(0);
    const step = Math.max(1, Math.ceil(n / 5));
    const labels = [];
    for (let i = 0; i < n; i += step) labels.push({ index: i, text: md(addDays(start, i)) });
    const max = Math.max(...pv, 1);
    const maxT = Math.max(...trigger, 1);
    return {
      n, labels, pv, uv, trigger, adopt,
      rate: trigger.map(() => 0),
      leftTicks: niceTicks(max * 1.1),
      rightTicks: niceTicks(maxT * 1.1, 5),
      kpis: {
        pvText: fmtPv(pvTotal), pvDelta: deltaInfo(5.2),
        uvText: String(uvMax), uvDelta: deltaInfo(8.3),
        triggerText: String(trigTotal), triggerDelta: deltaInfo(1.8),
        adoptText: '0', rateText: '0.00%', rateDelta: deltaInfo(0),
      },
    };
  }

  // ---- 今日 / 昨日 / 近7日 / 累计 ----
  const conf = RANGE_CONF[rangeKey] || RANGE_CONF['30d'];
  const n = conf.n;
  const seed = hashStr(rangeKey);
  const pv = genShape(n, seed + 11, conf.pv, 0.55);
  const uv = genUv(n, seed + 23, conf.uv);
  const trigger = genShape(n, seed + 37, conf.trig, 0.55);
  const adopt = new Array(n).fill(0);
  const rate = trigger.map(() => 0);

  let labels = [];
  if (rangeKey === 'today' || rangeKey === 'yesterday') {
    labels = [0, 4, 8, 12, 16, 20].map((i) => ({ index: i, text: `${pad2(i)}:00` }));
  } else if (rangeKey === '7d') {
    const end = parseDate(BOARD_TODAY);
    labels = [0, 2, 4, 6].map((i) => ({ index: i, text: md(addDays(end, i - 6)) }));
  } else if (rangeKey === 'total') {
    labels = [0, 2, 4, 6, 8, 10].map((i) => ({ index: i, text: `${i + 1}月` }));
  }

  return {
    n, labels, pv, uv, trigger, adopt, rate,
    leftTicks: niceTicks(Math.max(...pv, 1) * 1.08, 5),
    rightTicks: niceTicks(Math.max(...trigger, 1) * 1.08, 5),
    kpis: {
      pvText: fmtPv(conf.pv), pvDelta: deltaInfo(conf.delta.pv),
      uvText: String(conf.uv), uvDelta: deltaInfo(conf.delta.uv),
      triggerText: String(conf.trig), triggerDelta: deltaInfo(conf.delta.trig),
      adoptText: '0', rateText: '0.00%', rateDelta: deltaInfo(0),
    },
  };
}
