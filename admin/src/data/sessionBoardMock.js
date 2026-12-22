// 会话辅助看板：时间范围 / 页签 / 指标口径 / 确定性模拟数据
// 五个页签：整体概览 / 财客&基客-会话辅助 / 托管-会话辅助 / 数金-质检 / 金投-质检
// 数据按时间范围确定性生成（同一范围每次进入数值一致），各指标相互自洽（采纳 ≤ 触发、汇总 = 明细合计）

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
  { key: 'hosted', label: '托管-会话辅助' },
  { key: 'shujinQc', label: '数金-质检' },
  { key: 'jintouQc', label: '金投-质检' },
];

// 质检页签（数金-质检 / 金投-质检）：仅涉及质检伴随应用「合规质检」
// 保留与场景页签一致的统计口径：触发 / 采纳 / 采纳率 + 环比
export const QC_APPS = {
  shujinQc: {
    name: '合规质检', color: '#F41444',
    total: {
      today: { trig: 258, adopt: 207, delta: 8.5 },
      yesterday: { trig: 232, adopt: 186, delta: -4.6 },
      '7d': { trig: 1620, adopt: 1296, delta: 11.2 },
      '30d': { trig: 3860, adopt: 3096, delta: 8.5 },
      total: { trig: 28600, adopt: 22900, delta: 14.6 },
    },
    perDay: { trig: 82, adopt: 66, delta: 6.3 },
  },
  jintouQc: {
    name: '合规质检', color: '#F41444',
    total: {
      today: { trig: 186, adopt: 148, delta: 6.8 },
      yesterday: { trig: 172, adopt: 136, delta: -4.1 },
      '7d': { trig: 1180, adopt: 936, delta: 9.6 },
      '30d': { trig: 2820, adopt: 2240, delta: 7.9 },
      total: { trig: 20800, adopt: 16480, delta: 12.3 },
    },
    perDay: { trig: 60, adopt: 48, delta: 5.4 },
  },
};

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

// 各领域基础权重（整体概览页签：使用情况对比 + 触发量占比）
const DOMAINS = [
  { key: 'customer', name: '财客&基客-会话辅助', shareName: '财客&基客会话辅助', color: '#0093FF', pvShare: 0.28, uvShare: 0.42, trigShare: 0.30, adoptShare: 0.30 },
  { key: 'hosted', name: '托管-企微会话辅助', shareName: '托管会话辅助', color: '#00A76D', pvShare: 0.66, uvShare: 0.53, trigShare: 0.66, adoptShare: 0.665 },
  { key: 'futures', name: '期货-企微会话辅助', shareName: '期货会话辅助', color: '#F68C00', pvShare: 0.06, uvShare: 0.05, trigShare: 0.04, adoptShare: 0.035 },
];

// 「财客&基客-会话辅助」页签：5 个伴随场景
export const CUSTOMER_META = [
  { key: 'knowledge', name: '知识伴随', color: '#0093FF' },
  { key: 'activity', name: '活动伴随', color: '#00A76D' },
  { key: 'business', name: '业务伴随', color: '#F68C00' },
  { key: 'product', name: '产品伴随', color: '#8030E0' },
  { key: 'compliance', name: '合规质检', color: '#F41444' },
];
const CUSTOMER_TRIG_W = [0.438, 0.184, 0.154, 0.131, 0.093];
const CUSTOMER_ADOPT_W = [0.451, 0.178, 0.146, 0.124, 0.101];

// 「托管-会话辅助」页签：5 个伴随应用（按伴随场景展示）
export const HOSTED_META = [
  { key: 'comfort', name: '客户安抚', color: '#0093FF' },
  { key: 'qa', name: '知识问答', color: '#00A76D' },
  { key: 'progress', name: '进度查询', color: '#F68C00' },
  { key: 'menu', name: '菜单伴随', color: '#8030E0' },
  { key: 'doc', name: '文档伴随', color: '#00ABA9' },
];
const HOSTED_TRIG_W = [0.324, 0.255, 0.198, 0.136, 0.088];
const HOSTED_ADOPT_W = [0.330, 0.264, 0.191, 0.127, 0.088];

// 专题场景统计（页面底部独立主题维度，可扩展更多卡片）
export const TOPIC_SCENES = [
  { key: 'dept-product-summary', name: '营业部产品群总结', color: '#0065F4' },
];
const TOPIC_CONF = {
  today: { pv: 1860, uv: 142 },
  yesterday: { pv: 1720, uv: 128 },
  '7d': { pv: 11280, uv: 486 },
  '30d': { pv: 46200, uv: 1860 },
  total: { pv: 328000, uv: 12400 },
};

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
const sum = (arr) => arr.reduce((s, v) => s + v, 0);

// 「今日」基准日：取本机当天日期（看板时间范围与展示均以此为锚点）
export const BOARD_TODAY = fmtDate(new Date());

// 当前选中时间范围的实际日期区间（看板顶部筛选与「专题场景统计分析」右侧展示共用）
export function getBoardDateRange(rangeKey, custom) {
  const today = parseDate(BOARD_TODAY);
  let start;
  let end;
  switch (rangeKey) {
    case 'today':
      start = today; end = today; break;
    case 'yesterday':
      start = addDays(today, -1); end = addDays(today, -1); break;
    case '7d':
      start = addDays(today, -6); end = today; break;
    case 'total':
      start = new Date(today.getFullYear(), 0, 1); end = today; break;
    case 'custom': {
      const s = parseDate(custom?.start || fmtDate(addDays(today, -29)));
      const eRaw = parseDate(custom?.end || fmtDate(today));
      const e = eRaw < s ? s : eRaw;
      start = s; end = e; break;
    }
    default:
      start = addDays(today, -29); end = today;
  }
  const sText = fmtDate(start);
  const eText = fmtDate(end);
  return { start: sText, end: eText, text: sText === eText ? sText : `${sText}至${eText}` };
}


export function fmtPv(n) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 10000) return `${(n / 1000).toFixed(1)}K`;
  return fmtNum(n);
}

export function fmtNum(n) {
  return Number(n || 0).toLocaleString('en-US');
}

// 按权重把整数 total 精确拆分（最大余数法，保证合计 = total）
function splitInts(total, weights) {
  const n = weights.length;
  if (!total || total <= 0) return new Array(n).fill(0);
  const wSum = sum(weights);
  if (!wSum) return new Array(n).fill(0);
  const raw = weights.map((w) => (w / wSum) * total);
  const base = raw.map((v) => Math.floor(v));
  let rem = total - sum(base);
  const order = raw
    .map((v, i) => ({ i, frac: v - Math.floor(v) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (let k = 0; k < rem; k++) base[order[k % n].i] += 1;
  return base;
}

// 带上限拆分：按 weights 比例分配，每项不超过 caps[i]，超出部分按比例回流到仍有余额的项
function splitCapped(total, caps, weights) {
  const n = caps.length;
  const out = new Array(n).fill(0);
  let remaining = Math.max(0, Math.min(total, sum(caps)));
  let guard = 0;
  while (remaining > 0 && guard < n * 4 + 4) {
    const idxs = [];
    for (let i = 0; i < n; i++) if (out[i] < caps[i]) idxs.push(i);
    if (!idxs.length) break;
    const alloc = splitInts(remaining, idxs.map((i) => Math.max(weights[i] || 0, 1e-6)));
    let placed = 0;
    idxs.forEach((idx, k) => {
      const add = Math.min(alloc[k], caps[idx] - out[idx]);
      out[idx] += add;
      placed += add;
    });
    if (!placed) break;
    remaining -= placed;
    guard += 1;
  }
  return out;
}

// 权重抖动（同一 seed 结果稳定）
function jitterWeights(weights, seed, amp = 0.12) {
  const rnd = mulberry32(seed);
  return weights.map((w) => w * (1 - amp + rnd() * amp * 2));
}

// 0..max 的整齐刻度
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

function deltaInfo(v) {
  if (v < 0) return { dir: 'down', text: `${Math.abs(v)}%` };
  return { dir: 'up', text: `${Math.abs(v)}%` };
}

// 按「形（wave + 单峰脉冲）」生成合计精确 = total 的日/小时序列
function genShape(n, seed, total, spikeRatio = 0.55) {
  const rnd = mulberry32(seed);
  const spikeIdx = Math.floor(n * (0.3 + rnd() * 0.32));
  const weights = [];
  for (let i = 0; i < n; i++) {
    const wave = 0.35 + 0.65 * Math.abs(Math.sin((i / Math.max(1, n)) * Math.PI * 3 + rnd() * 0.6));
    let v = (0.15 + rnd() * 0.55) * wave + 0.08;
    const d = Math.abs(i - spikeIdx);
    if (d === 0) v += spikeRatio;
    else if (d === 1) v += spikeRatio * 0.22;
    weights.push(v);
  }
  return splitInts(total, weights);
}

function genUvShape(n, seed, total) {
  const rnd = mulberry32(seed);
  const weights = [];
  for (let i = 0; i < n; i++) {
    weights.push(0.25 + 0.75 * Math.abs(Math.sin(i * 0.55 + 0.8)) + rnd() * 0.35);
  }
  return splitInts(total, weights);
}

// 各时间范围总量与环比（今日/昨日为 24 小时，近7日为 7 天，近30日为 30 天，累计为 12 个月）
const RANGE_CONF = {
  today: { n: 24, pv: 3860, uv: 286, trig: 1180, adopt: 862, delta: { pv: 8.4, uv: 20, trig: 6.5, adopt: 4.2, rate: 0.8 } },
  yesterday: { n: 24, pv: 3420, uv: 262, trig: 1096, adopt: 798, delta: { pv: -12.8, uv: -16.7, trig: -4.2, adopt: -3.1, rate: -0.6 } },
  '7d': { n: 7, pv: 10360, uv: 486, trig: 2274, adopt: 1658, delta: { pv: 15.4, uv: 12.5, trig: 9.3, adopt: 10.1, rate: 0.5 } },
  '30d': { n: 30, pv: 41260, uv: 1286, trig: 9338, adopt: 6773, delta: { pv: 22.6, uv: 18.4, trig: 14.8, adopt: 16.2, rate: 0.9 } },
  total: { n: 12, pv: 286500, uv: 8420, trig: 68420, adopt: 49860, delta: { pv: 18.6, uv: 9.1, trig: 22.4, adopt: 19.7, rate: 1.2 } },
};

// 场景页签（图 + 卡片 + 明细表）数据构建
function buildScenarioTab(meta, trigW, adoptW, dTrig, dAdopt, n, seed, deltas, kpiLabel) {
  const s = meta.length;
  const trigSeries = meta.map(() => new Array(n).fill(0));

  // 1) 逐日把该领域触发量拆到各场景
  for (let i = 0; i < n; i++) {
    const tw = jitterWeights(trigW, seed + i * 17 + 1, 0.14);
    const colT = splitInts(dTrig[i], tw);
    for (let j = 0; j < s; j++) trigSeries[j][i] = colT[j];
  }

  // 2) 先按场景汇总触发量，再把领域采纳总量按场景权重拆分（保证汇总口径一致、采纳率平稳）
  const scenarioTriggers = trigSeries.map((row) => sum(row));
  const adoptTotals = splitCapped(sum(dAdopt), scenarioTriggers, adoptW);

  // 3) 各场景采纳总量按当日触发形态拆分到每日（不超过当日触发）
  const adoptSeries = trigSeries.map((row, j) => splitCapped(
    adoptTotals[j],
    row,
    jitterWeights(row.map((v) => Math.max(v, 1e-6)), seed + j * 31 + 7, 0.15)
  ));

  const scenarios = meta.map((m, j) => {
    const trigger = sum(trigSeries[j]);
    const adopt = sum(adoptSeries[j]);
    const rate = trigger ? (adopt / trigger) * 100 : 0;
    const rnd = mulberry32(seed + j * 97 + 13);
    const dv = Math.round((rnd() * 22 - 7) * 10) / 10; // -7.0% ~ +15.0%
    const up = dv >= 0;
    return {
      ...m,
      trigger,
      adopt,
      rate,
      rateText: trigger ? `${rate.toFixed(2)}%` : '--',
      hasRate: trigger > 0,
      delta: `${up ? '↗' : '↘'} ${Math.abs(dv).toFixed(1)}%`,
      deltaUp: up,
    };
  });

  const maxTrigger = Math.max(...scenarios.map((x) => x.trigger), 1);
  const maxDaily = Math.max(...trigSeries.flat(), 1);
  const totalTrigger = sum(scenarios.map((x) => x.trigger));
  const totalAdopt = sum(scenarios.map((x) => x.adopt));
  const rate = totalTrigger ? (totalAdopt / totalTrigger) * 100 : 0;
  const active = scenarios.filter((x) => x.trigger > 0).length;

  return {
    scenarios: scenarios.map((x) => ({ ...x, sharePct: totalTrigger ? (x.trigger / totalTrigger) * 100 : 0 })),
    trigSeries,
    adoptSeries,
    maxTrigger,
    chartTicks: niceTicks(maxDaily * 1.08, 5),
    totalTrigger,
    totalAdopt,
    kpis: {
      triggerText: fmtNum(totalTrigger),
      triggerDelta: deltaInfo(deltas.trig),
      adoptText: fmtNum(totalAdopt),
      adoptDelta: deltaInfo(deltas.adopt),
      rateText: `${rate.toFixed(2)}%`,
      rateDelta: deltaInfo(deltas.rate),
      activeText: String(active),
      activeDelta: active >= 5 ? deltaInfo(6.7) : deltaInfo(-12.5),
    },
    activeLabel: kpiLabel,
  };
}

/**
 * 构建看板数据
 * @param {string} rangeKey today | yesterday | 7d | 30d | total | custom
 * @param {{start:string,end:string}} custom
 */
export function buildSessionBoard(rangeKey, custom) {
  let key = rangeKey || '30d';
  let conf;
  let labels = [];
  let seedBase;

  if (key === 'custom') {
    const start = parseDate(custom?.start || fmtDate(addDays(parseDate(BOARD_TODAY), -29)));
    const endRaw = parseDate(custom?.end || BOARD_TODAY);
    const end = endRaw < start ? start : endRaw;
    const days = Math.min(60, Math.max(1, Math.round((end - start) / 86400000) + 1));
    const trig = days * 311;
    conf = {
      n: days,
      pv: days * 1375,
      uv: Math.max(24, days * 42),
      trig,
      adopt: Math.round(trig * 0.725),
      delta: { pv: 5.2, uv: 6.4, trig: 3.8, adopt: 4.6, rate: 0.4 },
    };
    seedBase = hashStr(`custom|${fmtDate(start)}|${fmtDate(end)}`);
    const step = Math.max(1, Math.floor((days - 1) / 4));
    const idxSet = new Set([0, step, step * 2, step * 3, days - 1]);
    [...idxSet].filter((i) => i >= 0 && i < days).sort((a, b) => a - b).forEach((i) => {
      labels.push({ index: i, text: md(addDays(start, i)) });
    });
  } else {
    if (!RANGE_CONF[key]) key = '30d';
    conf = RANGE_CONF[key];
    seedBase = hashStr(`session-board|${key}`);
    const n = conf.n;
    if (key === 'today' || key === 'yesterday') {
      labels = [0, 4, 8, 12, 16, 20].map((i) => ({ index: i, text: `${pad2(i)}:00` }));
    } else if (key === '7d') {
      const end = parseDate(BOARD_TODAY);
      labels = [0, 2, 4, 6].map((i) => ({ index: i, text: md(addDays(end, i - 6)) }));
    } else if (key === '30d') {
      const start = addDays(parseDate(BOARD_TODAY), -29);
      labels = [0, 6, 12, 18, 24].map((i) => ({ index: i, text: md(addDays(start, i)) }));
    } else if (key === 'total') {
      labels = [0, 2, 4, 6, 8, 10].map((i) => ({ index: i, text: `${i + 1}月` }));
    }
  }

  const n = conf.n;
  const pv = genShape(n, seedBase + 11, conf.pv, 0.5);
  const uv = genUvShape(n, seedBase + 23, conf.uv);
  const trigger = genShape(n, seedBase + 37, conf.trig, 0.5);
  // 采纳：按每日触发规模拆分，且每日采纳不超过当日触发
  const adopt = splitCapped(conf.adopt, trigger, jitterWeights(trigger, seedBase + 53, 0.1));
  const rate = trigger.map((t, i) => (t > 0 ? (adopt[i] / t) * 100 : 0));

  // 领域维度：逐日拆分 触发 / 采纳，保证各领域合计 = 总量
  const domainTrigDaily = DOMAINS.map(() => new Array(n).fill(0));
  const domainAdoptDaily = DOMAINS.map(() => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    const tw = jitterWeights(DOMAINS.map((d) => d.trigShare), seedBase + i * 13 + 3);
    const tc = splitInts(trigger[i], tw);
    const aw = jitterWeights(DOMAINS.map((d) => d.adoptShare), seedBase + i * 29 + 7);
    const ac = splitCapped(adopt[i], tc, aw);
    for (let d = 0; d < DOMAINS.length; d++) {
      domainTrigDaily[d][i] = tc[d];
      domainAdoptDaily[d][i] = ac[d];
    }
  }

  const pvSplit = splitInts(conf.pv, jitterWeights(DOMAINS.map((d) => d.pvShare), seedBase + 61, 0.06));
  const uvSplit = splitInts(conf.uv, jitterWeights(DOMAINS.map((d) => d.uvShare), seedBase + 67, 0.06));

  const domainUsage = DOMAINS.map((d, idx) => {
    const trig = sum(domainTrigDaily[idx]);
    const ado = sum(domainAdoptDaily[idx]);
    return {
      name: d.name,
      color: d.color,
      pv: pvSplit[idx],
      uv: uvSplit[idx],
      trigger: trig,
      adopt: ado,
      rate: trig ? `${((ado / trig) * 100).toFixed(2)}%` : '0%',
    };
  });
  const totalTriggerForShare = sum(domainUsage.map((d) => d.trigger));
  const domainShare = [DOMAINS[1], DOMAINS[2], DOMAINS[0]].map((d) => {
    const item = domainUsage.find((x) => x.name === d.name);
    const pct = totalTriggerForShare ? Math.round((item.trigger / totalTriggerForShare) * 1000) / 10 : 0;
    return { name: d.shareName, color: d.color, value: item.trigger, pct };
  });

  const customer = buildScenarioTab(
    CUSTOMER_META, CUSTOMER_TRIG_W, CUSTOMER_ADOPT_W,
    domainTrigDaily[0], domainAdoptDaily[0], n, seedBase + 101, conf.delta,
    '活跃伴随场景'
  );
  const hosted = buildScenarioTab(
    HOSTED_META, HOSTED_TRIG_W, HOSTED_ADOPT_W,
    domainTrigDaily[1], domainAdoptDaily[1], n, seedBase + 211, conf.delta,
    '活跃伴随应用'
  );

  // 专题场景统计（营业部产品群总结等，随统计周期变化；后续可在此扩展更多专题卡片）
  const topicBase = key === 'custom'
    ? { pv: conf.n * 1420, uv: Math.max(24, conf.n * 62) }
    : (TOPIC_CONF[key] || TOPIC_CONF['30d']);
  const topics = TOPIC_SCENES.map((t) => ({ ...t, pv: topicBase.pv, uv: topicBase.uv }));

  // 质检页签数据（数金-质检 / 金投-质检）：单个质检伴随应用「合规质检」，含触发/采纳/采纳率/环比
  const buildQcTab = (appKey, qa) => {
    const base = key === 'custom'
      ? { trig: qa.perDay.trig * n, adopt: qa.perDay.adopt * n, delta: qa.perDay.delta }
      : (qa.total[key] || qa.total['30d']);
    const seed = seedBase + (appKey === 'shujinQc' ? 601 : 709);
    const trigSeries = genShape(n, seed + 1, base.trig, 0.45);
    const adoptSeries = splitCapped(
      base.adopt, trigSeries,
      jitterWeights(trigSeries.map((v) => Math.max(v, 1e-6)), seed + 2, 0.08)
    );
    const trig = sum(trigSeries);
    const adopt = sum(adoptSeries);
    const rate = trig ? (adopt / trig) * 100 : 0;
    const dv = base.delta;
    const up = dv >= 0;
    const trigger = trig;
    const scenarios = [{
      key: 'qc', name: qa.name, color: qa.color,
      trigger, adopt, rate,
      rateText: trig ? `${rate.toFixed(2)}%` : '--',
      hasRate: trig > 0,
      delta: `${up ? '↗' : '↘'} ${Math.abs(dv).toFixed(1)}%`,
      deltaUp: up,
      sharePct: 100,
    }];
    return {
      scenarios,
      trigSeries: [trigSeries],
      adoptSeries: [adoptSeries],
      maxTrigger: Math.max(trigger, 1),
      chartTicks: niceTicks(Math.max(...trigSeries, 1) * 1.08, 5),
      totalTrigger: trig,
      totalAdopt: adopt,
      kpis: {
        triggerText: fmtNum(trig),
        triggerDelta: deltaInfo(dv),
        adoptText: fmtNum(adopt),
        adoptDelta: deltaInfo(dv),
        rateText: `${rate.toFixed(2)}%`,
        rateDelta: deltaInfo(0.4),
        activeText: '1',
        activeDelta: deltaInfo(6.7),
      },
      activeLabel: '活跃伴随应用',
    };
  };
  const qc = {};
  Object.entries(QC_APPS).forEach(([qk, qa]) => { qc[qk] = buildQcTab(qk, qa); });

  const totalTrigger = sum(trigger);
  const totalAdopt = sum(adopt);
  const overallRate = totalTrigger ? (totalAdopt / totalTrigger) * 100 : 0;

  return {
    topics,
    n,
    labels,
    pv,
    uv,
    trigger,
    adopt,
    rate,
    leftTicks: niceTicks(Math.max(...pv, 1) * 1.08, 5),
    rightTicks: niceTicks(Math.max(...trigger, 1) * 1.08, 5),
    kpis: {
      pvText: fmtPv(conf.pv), pvDelta: deltaInfo(conf.delta.pv),
      uvText: fmtNum(conf.uv), uvDelta: deltaInfo(conf.delta.uv),
      triggerText: fmtNum(totalTrigger), triggerDelta: deltaInfo(conf.delta.trig),
      adoptText: fmtNum(totalAdopt), adoptDelta: deltaInfo(conf.delta.adopt),
      rateText: `${overallRate.toFixed(2)}%`, rateDelta: deltaInfo(conf.delta.rate),
    },
    domainUsage,
    domainShare,
    customer,
    hosted,
    qc,
  };
}
