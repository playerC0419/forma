import {tripInstructions} from './trip-planner.js';
import {tripFact,values} from './preferences.js';
import {activeIdea,extractIntent} from './preferences.js';
import {templates} from './templates.js';
export const names={auto:'自动识别',write:'文字创作',image:'图像生成',web:'网站开发',other:'通用任务'};
export const styles=['严谨','平衡','创意','探索'];
export const fields={role:'角色',goal:'目标',method:'执行方法',deliver:'交付形式',checks:'验收标准'};
export const defaults={cat:'auto',style:1,mode:'new',idea:'',extra:'',selected:{},locked:{},edits:{},choice:'',sections:{},pass:0};
const phrases=[
 ['developer',/写.{0,15}(小工具|python|代码|程序|软件|插件|批处理|typescript|javascript)|开发.{0,7}(脚本|小工具)|编写.{0,5}脚本/i],
 ['study-plan',/学会|从零学|学习.{0,5}(路线|计划)|零基础/],
 ['comparison',/之间犹豫|哪个更|优劣/],
 ['business-validation',/验证.{0,6}需求|验证.{0,6}生意|商业验证/],
 ['trip-planning',/玩[一二两三四五六七八九十\d]+天|行程|旅游|旅行|出游|[一二两三四五六七八九十\d]+日游|玩几天|出行计划|自由行|周末游|自驾游|出行攻略|周边游|itinerary|vacation|trip plan/i],
 ['debugging',/定位.{0,5}原因.{0,5}修复|修复.{0,4}(网页|网站|程序|软件)/],
 ['narrative-essay',/写.{0,12}(故事|散文|随笔|小说|回忆录)/],
 ['developer',/写.{0,5}(代码|程序|爬虫|脚本工具)|自动化脚本|代码实现|用\s*(python|rust|java|golang)/i],
 ['short-video',/拍.{0,4}(视频|短片)|短视频|视频脚本|视频文案|口播/],
 ['paper-reading',/分析.{0,6}(论文|文献)|论文解读|精读文献/],
 ['professional-email',/邮件|回信|求职信|email/i],
 ['presentation',/演讲|做.{0,4}(ppt|汇报)|答辩/i],
 ['brand-copy',/写.{0,8}(文案|广告语|宣传语|推广语)|朋友圈|小红书/],
 ['poster',/海报|招贴|主视觉|poster/i],
 ['product-shot',/产品.{0,3}(摄影|主图|详情图)|拍摄.{0,6}产品|商品图/],
 ['portfolio',/作品集|个人.{0,3}(站点|网站|主页|网页)|portfolio/i],
 ['dashboard',/看板|仪表盘|dashboard/i],['landing-page',/官网|落地页/],
 ['trip-planning',/旅游|旅行|行程|游玩|旅游攻略|周末去哪|攻略/],
 ['study-plan',/学习计划|自学|备考|学习路线/],
 ['business-validation',/市场调研|竞品分析|商业计划|验证需求/],
 ['ideation',/不知道做什么|不知道该做什么|做点.{0,6}东西|没想好|给.{0,2}灵感|脑暴/],
 ['illustration',/插画|手绘|绘本|卡通/],['cinematic-city',/未来城|城市夜景/]
];
const classes=[
 ['write',/写(一|个|篇|作|出|封)|文章|笔记|文案|报道|书评|日志|论文|文献|散文|故事|公众号|总结|文章|写给|小说|博客|策划书|研究报告|article|write an? /i],
 ['web',/网站|网页|界面|做个站|独立站|游戏|网站开发|前端|后端|客户端|\b(ui|app|website|site|html|css|react|js|tool|program|web)\b/i],
 ['image',/画(一|图|面|幅|个|出)|图像|绘制|生成.{0,10}(图|照片)|相片|摄影|壁纸|绘画|画风|风格图|文生图|海报|图片|图标|标志|logo|image|photo|draw|render|illustration|wallpaper/i],
 ['other',/计划|方案|策划|分析|学习|调研|规划|帮我选/]
];
const common={
 write:{id:'writing',title:'文章写作',cat:'write',role:'内容编辑',method:'从读者最关心的问题切入，用具体事例支撑主要观点。每段只推进一个想法，衔接自然。',deliver:'给出可直接使用的成稿，按内容需要组织层次。',checks:'逐项核对事实、专有名词和篇幅要求，删掉重复铺垫和空泛口号。'},
 web:{id:'site',title:'网站设计',cat:'web',role:'产品设计师与前端工程师',method:'先梳理用户进入页面后最想完成的动作，再围绕这个动作安排信息层级、导航、版式和反馈。',deliver:'交付可以实际操作的页面，兼顾手机和桌面，包含关键交互的成功与失败状态。',checks:'逐个检查按钮与表单，确保键盘可操作，窄屏没有遮挡和横向溢出。'},
 image:{id:'picture',title:'画面设计',cat:'image',role:'视觉创作指导',method:'明确主体的姿态和位置，用光线方向、材质反射与前后景关系组织视线，背景只保留与主题有关的细节。',deliver:'创作一幅主体清晰、光影统一的完整画面。',checks:'检查物体边缘、透视、比例与投影，避免额外的水印和未要求的文字。'},
 other:templates.find(t=>t.id==='general')
};
function rate(t,s){
 return t.tags.reduce((a,v)=>a+(s.includes(v.toLowerCase())?Math.min(v.length,5):0),0);
}
// The deliverable decides the template. A paper can also be source material
// for a talk, an email or a website, or the topic of a different paper.
function academicTask(text,cat){
 if(!/论文|文献|综述|学术写作|学术文章|学术稿件|\b(?:thesis|dissertation|paper|manuscript|literature review|academic writing)\b/.test(text))return;
 const s=text.replace(/(?:不是要?|不想|不要|无需|不用|不需要)[^，,。；\n]{1,35}?(?=而是|只想|只要|[，,。；\n]|$)/g,'');
 if(cat==='auto'&&/(?:论文|文献|综述).{0,12}(?:网站|网页|平台|小程序|软件|插件|工具|app|website)/.test(s)
   &&!/(?:网站|网页|平台|小程序|软件|插件|工具|app|website).{0,12}的(?:论文|综述)/.test(s)){
   if(/小程序|app/.test(s))return 'mobile-app';
   return /网站|网页|website/.test(s)?'site':'developer'
 }
 if(/(?:论文|文献|综述).{0,12}(?:答辩|汇报|演讲|讲稿|ppt|幻灯片)|(?:答辩|汇报|ppt|幻灯片).{0,8}(?:这篇论文|这篇文献)/.test(s))return 'presentation';
 if(/(?:论文|文献|综述).{0,4}(?:精读|解读|阅读笔记|阅读报告|分析报告|总结报告|分析文章|读后感|读书笔记)/.test(s))return 'paper-reading';
 if(cat==='auto'&&/(?:论文|文献|综述).{0,10}(?:画|做|生成|绘制|设计).{0,6}(?:插图|配图)/.test(s))return 'illustration';
 if(!/(?:写|撰写|生成).{0,6}(?:关于|有关|围绕).{1,30}(?:论文|综述)/.test(s)){
  if(/邮件|投稿信|求职信|文案|公众号|小红书|短视频|海报|封面|插图|配图|脚本|代码/.test(s))return;
 }
 const composing=/(?:写(?!作|完了|好了|了|过)|起草|完成|创作|生成|拟定|润色|修改|修订|校对|完善|优化|需要一篇|要一篇)[^，,。；\n]{0,32}(?:论文|综述|学术文章|学术稿件)/;
 const composingEN=/\b(?:write|draft|compose|revise|polish|edit|need)\b.{0,50}\b(?:thesis|paper|dissertation|manuscript|literature review)\b/;
 if(composing.test(s)||composingEN.test(s))return 'paper-writing';
 if(/(?:阅读|精读|分析|解读|总结|读懂|读一下|讲解|解释|拆解|梳理|评审|概括|提炼|对比|比较|理解|研究空白|解说|归纳|读这|读一|看看|看一下|看懂|点评|评估|评阅|复核|审阅)|\b(?:read|summari[sz]e|explain|analy[sz]e|critique)\b/.test(s))return 'paper-reading';
 if(/(?:论文|综述|学术稿件).{0,10}(?:写作|撰写|起草|修改|润色|修订|改写|定稿|拟题|选题|怎样写|怎么写|如何写|从哪写)|学术写作/.test(s))return 'paper-writing';
 if(/(?:毕业|学位|课程|硕士|博士|期刊|学术|研究|小)论文|准备.{0,6}论文|论文(?:的)?(?:摘要|提纲|大纲|初稿|正文|引言|选题|开题)|综述|\b(?:thesis|dissertation|literature review|academic writing)\b/.test(s))return 'paper-writing'
}
export function detect(idea,cat='auto',choice=''){
 const original=activeIdea(idea).trim().toLowerCase();
 const s=original.replace(/(?:先?别|不是要?|暂时不|不想|不要|无需|不用|不需要|先不)(?:再|去|给我)?(?:写|做|弄|生成|制作|分析|读|看|画|设计|搞|起草|撰写|出|开发)[^，,。；\n]{0,32}?(?=改成|只想|而是|换成|还是|就想|[，,。；\n]|$)/g,'')||original;
 const forced=templates.find(t=>t.id===choice && (cat==='auto'||cat===t.cat));
 if(forced)return forced;
 const same=templates.find(t=>(cat==='auto'||cat===t.cat)&&t.seed.trim().toLowerCase()===s);
 if(same)return same;
 if(cat==='auto'||cat==='write'){
   if(/(?:汇报|答辩|幻灯片|ppt)(?:就好|就行|就够|即可|吧|。|$)/i.test(s)&&!/(?:不要|别|不做|不用)(?:做)?(?:汇报|幻灯片|ppt)/.test(s))return templates.find(t=>t.id==='presentation');
   const id=academicTask(s,cat);
   if(id)return id==='site'?common.web:templates.find(t=>t.id===id)
 }
 if(cat==='auto'){
   let match=key=>templates.find(t=>t.id===key);
   if(/写.{0,18}(故事|散文|随笔|小说|回忆录)/.test(s)&&!/绘本|分镜|视频|脚本/.test(s))return match('narrative-essay');
   if(/写.{0,16}(代码|python|脚本工具|程序|批处理|小工具|插件)|编写.{0,5}脚本/.test(s)&&!/视频|解说/.test(s))return match('developer');
   if(/写.{0,15}(文章|报告|作文)/.test(s)&&!/科普|短视频|汇报|论文/.test(s))return common.write;
   if(/写.{0,12}(文案|宣传语|广告语)|文案撰写/.test(s))return match('brand-copy');
   if(/(照片|图像|图片|电影感|海报|插画|画面|logo).{0,5}(提示词|prompt)|绘制/.test(s)&&!/写.{0,8}(文案|文章)/.test(s))cat='image';
 }
 const precise=phrases.find(([id,re])=>re.test(s) && (cat==='auto'||templates.find(t=>t.id===id).cat===cat));
 let domain=cat==='auto'?classes.find(([,re])=>re.test(s))?.[0]:cat;
 if(cat==='auto'&&/写.{0,10}(文章|论文|文案|邮件|攻略|介绍|散文|故事|讲稿|报告|剧本)/.test(s))domain='write';
 else if(cat==='auto'&&/(网站|网页|网站首页|小程序|网站设计|官网|落地页|程序开发|website|web app)/.test(s))domain='web';
 else if(cat==='auto'&&/(做|画|绘制|生成|设计).{0,10}(海报|图像|图片|插画|壁纸|照片)/.test(s))domain='image';
 if(precise){
   const t=templates.find(t=>t.id===precise[0]);
   if(!domain||domain===t.cat||cat==='auto'&&!/(网站|网页|官网|落地页|小程序|文章|邮件|文案|插画|海报|讲稿|图片|壁纸|website)/.test(s))return t;
 }
 let ranked=templates.filter(t=>!domain||domain===t.cat).map(t=>[rate(t,s),t]).sort((a,b)=>b[0]-a[0]);
 if(ranked[0]?.[0]>0){
   if(ranked[0][1].id==='developer'&&domain==='web'&&/网站|网页/.test(s)&&!/代码|编程|程序|小工具/.test(s))return common.web;
   return ranked[0][1]
 }
 return common[domain||'other'];
}
export const presets={
 write:[['读者','普通读者','同龄朋友','专业同行','决策者'],['语气','自然真诚','温柔克制','轻松幽默','客观专业'],['篇幅','150 字以内','约 500 字','约 1000 字','长文详述']],
 image:[['画面风格','电影摄影','水彩插画','极简平面','未来三维'],['光影','柔和自然光','黄昏逆光','霓虹冷光','强烈明暗'],['画幅','横向 16:9','竖向 9:16','方形 1:1','竖向 3:4']],
 web:[['视觉风格','极简留白','杂志排版','科技暗色','温暖复古'],['交互','细腻微动效','滚动叙事','静态优先','沉浸式 3D'],['交付范围','信息架构','视觉设计稿','可运行原型','完整源码']],
 other:[['目标','梳理思路','制定计划','比较方案','发现新方向'],['详细程度','一句话概括','简短清晰','分步详述','深入分析'],['呈现方式','要点清单','对照表格','时间线','完整报告']],
 'paper-writing':[['论文类型','研究论文','综述论文','学位论文','课程论文'],['现有材料','初步想法','参考文献','研究数据','已有初稿'],['写作任务','确定选题','搭建提纲','起草正文','修改润色']],
 'paper-reading':[['阅读目的','快速理解','文献综述','方法复核','寻找研究空白'],['阅读深度','入门解释','研究生水平','同行评审'],['呈现方式','逐段解读','汇报大纲','证据对照表']],
 developer:[['技术偏好','Python','JavaScript','TypeScript','原生实现'],['使用环境','浏览器','Windows','跨平台','服务器'],['交付范围','实现思路','可运行原型','源码和测试']],
 debugging:[['排查范围','前端','服务端','本地环境','数据层'],['优先级','先复现','优先止损','定位根因'],['交付范围','排查清单','最小修复','修复与回归测试']],
 'trip-planning':[['同行人','独自出发','两个人','朋友同行','全家同行'],['节奏','轻松闲逛','高效游览','深度体验'],['偏好','街巷美食','自然风光','人文艺术','当地生活']],
 'study-plan':[['基础','从零开始','有些基础','进阶学习'],['每天投入','15 分钟','30 分钟','1 小时','2 小时'],['学习方法','项目实践','系统阅读','习题训练','边学边讲']],
 ideation:[['方向','个人生活','艺术创作','数字产品','有趣的实验'],['限制','独立完成','一个周末','零预算','尽量大胆'],['输出','三个原型','十个点子','一个详细方案']]
};
export const modes={
 'new':'生成提示词',polish:'优化提示词'
};
export function options(t){return t.groups||presets[t.id]||presets[t.cat]}
const tone=['遵守给定边界。缺少必要信息时，先提出最关键的一个问题。','在不改变核心要求的前提下补足必要细节。','保留核心要求，融入一个出人意料但贴合主题的细节。','构思三种截然不同的方向，选出最能实现目标的一种再完成。'];
const tweaks={
 write:['从最具体的细节切入，收尾呼应开头。','尝试从读者不易察觉的矛盾出发。','先给读者最需要的信息，再交代背景和缘由。'],
 image:['拉开主体与前后景的明度差，留出呼吸空间。','让次要元素重复主体的一处形状或色彩。','借环境中的反射和遮挡组织层次。'],
 web:['让访客无需说明就能发现核心入口。','优先处理小屏操作和可读性，再扩展到大屏。','让每次状态变化都有清楚且克制的反馈。'],
 other:['先列出未知因素，再给出验证它们的方法。','从最终成果倒推必要步骤。','优先给出成本最低、可以立即尝试的做法。']
};

export const dimensions={goal:'目标',scene:'使用场景',need:'潜在需求',limit:'已知限制',style:'审美偏好',output:'交付形式',unknown:'待明确'};
export function reviewIdea(d,t,analysis){
 if(!d.idea.trim()||d.mode==='polish')return;
 if(d.review?.input===d.idea&&!analysis)return d.review;
 const extracted=extractIntent(d.idea,t,analysis);
 // Even a local analysis can contain suggestions. Only mark rows actually returned by the model as AI.
 const rows=extracted.map(row=>({...row,tentative:row.origin==='inferred'&&d.idea.includes(row.text),ai:!!analysis?.some(v=>v.field===row.field&&v.origin===row.origin&&(row.text===v.text||row.text===v.quote))}));
 const assisted=rows.some(row=>row.ai);
 if(analysis&&!assisted&&d.review)return d.review;
 d.review={input:d.idea,rows,assisted};
 syncIntent(d);
 return d.review
}
// Raw input is retained for editing. Only the working copy and confirmed additions enter generation.
function revisedText(d,rows){
 let idea=activeIdea(d.idea);
 const changes=rows.filter(v=>v.origin==='explicit'&&v.quote&&(v.removed||v.answer)).sort((a,b)=>b.quote.length-a.quote.length);
 for(const v of changes)idea=idea.replaceAll(v.quote,()=>v.removed?'':v.answer);
 // Tentative suggestions drawn from the user's own words are reviewed separately.
 for(const v of rows.filter(v=>v.tentative&&(v.removed||v.answer||rows.some(r=>r.origin==='explicit'&&!r.removed)))){
   idea=idea.replaceAll(v.text,'')
 }
 if(rows.some(v=>v.tentative))idea=idea.replace(/(?:^|[，。,；;\n])\s*(?:还没定|没定|尚未确定|待定|再说吧)[啊呢吧]?(?=$|[，。,；;\n])/g,'');
 return idea.replace(/[，、,；;][ ，、,；;。]+/g,'，').replace(/^[\s，。、,；;]+|[，、,；;\s]+$/g,'').trim()
}
export function syncIntent(d){
 const next=revisedText(d,d.review.rows);
 if(next&&next!==d.idea)d.workingIdea=next;
 else delete d.workingIdea
}
export function reviseIntent(d,index,action,value=''){
 const rows=d.review?.rows,row=rows?.[index];
 if(!row||d.review.input!==d.idea)return false;
 const next={...row};
 if(action==='remove'){next.removed=true;delete next.answer}
 else if(action==='adopt'&&row.origin==='inferred')next.answer=row.tentative?row.text.replace(/^(?:也许|或许|可能|有可能|要不|好像)/,'').replace(/吧$/,'')||row.text:row.text;
 else if(action==='restore'){delete next.answer;delete next.removed}
 else if(action==='save'&&value.trim()){
   next.answer=value.trim().slice(0,240);delete next.removed
 }else return false;
 const copy=rows.slice();copy[index]=next;
 const idea=revisedText(d,copy);
 if((!idea&&row.origin==='explicit'&&action==='remove')||idea.length>4800)return false;
 d.review.rows=copy;syncIntent(d);
 return true
}
export const currentIdea=d=>d.mode==='polish'?d.idea:d.workingIdea??activeIdea(d.idea);
function confirmedDetails(d){
 if(!d.review||d.review.input!==d.idea||d.mode==='polish')return '';
 const tentative=d.review.rows.some(r=>r.tentative&&!r.answer&&!r.removed&&currentIdea(d).includes(r.text));
 const adds=d.review.rows.filter(r=>r.answer&&!r.removed&&r.origin!=='explicit').map(r=>
   r.origin==='question'?r.text+' '+r.answer:(r.field==='need'?'需求':dimensions[r.field])+' · '+r.answer);
 return [tentative?'原话中的可能性仍待确认，先澄清目标，不要直接按设想执行。':'',adds.length?'我已确认以下补充要求\n'+adds.join('\n'):''].filter(Boolean).join('\n')
}
function organizedIdea(d){
 const raw=currentIdea(d).trim();
 if(d.mode==='polish'||d.review?.input!==d.idea||raw.length>1200)return raw;
 const facts=d.review.rows.filter(v=>v.origin==='explicit'&&!v.removed&&raw.includes(v.answer||v.quote));
 if(facts.length<2||!facts.some(v=>v.field==='goal'))return raw;
 let rest=raw;const lines=[];
 for(const key of Object.keys(dimensions)){
   const items=facts.filter(v=>v.field===key).map(v=>v.answer||v.quote);
   if(items.length)lines.push((key==='need'?'需求':dimensions[key])+' · '+items.join('，'));
   for(const s of items)rest=rest.replaceAll(s,'')
 }
 rest=rest.split(/[，。！？；,;\n]+/).map(v=>v.trim()).filter(v=>v&&!/^(嗯+|呃+|哦+|然后呢?|那个|就是|还有|想|我|要|吧|啊)$/.test(v)).join('，');
 if(rest&&!/^(?:我|就|想|弄|个|做|先|吧|要|一|给|帮|的|希望|需要|这次|请|就是|，)+$/.test(rest))lines.push('补充原话 · '+rest);
 return lines.join('\n')
}

export function constraints(d){
 const choices=Object.entries(d.selected).filter(([,v])=>v);
 const prefs=choices.map(([k,v])=>(k==='偏好'?'兴趣':k)+'为'+v);
 const multiple=choices.filter(([,v])=>values(v).length>1).map(([k])=>k);
 const variants=multiple.filter(k=>['篇幅','画幅','每天投入'].includes(k));
 const combine=multiple.length?'覆盖所有已选项。兼容的合并呈现，互斥的给出备选并标明差异，无需穷举组合。':'';
 const split=variants.length?'按所选'+variants.join('、')+'分别给出对应版本，不叠加数值。':'';
 const trip=tripFact(d.trip),changed=choices.some(([k,v])=>values(d.inferred?.[k]).some(old=>!values(v).includes(old)))||Object.entries(d.trip||{}).some(([k,v])=>v&&d.autoTrip?.[k]&&d.autoTrip[k]!==v);
 return [confirmedDetails(d),changed?'以下是最新选择，若与原始想法有出入，以这里的要求为准。':'',trip?'行程条件：'+trip+'。':'',prefs.length?'偏好：'+prefs.join('，')+'。':'',combine+split,d.extra.trim(),d.personal?'常用要求（本次明确说明优先）：'+d.personal:''].filter(Boolean).join('\n');
}
const academicGuidance={
 '研究论文':'写清研究问题、方法和证据如何对应，分别呈现观察结果与解释。',
 '综述论文':'界定综述范围，按议题比较不同研究的共识、分歧与证据局限，注明文献纳入依据。',
 '学位论文':'按学校规范安排章节，逐章说明研究问题、已有工作和本人贡献。',
 '课程论文':'对照课程要求，把课程概念用于具体案例，说明论点的适用范围。',
 '初步想法':'先把想法收窄到具体对象和范围，用问题或假设表述尚未证实的内容。',
 '参考文献':'用已核验的文献支撑对应论点，标出待核对的原文位置或出处。',
 '研究数据':'先确认数据来源、单位和可比较范围。若未收到数据，用占位符标出需要的数值。',
 '已有初稿':'沿用原稿事实、数值、术语和引用，保留作者观点。未提供原稿时请索取，同时完成不依赖原稿的部分。'
};
const academicOutputs={
 '确定选题':'给出三个范围明确、彼此不同的备选题目，分别说明研究问题、所需材料与可行性，推荐一个并说明理由。',
 '搭建提纲':'给出分级提纲，每节标明要回答的问题、拟使用的证据和与下一节的衔接。',
 '起草正文':'按指定章节交付可编辑的正文草稿。若缺少必要材料，先给出段落框架并标明缺口。',
 '修改润色':'有初稿后，给出可直接替换的修订稿，再列出关键改动及其理由。单列需要作者确认的事实或推断。'
};
const academicTone=['严格沿用给出的范围，缺少关键信息时先追问。','保留原意，补足必要的论证衔接。','在材料允许的范围内提出一个有新意的论证角度。','比较三条论证路径，选择现有证据最能支撑的一条。'];
const how={
 '极简留白':'首屏只突出一个视觉焦点，用空白区分内容层级。','杂志排版':'用大标题、主图与短目录安排阅读顺序，窄屏按主次重排。','科技暗色':'让深色画布衬托主要内容，少量亮色只用于当前操作和反馈。','温暖复古':'用暖色纸张、衬线标题和低饱和插画统一视觉。','细腻微动效':'交互只在状态改变时给出轻微反馈，并兼容减少动效设置。','滚动叙事':'让滚动逐段揭示信息，保留原生滚动和完整的静态阅读顺序。','沉浸式 3D':'提供旋转、缩放和复位操作，触屏可用，并提供静态备选视图。','静态优先':'无需等待转场或播放动画就能阅读并完成主要操作。',
 '水彩插画':'利用透明叠色、纸张肌理和留白控制明暗，保留边缘的自然晕染。','电影摄影':'明确景别、机位与焦点，用环境细节暗示画面前后发生的事。','极简平面':'用少量几何色块概括主体，缩小后仍能从轮廓识别。','未来三维':'用材质粗糙度、反射和轮廓光表现空间层次。','柔和自然光':'大面积漫射光从一侧进入，让阴影边缘逐渐过渡。','黄昏逆光':'让低角度暖光勾出主体轮廓，保留暗面的细节。','霓虹冷光':'以冷色发光源带出邻近表面的反射，控制高光溢出。','强烈明暗':'用方向明确的窄光束突出关键区域，让次要元素退入阴影。',
 '研究生水平':'解释推理中的假设、证据强度与方法局限，指出还需要什么证据。','快速理解':'先用一句话说明作者解决了什么，再解释最重要的图表。','同行评审':'区分影响结论的问题和表述问题，逐条给出判断依据和修改建议。','方法复核':'按研究问题、输入、对照、分析方法和结论逐项核对。','证据对照表':'表格逐行列出主张、证据位置、支持程度和未决问题。','寻找研究空白':'把作者承认的局限和读者提出的推测分别标注。','从零开始':'先用日常例子解释第一个概念，再安排一项可以独立完成的小练习。','项目实践':'每个阶段用可展示的作品验收，并给出失败后可以缩小到哪一步。','边学边讲':'每次学习后用自己的话讲解，标出解释不清的概念。','普通读者':'第一次出现专业词时配一个熟悉的具体例子。','决策者':'先写清建议、依据与取舍，把背景移到后面。','轻松幽默':'从一个具体反差制造笑点，避免堆叠网络用语。','自然真诚':'保留说话人的具体感受，把客套话换成可以看见的细节。','温柔克制':'用动作和物件表现情绪，避免直接宣告情绪。','客观专业':'把事实与判断分开，重要结论写明证据和适用范围。'
};
export function build(d,t){
 const c=constraints(d),goal=organizedIdea(d),using=d.mode==='polish';
 const paper=t.id==='paper-writing';
 const variation=paper?['先界定核心概念，再逐层展开论证。','从现有材料中最有力的证据出发组织内容。','先呈现关键分歧，再论证自己的立场。']:tweaks[t.cat];
 const alternate=d.pass?variation[(d.pass-1)%3]:'';
 const style=alternate+(paper?academicTone:tone)[d.style];
 let method=t.method+style;
 const picks=d.inspiration||[];
 if(picks.length){
   const [first,...rest]=picks;
   const weave=rest.length?'\n在同一份成品中融入这些细节，若有冲突，以主线和原始要求为准。\n'+rest.map(p=>'· '+p.title+' — '+p.guide).join('\n'):'';
   method='以「'+first.title+'」为主线。'+first.guide+weave+'\n'+(paper||d.style!==3?style:alternate+'保留选定的构思，在具体实现上做大胆尝试。');
 }
 let out={role:'请以'+t.role+'的身份完成以下任务。',goal:goal+(c?'\n'+c:''),method,deliver:t.deliver,checks:t.checks};
 if(paper){
   const {论文类型,现有材料,写作任务}=d.selected;
   const inputs=[...values(论文类型),...values(现有材料)];
   out.method+=inputs.filter(v=>Object.hasOwn(academicGuidance,v)).map(v=>academicGuidance[v]).join('');
   // Deliver tasks in writing order, regardless of the order in which cards were clicked.
   const tasks=values(写作任务);
   out.deliver=Object.keys(academicOutputs).filter(k=>tasks.includes(k)).map(k=>academicOutputs[k]).join('\n')||out.deliver
 }
 if(!paper&&picks.length && (vague(goal)||t.id==='ideation')){
    out.role='你是一位擅长把创意做成小作品的策划人。';
    out.goal='帮我把「'+picks[0].title+'」变成一件今天就能动手的作品。以这个片段为起点。\n'+picks[0].preview+'\n原始想法：'+out.goal;
    out.deliver=d.selected['输出']?'围绕选定的创意，依次交付'+d.selected['输出']+'，给出马上能开始的第一步。':'直接给出这件作品的第一版，以及利用手边材料可以马上开始的第一步。';
    out.checks=(d.selected['输出']?'核对各项成果的数量。':'只交付一个完整的创意。')+'缺少个人素材时留出清晰的填写位置。';
 }
 if(t.id==='trip-planning'){
   const details=tripInstructions(currentIdea(d)+'\n'+confirmedDetails(d)+'\n'+d.extra,d.selected,d.trip,d.manual);
   const focus=picks.map((p,i)=>(i?'顺路融入':'围绕')+'「'+p.title+'」'+(i?'。':'安排行程。')+p.guide.replace(/^把[^。]{1,22}作为主线。/,'')).join('\n');
   const used=new Set();
   const freedom=d.style===3&&picks.length?'沿用选定方向，尝试一种不同寻常的游览方式。':tone[d.style];
   method=[focus,details.method,freedom,d.pass?'换一个合理的起点，保持选定节奏。':''].filter(Boolean).join('\n')
     .split(/(?<=[。！？])|(?=\n)/).filter(part=>{const s=part.trim();if(used.has(s))return false;used.add(s);return true}).join('');
   Object.assign(out,details,{method});
 }
 if(t.id!=='trip-planning'){
   const tips=Object.values(d.selected).flatMap(values).filter(v=>Object.hasOwn(how,v)).map(v=>how[v]);
   if(tips.length)out.method+='\n'+tips.join('');
 }
 if(d.selected['交付范围'])out.deliver='以'+d.selected['交付范围']+'为最终交付物，围绕用户给出的范围组织必要内容。';
 if(using){
   out.role='你是一位'+t.role+'。按下述原始要求完成任务，保留明确的目标、限制与语气。';
   out.goal=goal.replace(/^(请帮我优化(这个|一下|以下)?提示词[：:]?\s*)/,'').trim()+(c?'\n'+c:'');
   out.method='以下建议仅用于补充原始要求中未说明的部分。'+out.method;
 }
 return out;
}
export function sectionsText(s){
 return Object.keys(fields).filter(k=>s[k]?.trim()).map(k=>'【'+fields[k]+'】\n'+s[k].trim()).join('\n\n');
}
export function vague(text){return /^(随便|没想好|给我(一点|点)?(惊喜|灵感)|不知道|做点什么|我想做点有意思的东西|帮帮我|想做点什么)[吧呢吗。！!？?]*$/.test(text.trim())||/没有方向|不知道.*(做|写|画)什么|想不到.*(点子|主题)/.test(text);}
export function conflict(d){
 const text=currentIdea(d)+' '+d.extra;
 if(d.trip?.days?.trim()&&/^(?:0+|零|-[0-9]+)\s*(?:天|日)?$/.test(d.trip.days.trim()))return '请填写有效的旅行时长，或先把时长留空。';
 const banned={'街巷美食':'美食|小吃|餐饮|探店','自然风光':'自然风光|户外景点','人文艺术':'博物馆|人文艺术','当地生活':'市井|当地生活'};
 for(const label of (d.selected['偏好']||'').split('、'))if(banned[label]&&new RegExp('(?:不想|避免|不去|不要|不吃|排除|不考虑)(?:去|看|吃|逛|安排|推荐|参观|打卡)?(?:'+banned[label]+')').test(text))return '你之前排除了相关体验，请核对「'+label+'」或修改描述。';
 // Compare the entire set of alternatives, not the first matching card.
 const exclusiveGroups=[
   [/16:9/,/9:16/,/1:1(?!\d)/,/3:4/],
   [/深色|暗色/,/浅色|亮色/],
   [/静态/,/动效|动画/],
   [/横(?:版|屏|构图|向)/,/竖(?:版|屏|构图|向)/]
 ];
 const normalized=s=>s.replace(/：/g,':').replace(/\s/g,'');
 const positive=normalized(text).replace(/(?:不要|避免|禁止|去掉|不用|去除)(?:深色|暗色|浅色|亮色|静态|动效|动画|横|竖|\d+:\d+)/g,'');
 const prefs=normalized(Object.values(d.selected).join('、'));
 for(const group of exclusiveGroups){
   const requested=group.filter(rx=>rx.test(positive)),chosen=group.find(rx=>rx.test(prefs));
   if(requested.length&&chosen&&!requested.some(rx=>rx.test(prefs))){
     return '请核对「'+positive.match(requested[0])[0]+'」和「'+prefs.match(chosen)[0]+'」，它们可能不兼容。';
   }
 }
 const counts=Array.from(text.matchAll(/(\d+)\s*字/g),m=>m[1]),lengths=values(d.selected['篇幅']);
 const length=lengths.length===1&&lengths[0].match(/\d+/)?.[0];
 if(counts.length&&length&&!counts.includes(length))return '原始篇幅和选择的字数不同，请核对篇幅。';
 return '';
}
