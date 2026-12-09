// 智能质检管理 · 质检核查管理 mock 数据
// 设计要点：
// 1) 主列表 8868 条记录由固定种子确定性生成（刷新后稳定，不随机会话变化）
// 2) 每条记录携带命中的质检规则明细（ruleId + 命中次数），命中次数 = 各规则命中次数之和
// 3) 统计概览（昨日/累计）由同一份数据实时聚合，保证「卡片数字 = 列表可追溯」
// 4) 原始会话消息按（员工 + 规则 + 会话日期）确定性派生

// ---------- 质检规则字典（规则ID / 名称 / 类型 / 违规程度） ----------
export const QC_RULES = [
  { id: '10056', name: '使用违禁词（LLM）', type: '大模型质检规则', severity: '中度违规' },
  { id: '10089', name: '使用违禁词（关键词）', type: '专家质检规则', severity: '轻度违规' },
  { id: '10011', name: '客户投诉未及时安抚', type: '大模型质检规则', severity: '严重违规' },
  { id: '10049', name: '没有理解客户需求并正确回答问题', type: '大模型质检规则', severity: '中度违规' },
  { id: '10088', name: '引导客户投诉', type: '大模型质检规则', severity: '中度违规' },
  { id: '10043', name: '反问怼客户', type: '专家质检规则', severity: '轻度违规' },
  { id: '10048', name: '服务过程没有耐心', type: '大模型质检规则', severity: '严重违规' },
  { id: '10052', name: '承诺收益或保本保息', type: '大模型质检规则', severity: '严重违规' },
  { id: '10061', name: '未核实客户身份即办理业务', type: '专家质检规则', severity: '中度违规' },
  { id: '10073', name: '泄露客户隐私信息', type: '大模型质检规则', severity: '严重违规' },
];

const SEVERITY_RANK = { 严重违规: 3, 中度违规: 2, 轻度违规: 1 };

// ---------- 部门 / 质检方案字典 ----------
export const QC_DEPTS = [
  '深圳营业部', '广州营业部', '南油营业部', '东莞营业部', '北京营业部', '上海营业部',
  '杭州营业部', '成都营业部', '武汉营业部', '南京营业部', '厦门营业部', '苏州营业部',
];

export const QC_SCHEMES = [
  '财富管理部质检方案', '期货部门质检方案', '托管部门质检方案', '委外营销人员质检方案',
  '数字金融部质检方案', '金投业务质检方案', '机构业务质检方案', '零售业务质检方案',
];

// ---------- 员工（126 人，覆盖 12 个部门） ----------
const SURNAMES = ['林', '张', '何', '江', '王', '李', '赵', '陈', '刘', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '高', '罗', '梁', '宋', '郑', '谢', '韩', '唐', '冯', '于', '董', '萧', '程', '曹', '袁', '邓', '许', '傅', '沈', '曾', '彭', '吕', '苏', '卢', '蒋', '蔡', '贾', '丁', '魏', '薛', '叶', '阎'];
const GIVEN = ['悠然', '建江', '一依', '山', '明', '依然', '雪', '强', '超', '曦', '宇', '楠', '洋', '琳', '浩然', '思远', '子涵', '雨桐', '嘉怡', '俊杰', '晨', '欣', '磊', '航', '敏', '倩', '涛', '鹏', '凯', '雯', '瑶', '辉', '静', '斌', '蕾', '珂', '阳', '峰', '宁', '昊', '洁', '琦', '鑫', '岩', '萌', '晨阳', '子墨', '思嘉', '晓东', '文博'];

export const QC_STAFFS = Array.from({ length: 126 }, (_, i) => {
  const name = SURNAMES[i % SURNAMES.length] + GIVEN[Math.floor(i / SURNAMES.length) % GIVEN.length];
  return {
    id: 'QC' + String(i + 1).padStart(3, '0'),
    name,
    dept: QC_DEPTS[i % QC_DEPTS.length],
    scheme: QC_SCHEMES[(i * 3 + Math.floor(i / 12)) % QC_SCHEMES.length],
  };
});

// ---------- 确定性随机 ----------
function mulberry32(seed) {
  let a = seed;
  return function next() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const pad2 = (n) => String(n).padStart(2, '0');
const fmtDate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

// 数据窗口：截至「昨日」2026-12-08 往前 2 年（质检抽检按日稀疏命中）
export const QC_YESTERDAY = '2026-12-08';
const DAYS = 730;
const TOTAL_ROWS = 8868;

function buildDays() {
  const end = new Date('2026-12-08T00:00:00');
  const list = [];
  for (let i = DAYS - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setDate(end.getDate() - i);
    list.push(fmtDate(d));
  }
  return list;
}

// ---------- 主列表：员工 × 会话日期 的命中记录 ----------
function buildRows() {
  const rnd = mulberry32(20261209);
  const days = buildDays();
  const rows = [];

  QC_STAFFS.forEach((staff) => {
    days.forEach((date) => {
      if (rnd() > 0.098) return; // 抽检稀疏：约 10% 的「员工 × 日」存在命中记录
      const ruleCount = 1 + Math.floor(rnd() * 3); // 1~3 条规则命中
      const picked = [];
      while (picked.length < ruleCount) {
        const idx = Math.floor(rnd() * QC_RULES.length);
        if (!picked.includes(idx)) picked.push(idx);
      }
      const rules = picked.map((idx) => ({
        ruleId: QC_RULES[idx].id,
        hits: 1 + Math.floor(rnd() * 3), // 单规则命中 1~3 次
      }));
      const hits = rules.reduce((s, r) => s + r.hits, 0);
      const severity = rules
        .map((r) => QC_RULES.find((x) => x.id === r.ruleId).severity)
        .sort((a, b) => SEVERITY_RANK[b] - SEVERITY_RANK[a])[0];
      rows.push({
        id: `QI${String(rows.length + 1).padStart(5, '0')}`,
        staffId: staff.id,
        staffName: staff.name,
        dept: staff.dept,
        scheme: staff.scheme,
        date,
        hits,
        severity,
        rules,
        checkTime: `${date} ${pad2(9 + Math.floor(rnd() * 12))}:${pad2(Math.floor(rnd() * 60))}`,
      });
    });
  });

  // 按会话日期倒序（同日按质检时间倒序），并裁剪到 8868 条
  rows.sort((a, b) => (a.date === b.date ? (a.checkTime < b.checkTime ? 1 : -1) : (a.date < b.date ? 1 : -1)));
  return rows.slice(0, TOTAL_ROWS);
}

export const qcRows = buildRows();

// 数据覆盖的会话日期区间（供弹窗「全部」口径展示）
export const QC_DATE_RANGE = (() => {
  const dates = qcRows.map((r) => r.date).sort();
  return { start: dates[0], end: dates[dates.length - 1] };
})();

// ---------- 统计概览（由列表数据实时聚合） ----------
const uniqCount = (arr) => new Set(arr).size;

export function getQcStats() {
  const yesterdayRows = qcRows.filter((r) => r.date === QC_YESTERDAY);
  return {
    yStaff: uniqCount(yesterdayRows.map((r) => r.staffName)),
    yDept: uniqCount(yesterdayRows.map((r) => r.dept)),
    yHits: yesterdayRows.reduce((s, r) => s + r.hits, 0),
    tStaff: uniqCount(qcRows.map((r) => r.staffName)),
    tDept: uniqCount(qcRows.map((r) => r.dept)),
    tHits: qcRows.reduce((s, r) => s + r.hits, 0),
  };
}

// ---------- 规则明细查询 ----------
// date 为空 → 该员工全部会话日期（点「员工姓名」）；date 有值 → 该员工当日（点「命中次数」）
export function getStaffRules(staffName, date) {
  const matched = qcRows.filter((r) => r.staffName === staffName && (!date || r.date === date));
  const map = new Map();
  matched.forEach((r) => {
    r.rules.forEach(({ ruleId, hits }) => {
      const rule = QC_RULES.find((x) => x.id === ruleId);
      const cur = map.get(ruleId) || { ...rule, hits: 0, sessions: 0 };
      cur.hits += hits;
      cur.sessions += 1;
      map.set(ruleId, cur);
    });
  });
  const rules = [...map.values()].sort((a, b) => b.hits - a.hits);
  return {
    ruleCount: rules.length,
    totalHits: rules.reduce((s, r) => s + r.hits, 0),
    rules,
  };
}

// ---------- 原始会话消息（点「查看详情」） ----------
const SESSION_CONTENTS = [
  '您好，资产配置要结合您的风险承受能力、投资目标和投资期限来综合考虑。您能和我说说您的投资目标和能接受的风险程度吗？',
  '当然可以，黄金有一定的保值和避险功能，您可以拿出 10%－15% 的资金，也就是 20－30 万投资黄金相关产品，比如黄金 ETF。不过黄金价格也会有波动，要综合考虑。',
  '如果您是投资实体房产，要考虑房产的位置、市场前景等因素，投资金额较大且流动性较差，一般占家庭总资产比例不宜超过 50%。',
  '您可以先做一份风险测评，我再根据测评结果为您推荐合适的产品组合，这样更贴合您的实际情况。',
  '这款产品的历史业绩不代表未来收益，投资前请仔细阅读产品说明书与风险揭示书，确认后可在我这边直接办理。',
  '建议您把资金分散配置在固收、权益与黄金等不同资产上，降低单一市场波动对整个组合的影响。',
];

export function getRuleSessions(staffName, ruleId, date) {
  const matched = qcRows
    .filter((r) => r.staffName === staffName && (!date || r.date === date) && r.rules.some((x) => x.ruleId === ruleId))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const list = [];
  matched.forEach((row) => {
    const hits = row.rules.find((x) => x.ruleId === ruleId)?.hits || 0;
    const seed = mulberry32(hashStr(`${staffName}|${ruleId}|${row.date}`));
    const count = hits * 2 + 1; // 每条命中对应 2 段相关会话，外加 1 段上下文
    for (let i = 0; i < count; i++) {
      const hour = Math.max(8, 20 - Math.floor(i / 3));
      const minute = [55, 35, 10][i % 3];
      list.push({
        id: `${row.id}-${i}`,
        time: `${row.date} ${pad2(hour)}:${pad2(minute)}`,
        content: SESSION_CONTENTS[Math.floor(seed() * SESSION_CONTENTS.length)],
      });
    }
  });
  return list;
}
