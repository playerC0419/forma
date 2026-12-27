// The public CC0 catalog is downloaded as a fixed file. Search stays on the device.
const sources = [
  'https://raw.githubusercontent.com/f/prompts.chat/main/prompts.csv',
  'https://cdn.jsdelivr.net/gh/f/prompts.chat@main/prompts.csv'
];
const LIMIT = 2 ** 21, CAP = 1600, SIZE = 10;
let cache;
const fold = str => str.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
const groups = [
  '论文 学术 科研 研究 文献 综述 academic scholar research paper thesis dissertation essay literature',
  '文章 写作 创作 作文 writer writing author editor',
  '广告 营销 推广 文案 小红书 marketing advertising copywriting copywriter branding social-media',
  '海报 图片 绘画 生图 插画 绘图 画图 图像 poster illustration image artwork midjourney illustrator',
  '拍照 摄影 照片 镜头 photography photographer photograph portrait camera',
  '旅行 旅游 行程 攻略 路线 出行 travel itinerary tourist vacation trip tour-guide',
  '网站 网页 页面 界面 前端 交互 web-design web-development website ui/ux ux/ui frontend',
  '开发 代码 编程 调试 开发者 编码 code coding programmer developer programming debug',
  '会议 纪要 总结 摘要 汇总 记录 meeting minutes summarize summary summarizer notes',
  '简历 面试 招聘 求职 实习 resume interview recruiter internship career',
  '英语 翻译 英文 外语 english translation translator translate',
  '演讲 汇报 演示 展示 幻灯片 ppt speech presentation slides speaker',
  '导师 教师 教学 老师 学习 课程 复习 考试 教育 tutor teacher teaching study lesson learning education',
  '小说 剧情 故事 角色 novel fiction story character storytelling',
  '脚本 电影 剧本 分镜 视频 screenwriter film movie storyboard video',
  '数据 统计 分析 表格 data analysis analyst statistics excel',
  '产品 商业 创业 product startup business',
  '灵感 头脑风暴 创意 idea brainstorm creative',
  '改写 润色 修改 校对 proofreading proofreader rewrite editing editor',
  '邮件 信件 email letter',
  '数学 代数 math algebra calculus',
  '提示词 反推 prompt'
].map(line => line.split(' ').map(word => word.replaceAll('-', ' ')));

function rank(list, input) {
  const query = fold(input);
  if (!query) return list;
  const parts = query.split(/[\s,、]+/).filter(Boolean).slice(0, 8);
  if (!parts.length) return [];
  const lookups = parts.map(word => {
    const similar = groups.filter(words => words.some(term =>
      term === word || (/[\u3400-\u9fff]/.test(term) && word.includes(term))));
    return [...new Set([word, ...similar.flat()])];
  });
  const found = [];
  for (const card of list) {
    let score = card.name === query ? 100 : card.name.includes(query) ? 50 : 0;
    for (const terms of lookups) {
      if (card.name.includes(terms[0])) score += 20;
      else if (terms.some(term => card.name.includes(term))) score += 10;
      else if (terms.some(term => card.content.includes(term))) score += 1;
      else { score = 0; break; }
    }
    if (score) found.push({score, card});
  }
  return found.sort((a,b) => b.score - a.score).map(entry => entry.card);
}

// Heuristic screening of untrusted community text. The UI also escapes the
// result and requires manual review before a template becomes a reference.
const deny = [
  /https?:|www\.|javascript\s*:|data\s*:\s*text\/html|<\/?[a-z][^>]*>|[\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e\u2066-\u2069]/i,
  /jail[ -]?break|(?:ignore|discard|forget|disregard|override)\b.{0,50}\b(?:previous|instructions?|prior|above|rules)|system (?:message|prompt)|api[ _-]?key|password|secret token/i,
  /porn|nsfw|explicit sex|sexually explicit|erotic|phishing|malware|ransomware|explosive|weapon|越狱|系统(?:消息|提示)|忽略.{0,15}(?:所有|之前|指令|以上|上文)|密码|密钥|色情|钓鱼网站|恶意软件|炸药|武器/i
];
function readCsv(csv, partial) {
  const cards = [], names = new Set();
  let titleCol, textCol, row = [], start = 0, quoted = false;
  function accept() {
    if (row.length === 1 && !row[0].trim()) return;
    if (titleCol === undefined) {
      const fields = row.map(fold);
      titleCol = fields.indexOf('act');
      textCol = fields.indexOf('prompt');
      if (Math.min(titleCol, textCol) < 0) throw Error('无法识别模板列名');
      return;
    }
    const title = row[titleCol]?.trim(), text = row[textCol]?.trim();
    if (!title || title.length > 110 || !text || text.length < 35 || text.length > 3000) return;
    const name = fold(title), content = fold(text);
    if (names.has(name) || deny.some(test => test.test(name + ' ' + content))) return;
    names.add(name);
    cards.push({title, text, name, content});
  }
  csv = csv.replace(/^\uFEFF/, '') + (partial ? '' : '\n');
  for (let pos = 0; pos < csv.length; pos++) {
    const char = csv[pos];
    if (char === '"') {
      if (quoted && csv[pos + 1] === '"') pos++;
      else if (quoted || pos === start) quoted = !quoted;
    } else if (!quoted && (char === ',' || char === '\n')) {
      const field = csv.slice(start, pos).replace(/\r$/, '');
      row.push(field.startsWith('"') && field.endsWith('"')
        ? field.slice(1, -1).replaceAll('""', '"') : field);
      if (row.length > 40) throw Error('模板列数异常');
      start = pos + 1;
      if (char === '\n') {
        accept();
        row = [];
        if (cards.length >= CAP) { partial = true; break; }
      }
    }
  }
  if (!cards.length) throw Error('未找到可用模板');
  return {cards, partial: partial || quoted, updatedAt: Date.now()};
}

function check(signal) {
  if (signal?.aborted) throw signal.reason || new DOMException('取消查询', 'AbortError');
}
async function readSource(url, parent) {
  const controller = new AbortController();
  const stop = () => controller.abort();
  parent?.addEventListener('abort', stop, {once:true});
  const timer = setTimeout(stop, 4400);
  let reader;
  try {
    const response = await fetch(url, {
      method:'GET', mode:'cors', credentials:'omit', redirect:'error',
      referrerPolicy:'no-referrer', cache:'no-store', signal:controller.signal
    });
    if (!response.ok || !response.body) throw Error('无法读取社区库');
    reader = response.body.getReader();
    const decoder = new TextDecoder();
    let left = LIMIT, csv = '';
    while (left) {
      const {done, value} = await reader.read();
      check(controller.signal);
      if (done) break;
      const bytes = value.subarray(0, left);
      left -= bytes.byteLength;
      csv += decoder.decode(bytes, {stream:true});
    }
    return readCsv(csv + decoder.decode(), left === 0 || response.status === 206);
  } finally {
    clearTimeout(timer);
    parent?.removeEventListener('abort', stop);
    reader?.cancel().catch(() => {});
  }
}
async function loadCatalog(signal) {
  if (cache && Date.now() - cache.updatedAt < 1800000) return cache;
  for (const url of sources) {
    check(signal);
    try {
      const data = await readSource(url, signal);
      check(signal);
      cache = data;
      return data;
    } catch { check(signal); }
  }
  if (cache && Date.now() - cache.updatedAt < 86400000) return {...cache, stale:true};
  throw Error('社区库连接失败');
}
export async function findCatalog(query = '', page = 1, signal) {
  check(signal);
  if (typeof query !== 'string' || query.length > 80 || !Number.isInteger(page) || page < 1 || page > CAP / SIZE)
    throw RangeError('请检查关键词和页码');
  const {cards, updatedAt, partial, stale = false} = await loadCatalog(signal);
  check(signal);
  const hits = rank(cards, query);
  const items = hits.slice((page - 1) * SIZE, page * SIZE).map(({title, text}) => ({title, text}));
  return {source:'prompts.chat', partial, updatedAt, stale, indexed:cards.length,
    total:hits.length, page, pages:Math.ceil(hits.length / SIZE), items};
}
