// Explicit clues seed the picker. A user's change, including clearing a suggestion,
// takes precedence as long as the brief stays in the same task.
const hints={
 '独自出发':/独自|一个人(?:去|出发|玩|旅行|旅游|出行)|独行|独旅|单人游/,
 '两个人':/两个人|俩人|情侣|夫妻|两人|我俩|蜜月|男女朋友|男朋友|女朋友|(?:和|跟|带)(?:女友|男友|伴侣|爱人|对象)/,
 '朋友同行':/(?<!男|女|小)朋友(?!圈)|闺蜜|同学|同事|好友|兄弟|搭子/,
 '全家同行':/一家[人三四五两]|家庭游|亲子|全家|父母|爸妈|家人|小朋友|孩子|带娃|长辈/,
 '轻松闲逛':/慢游|慢节奏|悠闲|轻松|松弛|慢慢逛|不(?:想|要)?(?:太)?赶|休闲|闲逛|少走路|少步行/,
 '高效游览':/特种兵|高效|多逛|紧凑|尽量多|多打卡/,
 '深度体验':/深度|沉浸当地|小众路线/,
 '街巷美食':/美食|吃喝|吃货|小吃|餐馆|好吃|夜市|探店|吃遍|街边摊/,
 '自然风光':/山水|自然风|大自然|风景|徒步|户外|爬山|看海|海边|湖光|野外|森林|山景|海岛/,
 '人文艺术':/人文|艺术|博物馆|历史|古迹|看展|美术馆|展览|古建|文化景点/,
 '当地生活':/烟火气|当地生活|本地生活|市井|居民区|菜市场|本地人|当地人|融入当地/,
 '极简留白':/留白|极简|简约/,'杂志排版':/杂志|编辑风/,'科技暗色':/科技暗色|暗色|深色科技/,'温暖复古':/复古|怀旧/,
 '细腻微动效':/微交互|微动效/,'滚动叙事':/滚动叙事|滚动驱动|ScrollTrigger/i,'静态优先':/静态优先|纯静态|无动画|不要(?:动画|动效)/,'沉浸式 3D':/三维|\b3d\b|3D展示|沉浸式3d/i,
 '可运行原型':/可运行.{0,3}原型|交互原型/,'完整源码':/完整(源)?代码|完整源码/,'视觉设计稿':/设计稿|高保真/,'信息架构':/信息架构/,
 '电影摄影':/电影感|电影摄影/,'极简平面':/极简平面|极简海报/,'水彩插画':/水彩/,'未来三维':/未来三维|未来感3d/i,
 '黄昏逆光':/黄昏逆光|日落逆光/,'霓虹冷光':/霓虹|蓝紫冷光/,'强烈明暗':/明暗对比|强烈明暗/,'柔和自然光':/柔和自然光|柔光/,
 '横向 16:9':/16[:：]9(?!\d)/,'竖向 9:16':/9[:：]16/,'方形 1:1':/(?:^|\D)1[:：]1(?!\d)|正方形|方形构图/,'竖向 3:4':/3[:：]4/,
 '普通读者':/普通读者|大众读者/,'专业同行':/同行|业内人士/,'决策者':/决策者|管理层|写给老板/,'同龄朋友':/同龄人|同龄朋友/,
 '温柔克制':/温柔克制/,'客观专业':/客观专业/,'自然真诚':/自然真诚/,'轻松幽默':/幽默|搞笑|诙谐/,
 '约 500 字':/(?:^|\D)500\s*字/,'约 1000 字':/(?:^|\D)1000\s*字/,'150 字以内':/150\s*字以内/,
 '从零开始':/零基础|从零|新手入门|小白/,'有些基础':/有些基础|有一定基础/,'进阶学习':/进阶/,
 '15 分钟':/(?:每天|每日|一天).{0,4}(?:15分钟|一刻钟)/,'30 分钟':/(?:每天|每日|一天).{0,4}(?:半小时|30分钟)/,
 '1 小时':/(?:每天|每日|一天).{0,4}[一1]小时/,'2 小时':/(?:每天|每日|一天).{0,4}[两二2]小时/,
 '研究论文':/研究论文|研究型论文|实证论文|原创研究|原著论文|研究性论文/,
 '综述论文':/综述|literaturereview/i,
 '学位论文':/毕业论文|学位论文|硕士论文|博士论文|本科论文|硕博论文|大论文|硕士毕业|博士毕业|\b(thesis|dissertation)\b/i,
 '课程论文':/课程论文|结课论文|期末论文|课程作业|课程小论文/,
 '初步想法':/初步想法|只有.{0,5}(?:想法|思路|方向)|刚有.{0,4}想法|从零开始|还没选题|尚未选题/,
 '参考文献':/(?<!没)(?:提供|基于|根据|已有|现有|手上有|手头有|整理了|参考了|有)[^。，]{0,8}(?:文献|参考资料)|(?:文献|参考资料)(?:已|已经)?(?:收集|整理)好/,
 '研究数据':/(?<!没)(?:提供|基于|根据|已有|手上有|手头有|整理了|有)[^。，]{0,8}数据|(?:数据|结果)(?:已|已经)?(?:测完|整理好|收集好)/,
 '已有初稿':/(?<!没)(?:已有|现有|有了|写好|写完|提供|给出|根据|有)[^。，]{0,6}(?:初稿|草稿|原稿)|(?:初稿|草稿)(?:已|已经)?(?:完成|写好|写完)|(?:润色|修改|改写)(?:我|这|以下|下面|现有).{0,4}(?:论文|初稿|草稿|原文)/,
 '确定选题':/选题|拟题|题目建议|(?:定|拟|取|想).{0,8}论文题目|研究方向建议|找.{0,4}研究问题|定.{0,3}题目/,
 '搭建提纲':/提纲|大纲|章节(?:安排|结构)|论文(?:的)?框架|构建框架|列出框架|写作框架/,
 '起草正文':/起草(?:.{0,16}论文)?(?:的)?(?:正文|初稿|引言|摘要|讨论|结论)|写(?:作|出|个|篇|一篇)?(?:初稿|正文|引言|摘要|讨论|结论)|写.{0,15}论文(?:的)?(?:初稿|正文|引言|摘要|讨论|结论)/,
 '修改润色':/修改|修订|润色|校对|改写|精简|精修|改稿|优化.{0,6}(?:论文|表达)|\b(revise|polish|edit)\b/i,
 '研究生水平':/研究生水平/,'同行评审':/同行评审/,'文献综述':/文献综述/,'寻找研究空白':/研究空白/,
 'Windows':/Windows/i,'Python':/Python/i,'TypeScript':/TypeScript/i,'JavaScript':/JavaScript/i,
 '零预算':/零预算|不花钱/,'一个周末':/一个周末|这周末/,'独立完成':/独立完成/,
 '时间线':/时间线/,'对照表格':/对照表|对比表/,'分步详述':/一步步|分步详述/
};
// Every illustrated group, including one supplied by an AI template, is editable as a set.
export const multi=()=>true;
export const values=v=>[...new Set(String(v||'').split('、').map(s=>s.trim()).filter(Boolean))];
export function readTrip(text){
 const src=affirmed(text).replace(/(?:不想去|不要去|不去|别去|避免去|原本去|不想在)[^，。；\n,;]{0,15}?(?=改去|想去|选择去|[，。；\n,;]|$)/g,' ');
 const days=src.match(/(?:^|[^每隔月\d])((?:[一二两三四五六七八九十]{1,3}|\d{1,2})\s*(?:天|日(?=游|行程|旅行|[一二三四五六七八九十两\d]+[晚夜]))(?:\s*[一二两三四五六七八九十\d]{1,2}[晚夜])?)(?!期|常|本|月|光|前|后)/)?.[1]||'';
 const amount=src.match(/((?:人均|每人|总计|总共|总)?\s*(?:预算|花费|经费)\s*(?:是|控制在|在|不超过|约|为|以内|[:：])?\s*(?:[￥¥$]|人民币)?\s*\d+(?:\.\d+)?(?:\s*[-~至到]\s*\d+)?\s*(?:万元|千元|万|千|元|块钱?|人民币|美元|港币|美金|k)?(?:以内|左右)?)/i)?.[1]||src.match(/(?:人均|每人)\s*\d+\s*(?:元|块|港币|美元|人民币)/)?.[0]||'';
 const raw=src.match(/(?:目的地(?:是|为|[:：])?|前往|去|到|在(?=[\u4e00-\u9fa5]{2,6}玩))([\u4e00-\u9fa5]{2,8}?)(?=旅游|游玩|旅行|玩|度假|出差|看|逛|拍|过|住|吃|走|打卡|自由行|跟团|和朋友|跟朋友|[一二三四五六七八九十两\d]日游|[一二三四五六七八九十两\d]天|[，。！？,、\s]|$)/)?.[1]||
 src.match(/(?:^|做个|做一个|安排|规划|制定|一份|个)([\u4e00-\u9fa5]{2,6}?)(?=自由行|[一二三四五六七八九十两\d]日游|旅行攻略|旅游攻略|旅游规划|旅行计划|[一二三四五六七八九十两\d]天游)/)?.[1]||'';
 const destination=/^(?:一个|哪里|哪儿|旅游|旅行|国外|地方|景点|玩|一个人|什么|一趟|一下|个|周末|爬山|带|看看|海边|自驾|想|我|给|做|帮|最|的|去|计划|家庭|朋友|亲子|安排|写)|(?:想|推荐|规划|计划|制定|周末|路线|朋友|适合|快点|一下|地铁|酒店|附近|出行|假期|假日|攻略|不去)/.test(raw)?'':raw;
 return {destination,days,budget:amount.trim().replace(/^(?:预算|花费|经费)[是为:：\s]*/,'').replace('预算','').trim()}
}
export function inferChoices(text,rows){
 const result={};
 const clean=affirmed(text).replace(/\s+/g,'').replace(/(?:不要|避免|拒绝|不想|不用|不吃|不喜欢|排除|禁止|(?<!特|分|区|识)别|不去|不需要|不考虑|不选|不写|无需|没有|不是|取消)(?!太?赶)[^，,。；\n]*/g,'');
 for(const [k,...opts] of rows){
   const found=opts.filter(v=>Object.hasOwn(hints,v)?hints[v].test(clean):clean.includes(v.replace(/\s/g,'')));
   if(k==='同行人'&&found.includes('全家同行')&&found.includes('朋友同行')&&/小朋友/.test(text))found.splice(found.indexOf('朋友同行'),1);
   if(k==='同行人'&&found.includes('两个人')&&/两个人|情侣|夫妻|蜜月/.test(text))result[k]='两个人';
   // Keep auto-detection conservative even though manual picks can be combined.
   else if(found.length===1||k==='偏好'&&found.length)result[k]=found.join('、')
 }
 return result
}
export function reconcile(d,t,rows){
 const family=rows[0][0],fresh=d.prefFamily&&d.prefFamily!==family;
 d.prefFamily=family;
 if(fresh){d.selected={};d.manual={};d.trip={};d.inferred={};d.manualTrip={}}
 const current=d.workingIdea??d.idea;
 const inferred=inferChoices(current,rows);
 d.manual??={}; d.manualTrip??={};
 const next={};
 for(const [k,...opts] of rows){
   const keep=values(d.selected[k]).filter(v=>opts.includes(v)).join('、');
   if(keep&&d.inferred?.[k]!==d.selected[k])d.manual[k]=true;
   const v=d.manual[k]?keep:inferred[k];
   if(v)next[k]=v
 }
 d.inferred=inferred;d.selected=next;
 if(t.id==='trip-planning'){
   const parsed=readTrip(current);d.trip??={};
   for(const k of ['destination','days','budget']){
     if(!d.manualTrip[k])d.trip[k]=parsed[k]
   }
   d.autoTrip=parsed
 }else{d.trip={};d.autoTrip={};d.manualTrip={}}
}
function setManual(d,k,next){
 if(next.length)d.selected[k]=next.join('、');else delete d.selected[k];
 d.manual??={};
 d.manual[k]=true
}
export function setChoice(d,k,v){
 const active=values(d.selected[k]);
 setManual(d,k,active.includes(v)?active.filter(x=>x!==v):[...active,v])
}
export function setAllChoices(d,[k,...opts]){
 const active=values(d.selected[k]);
 setManual(d,k,opts.every(v=>active.includes(v))?[]:opts)
}
export function tripFact(trip={}){
 const days=String(trip.days||'').trim();
 return [trip.destination?.trim()||'',days+(/^\d+$/.test(days)?'天':''),trip.budget?.trim()?'预算 '+trip.budget.trim():''].filter(Boolean).join(' · ')
}
export function suggestion(row,d){
 const [key,...opts]=row;
 const best={同行人:'两个人',节奏:/全家|轻松|闲逛|小孩|老人|父母/.test(d.idea+JSON.stringify(d.selected))?'轻松闲逛':'深度体验',
  偏好:values(d.selected['节奏']).includes('轻松闲逛')?'当地生活':'人文艺术',画幅:'横向 16:9',画面风格:'电影摄影',视觉风格:'极简留白',交付范围:'可运行原型',
  论文类型:'研究论文',现有材料:'初步想法',写作任务:values(d.selected['现有材料']).includes('已有初稿')?'修改润色':d.selected['现有材料']==='初步想法'?'确定选题':'搭建提纲',
  篇幅:'约 500 字',语气:'自然真诚',阅读深度:'研究生水平',每天投入:'30 分钟',语气风格:'自然真诚',详细程度:'简短清晰'};
 const sorted=[...new Set([...values(d.inferred?.[key]),best[key],...opts].filter(v=>opts.includes(v)))];
 const active=values(d.selected[key]),i=sorted.indexOf(active.at(-1));
 return [...sorted.slice(i+1),...sorted.slice(0,Math.max(i,0))].filter(v=>!active.includes(v))
}

// A template can inform a question or a proposed next step, but it is never
// a source of stated requirements. Always keep the evidence in the user's words.
const fields=['goal','scene','need','limit','style','unknown','output'];
const duration=/(?:预算|经费|限时|用时|人均|总共|只能|只有|大概|大约|约|不超(?:过)?|最多|至少|至多|控制在|少于|不低于|不到|每天|每人|[¥￥$]){0,3}\s*(?:\d[\d,.]*|[半一二两三四五六七八九十百千万]{1,8})(?:\s*[-~～到至]\s*[\d,.一二两三四五六七八九十百千万]{1,12})?\s*(?:个?半?小时|分钟|秒钟?|页|张|字|个?月|周|天|晚|[万千百kK]?[元块]|美元|人民币|块钱|人(?!像|物)|[kK]|[万千百])(?:左右|上下|以内|以下|以上|为限|就好|内|外)?/;
const restricted=/预算|经费|成本|[¥￥$]\d|限时|截止|最迟|时间不够|时间很赶|时间紧|不花钱|自费|免费|不[许可要能用准想必需]|禁止|避免|(?<!特|分|级|区|告|识|离)别(?!人|的)|仅[限用]|必须|不超过|最多|至少|限制|限于|上限|下限|不超|控制在|只用|走路|不赶|不限|只[有能]|[0-9]+[:：x×][0-9]+|(?:明天|今天|后天|周[一二三四五六日天]|[0-9]+号)[^，]{0,6}(?:前|交|截止|要用)/;
const aesthetic=/风格|调性|语气|口吻|色调|配色|字体|画风|审美|质感|氛围|留白|好看|简[洁约明单]|干净|清爽|商务|严谨|不夸张|文艺|简短|科技风|清新|极简|大气|精致|花哨|花里胡哨|太花|太满|克制|高级|简陋|复古|前卫|电影感|设计感|杂志|科技感|未来感|插画风|水彩|手绘|写实|莫兰迪|[冷暖]色|[蓝红绿黑白紫粉橙金灰]色|蓝白|黑白|自然光|柔和|明亮|深色|浅色|暗色|活泼|可爱|酷炫|炫酷|温暖|幽默|正式|严肃|轻松点|自然点|口语|官腔|[aA][iI]味|专业点|学术风|minimalist/i;
const context=/场景|受众|对象是|用于|用来|给.{1,15}(?:看|听|讲|汇报|展示|介绍|用|发)|面向|针对|发[给到在]|放[到在]|投[到放]|[台墙]上|预算会|组会|课堂|路演|答辩|展会|开会|汇报会|[例年晨]会|小红书|朋友圈|抖音|公众号|微博|手机(?:上|端|看|用)|电脑(?:端|上)|移动端|老板|导师|领导|客户|教授|老师|同学|同事|同伴|家人|带爸妈|爸妈|父母|带孩子|一个人|两个人|朋友一起|朋友|情侣|小孩|孩子|长辈|学生|[和带跟]我?[^，]{1,6}一起|手头|已有|乱|零散|基础差|零基础|新手|明天|后天|下周|周末|下个月|假期/;
const format=/PPTX?|幻灯片|打底稿|初稿|底稿|短视频|散文|人像|电商主图|标志|效果图|仪表盘|手机应用|小工具|对照表|信息图|演示文稿|演讲稿|讲稿|逐页稿|提纲|大纲|摘要图|摘要|思维导图|开题报告|研究报告|文献综述|论文|读书笔记|读后感|报告|文章|文案|邮件|海报|宣传图|插画|图片|照片|视频|脚本|口播稿|设计稿|原型|源码|源代码|代码|网页|网站|官网|独立站|落地页|小程序|工作簿|对比表|表格|路线图|行程表|路线表|日程表|清单|攻略|计划书|流程图|分镜|方案|流程表|Markdown|PDF|Excel|Word|docx?|xlsx?|HTML|JSON|JPG|PNG|SVG|CSV|logo/i;
const action=/安排.{0,12}(?:游|旅行|行程)|[一二两三四五六七八九十\d]+日游|(?:还是|改为|改成|只想)?做\s*(?:PPT|海报|网站|汇报)|想(?:要|弄|做|搞|去|搭|写|办|画|先|给|让|开|学|解决|把|知道)|想看|写产品|撰写|打算|目标|目的|实现|需要|我[要得]|帮我|[做弄写搞画拍办出]一?[本个套份张篇封期座]|制作|设计|创建|策划|构建|搭建|开发|优化|规划|解决|组织|学习|学会|搞懂|搞清|弄懂|分析|梳理|解释|整理|总结|精读|理解|解读|提炼|撰写|起草|修改|润色|发布|推出|宣传|推广|汇报|演讲|写作|旅行|旅游|出游|玩.{0,5}天|去.{1,6}玩|验证|比较|申请|准备|提高|提升|增加|减少|降低|转化|卖出|吸引|说服|让.{1,10}(?:能|看|听|懂|愿|买|知道)|\b(?:build|create|write|make|design|plan)\b/i;
const benefit=/希望|重点|解决|最想|真正想|目的是|目标是|提升|提高|增加|减少|降低|转化|吸引|说服|让.{1,12}(?:能|看|听|懂|买|愿|知道|下单|理解|挑选|自己)/;
const functionHint=/^能|单手|看出|想让|支持|功能|提供|保留|包括|包含|加上|需要有|要有|要能|需要能|想要有|还[得要需]|可以|能不能|最好|一键|自动|可编辑|想先|想看|侧重|尤其|优先|想吃|想玩|美食|风景|慢一点|轻松游|深度游/;
const excluded=/不要|禁止|不(?:想|用|能|必|需|打算|是)|(?<!特|分|级|区|告|识|离)别(?!人|的)|避免|不准|不去|不吃|不做|不写|不选|不喜欢|无需|拒绝|排除|不能|不会|没有|不考虑|取消|去掉/;
const uncertain=/^(?:可能|也许|要不(?!超过)|或许|如果|假如|假设|要是|万一|说不定|有可能|好像)|暂定|也许|可能|或许|大概会|考虑用|如果|假如|万一|要是|看情况|拿不准|不一定|不确定|没(?:想好|定|决定|确定)|未定|还在想|待定|犹豫|纠结|要不要|不知道|说不准|再说吧|二选一|或者.*(?:吧|都行)|还是.+[?？]|[?？]$/;
const retract=/^(?:不对|算了|说错了?|写错了?|打错了?|等一下|重新来|前面.+不算)/;
const replacement=/^(?:现在|那|算了|不对|最终|最后|还是|那就|改主意了|后来|其实|应该){0,3}(?:改[成为用做写到]|换[成做用]|改一下|而是|还是(?:做|写|用|要|想|改)|决定用|定为)/;
const historical=/^(?:起初|本来|原本|一开始|最开始|之前|原来)(?:是|我|还|打算|想|准备|要|计划|说)/;
const filler=/^(?:(?:[嗯呃啊哎额唉哈]|那个|怎么说呢|就是说|然后呢|对了|就是那个|话说|这个嘛|那个啥|其实吧|大概就是|你知道吧)[…\s]*)+/;
const clean=s=>s.trim().replace(filler,'').trim();
const unique=s=>s.replace(/[\s，,。！？?!、；;…]+/g,'').toLowerCase();

function splitIdea(idea){
 const parts=[];
 let justRetracted=false;
 // Preserve decimal points, thousands separators and explicitly linked conditions.
 const chunks=idea.split(/(?:[\r\n，。；;！!…]+|\s+[/|｜]\s+|,(?!\d{3}(?:\D|$))|(?<=[?？])|(?=而是(?:想|要|做|写)|不对[，,]|(?:还是|现在|最后)改[成用为]|(?<=[篇稿报站色元页字钟])改[成用为])|(?<![不别没约限要给用仅超前在于算费均是按和为或￥¥$])\s+(?=预算|别|不要|给[\u4e00-\u9fff]|下周|明天|组会|老板|导师|不对|还是|想[做弄写要]|[弄做搞写]一?个|改成|最好|只要|必须|风格|极简|干净|清爽|PPT|PDF|[一二三四五六七八九十\d]+\s*[分钟天页字]))/iu);
 for(const chunk of chunks){
  let s=clean(chunk);
  if(!s||/^(?:然后|说实话|我想想|对|就这样|好的?|就这些|就|唔|谢谢|嗯哼|行|吧|呢|嘛|想想|我想|就是)[?？]?$/.test(s))continue;
  const back=retract.test(s),change=replacement.test(s);
  if(back||change&&!justRetracted){
   let i=parts.length-1;
   if(change&&!back){
    const kind=format.test(s)?format:aesthetic.test(s)?aesthetic:duration.test(s)||restricted.test(s)||/改成\s*\d/.test(s)?restricted:null;
    if(kind)i=parts.findLastIndex(p=>!excluded.test(p)&&(kind.test(p)||kind===restricted&&duration.test(p)));
   }
   if(i>=0)parts.splice(i,1);
   if(back)s=s.replace(retract,'').trim();
  }
  justRetracted=back&&!s;
  if(!s||historical.test(s))continue;
  parts.push(s)
 }
 return parts;
}


// Remove only clear retractions from the prompt. Keep the original punctuation,
// spacing, conditions and denials in all other passages.
export function activeIdea(idea){
 const source=String(idea??'');
 const pieces=[...source.matchAll(/[^，,。；;！？\n]+[，,。；;！？\n]*/g)];
 const drop=new Set();
 for(let i=1;i<pieces.length;i++){
   const now=pieces[i][0].replace(/[，,。；;！？\n]+$/,'').trim();
   const cue=/^(?:不对|说错了?|写错了?|打错了?|算了)$/.test(now);
   const change=cue?pieces[i+1]?.[0].trim():now;
   if(!change||uncertain.test(change)||excluded.test(change))continue;
   if(!cue&&!/^(?:还是|现在|最后|最终)?(?:改[成用为做]|换[成用做]|而是)/.test(now))continue;
   const prev=pieces[i-1][0].trim();
   if(drop.has(i-1)||uncertain.test(prev)||excluded.test(prev))continue;
   const formats=format.test(prev)&&format.test(change);
   const sameUnit=['分钟','小时','页','天','元','字','秒'].some(u=>prev.includes(u)&&change.includes(u));
   const budget=/预算|经费/.test(prev)&&/\d/.test(change);
   if(!cue&&!formats&&!sameUnit&&!budget&&!(aesthetic.test(prev)&&aesthetic.test(change)))continue;
   if(context.test(prev)||format.test(prev)&&!formats&&sameUnit)continue;
   drop.add(i-1);
   if(cue){drop.add(i);i++}
 }
 let result=source;
 for(const j of [...drop].reverse()){
   const row=pieces[j];
   result=result.slice(0,row.index)+result.slice(row.index+row[0].length)
 }
 return result.trim()?result:source
}

// Do not preselect cards or fill itinerary fields from a tentative fragment.
function affirmed(text){
 return splitIdea(text).filter(s=>!uncertain.test(s)).join('，');
}

function openQuestion(s){
 if(/预算|花费|多少钱/.test(s))return '预算有上限吗？';
 if(/目的地|去哪/.test(s))return '想去哪里？';
 if(/页数|几页/.test(s))return '希望控制在多少页？';
 if(/时间|时长|多久|几天/.test(s))return '可用的时间有多长？';
 if(/风格|视觉|配色|颜色/.test(s))return '喜欢什么风格，有参考作品吗？';
 if(/主题|选题|方向|题目/.test(s))return '有没有想优先尝试的主题？';
 if(/读者|人群|受众/.test(s))return '主要给谁看？';
 return ''
}

// Surface one useful next step for common briefs without presuming a hard requirement.
function nextStep(s,t,has){
 if(!has('goal')&&!has('output'))return ['','最希望这件事帮你解决什么问题？'];
 if(/汇报|答辩|演讲|幻灯片|ppt/i.test(s)||t?.id==='presentation'&&!has('output')){
   const tip=/数据.{0,8}(?:乱|散)|素材.{0,8}(?:乱|散)/.test(s)?'先把零散数据整理成支撑结论的图表':'按听众最关心的问题组织汇报';
   return [tip,benefit.test(s)?'有哪些材料可以支撑核心观点？':'希望听众记住哪一个结论？']
 }
 if(/论文|文献|综述|学术/.test(s)){
   const read=t?.id==='paper-reading'||/精读|读懂|解读/.test(s);
   return read?['整理研究问题、证据与局限之间的关系','最想读懂哪一部分？']:
    ['先梳理论点和已有证据，再补充缺口',/数据|材料|参考文献|草稿|初稿|手头/.test(s)?'希望围绕哪个研究问题展开？':'手头有哪些数据、文献或草稿？']
 }
 if(/旅行|旅游|出游|行程|游玩|自由行|周末游|玩.{1,4}天|想去.{1,7}天/.test(s)||t?.id==='trip-planning'){
   const {destination,days,budget}=readTrip(s);
   return ['把邻近的地点排在一起，减少折返',!destination?'想去哪里？':!days?'计划玩几天？':!budget&&!/预算|不限/.test(s)?'预算有上限吗？':'有什么一定想体验的项目？']
 }
 if(/网站|网页|独立站|落地页|商城|官网/.test(s)&&t?.id!=='debugging'){
   const shop=/销售|卖|购买|商品|购物车|下单|电商|商城|网店/.test(s);
   return [shop?'把商品信息、选款和下单串成一条清晰的路径':'让访客在首屏就能找到关键操作',has('need')&&shop?'要展示哪些商品或服务？':has('scene')?'访客打开后，最希望他们做什么？':'主要给哪些人使用？']
 }
 if(/海报|招贴|插画|图像/.test(s)||t?.cat==='image'&&!has('output')){
  return [/海报|招贴/.test(s)?'突出主标题和关键信息，方便远看辨认':'用光影和构图突出画面主体',has('scene')?'画面里必须保留哪些元素？':'这张图会用在哪里？']
 }
 return ['',!has('scene')?'这份成果主要给谁，在什么情况下用？':!has('output')?'最后希望拿到什么形式的成果？':'做到什么程度就算满意？']
}

// When a model quotes only the positive half of a restriction, never admit
// the fragment as evidence. The full clause can still be classified below.
function verifyClaim(parts,x){
 if(x.quote!==x.text)return false;
 return parts.some(s=>{
   const i=s.indexOf(x.text);
   if(i<0||uncertain.test(s))return false;
   if(excluded.test(s)&&(!excluded.test(x.text)||!['limit','style'].includes(x.field)))return false;
   if(s===x.text)return true;
   const before=s.slice(0,i),after=s.slice(i+x.text.length);
   if(/[\d.万千百]$/.test(before)&&/^\d/.test(x.text)||/\d$/.test(x.text)&&/^\d/.test(after))return false;
   return !/(?:约|只|最多|至少|限|必须|最好|以内|以上|以下|左右|前|内)$/.test(before)&&!/^(?:以内|以上|以下|左右|前|内|而已)/.test(after)
 })
}

export function extractIntent(idea,t,analysis){
 const parts=splitIdea(typeof idea==='string'?idea.slice(0,4800):'');
 const certain=parts.filter(s=>!uncertain.test(s)),positive=certain.filter(s=>!excluded.test(s)).join('，');
 const facts=[],proposals=[],questions=[];
 const add=(list,field,origin,text,quote='')=>{
   if(typeof text!=='string')return;
   text=text.trim();
   if(!text||text.length>160||/[\u0000-\u001f]/.test(text))return;
   const key=unique(text);
   if(!key||facts.some(v=>unique(v.text)===key)||origin!=='explicit'&&list.some(v=>unique(v.text)===key))return;
   if(list.filter(v=>v.field===field).length>=3)return;
   list.push({field,origin,text,quote:origin==='explicit'?text:quote})
 };
 const has=field=>facts.some(v=>v.field===field);
 for(const x of Array.isArray(analysis)?analysis.slice(0,30):[]){
   if(!x||!fields.includes(x.field)||typeof x.text!=='string'||x.text.length>160)continue;
   if(x.origin==='question'&&x.field==='unknown')add(questions,'unknown','question',x.text);
   if(x.field==='unknown')continue;
   if(x.origin==='inferred')add(proposals,x.field,'inferred',x.text,typeof x.quote==='string'&&x.quote&&x.quote.length<=120&&parts.some(s=>s.includes(x.quote))?x.quote:'');
   if(x.origin==='explicit'&&verifyClaim(parts,x))add(facts,x.field,'explicit',x.text)
 }
 const known=(k,v)=>{
   if(v&&!facts.some(x=>x.field===k&&(v.includes(x.text)||x.text.includes(v))))add(facts,k,'explicit',v)
 };
 const candidates=[];
 for(const s of parts){
  if(uncertain.test(s)){
   const question=openQuestion(s);
   if(question)add(questions,'unknown','question',question);
   else if(/(?:也许|可能|要不|或许|好像|有可能)/.test(s)){
    const field=aesthetic.test(s)?'style':duration.test(s)||restricted.test(s)?'limit':format.test(s)?'output':action.test(s)?'goal':'need';
    add(proposals,field,'inferred',s);
   }
   continue
  }
  const neg=excluded.test(s);
  if(neg){known(aesthetic.test(s)?'style':'limit',s);continue}
  const metric=duration.exec(s)?.[0].trim(),out=format.exec(s)?.[0];
  const primary=action.test(s)||benefit.test(s)||replacement.test(s)&&out;
  const look=aesthetic.test(s),scene=context.test(s),bound=restricted.test(s)||metric||/^(?:改成|改为|换成)\s*\d/.test(s);
  const feature=functionHint.test(s);
  if(primary&&!/^(?:只要|给我|最后|输出|导出|交付|格式)/.test(s))candidates.push(s);
  if(look&&!primary)known('style',s);
  else if(bound&&!primary)known('limit',s);
  else if(scene&&!primary)known('scene',s);
  else if(feature&&!primary)known('need',s);
  if(primary&&metric&&!/^(?:一|1)张$/.test(metric))known('limit',metric);
  if(primary)known('scene',s.match(/(?:明天|后天|下周|周末|下个月)?(?:面向|给|针对|带|跟|和|向)[^，]{0,10}?(?:爸妈|父母|导师|老板|客户|同学|学生|上班族|中生|[家友]人|老师|领导|用户|人群|听众|朋友|合作方)|组会上?|答辩现场|课堂上?|路演|朋友圈|公众号|小红书|抖音|周末|下周|明天/)?.[0]);
  if(primary&&look&&!/为什么|解释|分析/.test(s))known('style',aesthetic.exec(s)?.[0]);
  if(out&&!/已有|现有|参考|手头|基于|根据|分析这|读懂|精读|解读|想让|定位|消失|用表格分析|汇报.*论文|论文.*汇报/.test(s))known('output',primary||look||scene||bound?out:s)
 }
 if(!has('goal')&&candidates.length){
  const main=candidates.find(s=>benefit.test(s))||candidates[0];
  known('goal',main);
  for(const s of candidates)if(s!==main&&functionHint.test(s))known('need',s)
 }
 for(let i=proposals.length-1;i>=0;i--)if(facts.some(f=>unique(f.text)===unique(proposals[i].text)))proposals.splice(i,1);
 const [tip,question]=nextStep(positive,t,has);
 if(!has('goal')&&has('output')&&!proposals.some(x=>x.field==='goal')&&/ppt|幻灯片/i.test(positive))add(proposals,'goal','inferred','用一份演示文稿讲清核心观点');
 if(!proposals.some(x=>!idea.includes(x.text))&&!has('need')&&tip)add(proposals,'need','inferred',tip);
 if(!questions.length)add(questions,'unknown','question',question);
 // Give every populated dimension one spot before adding secondary facts.
 const first=fields.map(k=>facts.find(x=>x.field===k)).filter(Boolean);
 const chosen=[...first,...facts.filter(x=>!first.includes(x))].slice(0,8);
 const rows=[...chosen.sort((a,b)=>fields.indexOf(a.field)-fields.indexOf(b.field)),...proposals.slice(0,2),...questions.slice(0,2)];
 return rows.filter((row,i)=>rows.slice(0,i).filter(v=>v.field===row.field).length<3)
}
