import {conflict,constraints,currentIdea,fields,options,sectionsText} from './engine.js';
import {inferChoices,values} from './preferences.js';
import {templates} from './templates.js';

// These are copy formats. Selecting one never changes the generation provider.
export const targets=[
 {id:'auto',name:'通用',hint:'保留五段结构，适合跨平台使用'},
 {id:'chatgpt',name:'ChatGPT',hint:'目标在前，用 Markdown 分段说明要求'},
 {id:'claude',name:'Claude',hint:'用 XML 标签分隔背景、任务与约束'},
 {id:'gemini',name:'Gemini',hint:'先给上下文，再说明任务和输出格式'},
 {id:'deepseek',name:'DeepSeek',hint:'用编号列出任务、执行条件和验收要求'},
 {id:'midjourney',name:'Midjourney',hint:'将画面要素连成一行，适合图像创作'}
];

const instructions={
 auto:'',
 chatgpt:'目标写成直接指令，区分必须遵守的条件和可选建议，交付形式写明输出结构。',
 claude:'把必要背景放入角色段，任务放入目标段，区分参考材料与执行指令，验收标准逐项可核对。',
 gemini:'角色段交代上下文，指明已有材料及其用途，目标和执行方法说明如何使用这些材料，交付段明确输出格式。',
 deepseek:'先明确任务和已知条件，方法段用简洁的可执行步骤，便于按验收标准核对结果。',
 midjourney:'用于图像创作。目标写主体和场景，方法写构图、动作、光线和材质，角色写视觉风格，交付写画幅，验收写细节与排除项。各段用能直接拼成画面描述的短语，避免对话、身份指令和解释，不自行添加模型参数。'
};

export function targetHint(targetId){
 const target=targets.find(t=>t.id===targetId);
 if(!target||target.id==='auto')return '';
 return '提示词将用于 '+target.name+'。'+instructions[target.id]+'保留原有字段与用户约束，段内无需重复标题或外层标签。';
}

const goalFirst=['goal','role','method','deliver','checks'];
const escapeXML=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function formatPrompt(sections,targetId){
 const s={};
 for(const k of Object.keys(fields)){
   const text=sections?.[k];
   if(typeof text==='string'&&text.trim())s[k]=text.trim();
 }
 const render=(order,fn)=>order.filter(k=>s[k]).map(fn).join('\n\n');
 switch(targetId){
   case 'chatgpt':return render(goalFirst,k=>'## '+fields[k]+'\n'+s[k]);
   case 'claude':{
     const tags={role:'context',goal:'task',method:'instructions',deliver:'output_format',checks:'criteria'};
     return render(Object.keys(tags),k=>'<'+tags[k]+'>\n'+escapeXML(s[k])+'\n</'+tags[k]+'>');
   }
   case 'gemini':{
     const labels={role:'背景与角色',goal:'任务',method:'执行要求',checks:'核对要点',deliver:'所需输出'};
     return render(Object.keys(labels),k=>labels[k]+'\n'+s[k]);
   }
   case 'deepseek':return render(goalFirst,(k,i)=>(i+1)+'. '+fields[k]+'\n'+s[k]);
   case 'midjourney':return ['goal','method','role','deliver','checks'].filter(k=>s[k])
     .map(k=>s[k].replace(/\s*[\r\n]+\s*/g,' ')).join(', ');
   default:return sectionsText(s);
 }
}

// Only these dimensions from built-in cards may leave the draft. Never derive
// memory keys, categories or values from free text or generated card groups.
const allowed=new Set(['语气','篇幅','画面风格','光影','画幅','视觉风格','交互','节奏','偏好','详细程度','呈现方式','学习方法']);
const builtin=[...templates,{id:'writing',cat:'write'},{id:'site',cat:'web'},{id:'picture',cat:'image'}];
const safeRows=new Map(builtin.map(t=>[t.id,{cat:t.cat,rows:options(t).filter(([key])=>allowed.has(key))}]));
function rowsFor(t){
 const preset=safeRows.get(t?.id);
 return !t?.groups&&preset&&preset.cat===t.cat?preset.rows:[];
}
function cleanMemory(memory){
 const result=[];
 for(const item of Array.isArray(memory)?memory:[]){
   if(!item||!Number.isSafeInteger(item.count)||item.count<1)continue;
   const {cat,key,value,count}=item;
   if(result.some(m=>m.cat===cat&&m.key===key&&m.value===value))continue;
   for(const preset of safeRows.values()){
     if(preset.cat===cat&&preset.rows.some(([group,...opts])=>group===key&&opts.includes(value))){
       result.push({key,value,cat,count});
       break;
     }
   }
 }
 return result;
}

export function learnPreferences(memory,d,t){
 const result=cleanMemory(memory);
 for(const [key,...opts] of rowsFor(t)){
   const picks=d?.explicitPicks?.[key];
   if(d?.manual?.[key]!==true||!Array.isArray(picks))continue;
   const selected=values(d.selected?.[key]);
   if(opts.every(v=>selected.includes(v)))continue;
   for(const value of opts){
     if(!picks.includes(value)||!selected.includes(value))continue;
     const known=result.find(m=>m.cat===t.cat&&m.key===key&&m.value===value);
     if(known)known.count=Math.min(Number.MAX_SAFE_INTEGER,known.count+1);
     else result.push({key,value,cat:t.cat,count:1});
   }
 }
 return result;
}

// A dimension already discussed in the brief (including an exclusion) should
// take precedence, even if the picker cannot infer a single affirmative card.
const mentioned={
 '语气':/语气|幽默|搞笑|诙谐|严肃|正式|真诚|口语|专业|克制|温柔|轻松|活泼|客观|学术|庄重/,
 '篇幅':/篇幅|长文|短文|简短|精简|字数|[0-9一二两三四五六七八九十百千万]+\s*(?:个?字|段|句|行|页|words?)/i,
 '画面风格':/画风|风格|电影|摄影|水彩|插画|平面|极简|未来|三维|3d|写实|卡通|油画|手绘/i,
 '光影':/光影|光线|光照|自然光|逆光|冷光|暖光|柔光|明暗|霓虹|日落|黄昏/,
 '画幅':/画幅|横[版屏向构]|竖[版屏向构]|方[形图]|宽高比|\d+\s*[:：x×]\s*\d+/i,
 '视觉风格':/风格|极简|留白|复古|怀旧|杂志|深色|浅色|亮色|暗色|暗黑|科技感|简约|明亮/,
 '交互':/滚动|静态|动画|动效|微交互|三维|3d/i,
 '节奏':/节奏|闲逛|轻松|慢游|悠闲|高效|深度|赶路|紧凑|打卡|特种兵/,
 '偏好':/美食|小吃|探店|户外|风光|风景|人文|艺术|博物馆|当地生活|市井/,
 '详细程度':/简短|精简|概括|摘要|详[细述]|分步|深入|一句话/,
 '呈现方式':/清单|列表|表格|对照表|对比表|时间线|报告|逐段|大纲/,
 '学习方法':/实[践操]|阅读|刷题|习题|讲解|边学边讲/
};

// A rating belongs to one version. Only selected edits guide a requested rewrite.
export const corrections={
 focus:{label:'偏离目标',part:'goal',hint:'以原话和已确认的要求为准，移除自行扩展的目标。'},
 steps:{label:'步骤太泛',part:'method',hint:'把抽象要求改成有顺序的操作，写清输入、操作和完成条件。'},
 format:{label:'格式不清',part:'deliver',hint:'明确交付物的组织顺序、字段或版式，给出可用的结构。'},
 verify:{label:'缺少核对',part:'checks',hint:'把关键限制改成能逐项核对的标准，标出还缺哪些信息。'}
};
export function reasons(value){
 return Object.keys(corrections).filter(k=>Array.isArray(value)&&value.includes(k))
}
export function revisionPlan(d,t){
 const ids=reasons(d.reasons).filter(id=>!d.locked[corrections[id].part]);
 const parts=ids.map(k=>corrections[k].part);
 const hint='根据已有提示词修改，仅重写'+parts.map(k=>fields[k]).join('、')+'，其余段落原样保留。本次要求优先，不要解释修改过程。\n'+ids.map(k=>corrections[k].hint).join('\n');
 const scope=t.id==='trip-planning'?'trip':t.id==='paper-writing'?'paper':t.cat;
 const moves={
   trip:['先标出可用时段和必去地点，再按相邻片区安排顺序，逐段估算交通与停留时间。','按天列出时段、地点、停留时间、下一程交通和预估花费。'],
   paper:['先列出研究问题，再把每条论点对应到已有材料。标出证据缺口后再组织段落。','按研究问题、论点、支持材料和待补证据分层组织，引用位置逐条标注。'],
   write:['先确定读者最想知道的问题，选一个具体场景切入。每段只展开一个要点，并配上能支持它的细节。','先交付完整正文，按主题自然分段。需要补充的事实用方括号标出。'],
   web:['先走一遍用户从进入页面到完成核心操作的路径，逐屏列出操作、反馈和出错后的恢复方式。','按页面标注核心操作及成功、空白、异常三种状态，说明窄屏布局。'],
   image:['先定主体的位置和占比，再安排前后景、光源方向和材质，让背景服务于视觉焦点。','画面先突出主体，再由光影和环境补充层次。只使用要求中的文字与标识。'],
   other:['先列出可用输入，选一个具体例子走完第一步。给出中间结果，并写明进入下一步的条件。','先给出可直接使用的成果，再列出执行顺序和仍需确认的事项。']
 };
 const [steps,format]=moves[scope]||moves.other;
 const draft={...d.sections};
 const add=(k,line)=>{if(!draft[k]?.includes(line))draft[k]=[draft[k],line].filter(Boolean).join('\n')};
 if(ids.includes('focus'))draft.goal=['只围绕以下任务交付结果，未明确的设想先留作待确认项。',currentIdea(d),constraints(d)].filter(Boolean).join('\n');
 if(ids.includes('steps'))add('method',steps);
 if(ids.includes('format'))add('deliver','在满足指定格式的前提下，'+format);
 if(ids.includes('verify'))add('checks','提交前逐项核对原始目标、已选偏好及明确限制。缺少依据的内容标为待确认，发现不符先修正再提交。');
 return {ids,parts,hint,draft}
}
export function feedbackStats(records){
 const scored=records.filter(r=>Number.isInteger(r.feedback)&&r.feedback>=1&&r.feedback<=5);
 const byId=new Map(scored.map(r=>[r.id,r.feedback]));
 const pairs=scored.filter(r=>byId.has(r.parentId)&&reasons(r.improved).length);
 const improved=pairs.filter(r=>r.feedback>byId.get(r.parentId)).length;
 const counts=Object.keys(corrections).map(id=>[id,scored.filter(r=>reasons(r.reasons).includes(id)).length])
   .filter(([,count])=>count).sort((a,b)=>b[1]-a[1]);
 return {rated:scored.length,pairs:pairs.length,improved,counts}
}

export function relevantPreferences(memory,t,d={}){
 const rows=rowsFor(t);
 if(!rows.length)return [];
 const confirmed=d.review?.input===d.idea?d.review?.rows?.filter(r=>!r.removed&&r.answer).map(r=>r.answer)||[]:[];
 const text=[currentIdea(d),d.extra,...confirmed].filter(Boolean).join('，');
 const inferred=inferChoices(text,rows);
 const suggestions=[];
 for(const item of cleanMemory(memory).sort((a,b)=>b.count-a.count)){
   const {cat,key,value}=item;
   if(cat!==t.cat||!rows.some(([k,...opts])=>k===key&&opts.includes(value)))continue;
   if(d.manual?.[key]||values(d.selected?.[key]).length||d.inferred?.[key]||inferred[key])continue;
   if(mentioned[key]?.test(text)||text.includes(value)||suggestions.some(m=>m.key===key))continue;
   if(conflict({...d,extra:d.extra||'',selected:{...d.selected,[key]:value}}))continue;
   suggestions.push(item);
 }
 return suggestions;
}

// Use a unique leading value for each dimension. Never merge a learned
// preference into manual choices or treat using it as another vote.
export function automaticPreferences(memory,t,d={}){
 if(d.mode==='polish'||!d.idea?.trim()||d.pauseMemory)return [];
 const valid=cleanMemory(memory);
 return relevantPreferences(valid,t,d).filter(row=>!valid.some(
   alt=>alt.cat===row.cat&&alt.key===row.key&&alt.value!==row.value&&alt.count===row.count
 ));
}

// For a freshly typed idea, only a literal, affirmative built-in style can
// count. Never retain the sentence, an AI inference, or a reference work.
export function learnFromDraft(memory,d,t){
 const manual=learnPreferences(memory,d,t);
 if(!d.typedIdea||d.mode==='polish'||d.basis||d.reference||!d.idea)return manual;
 const idea=currentIdea(d);
 const explicit={manual:{},selected:{},explicitPicks:{}};
 for(const [key,...opts] of rowsFor(t)){
  if(d.manual?.[key]||!['语气','视觉风格','画面风格','光影','交互'].includes(key))continue;
  const hits=opts.filter(v=>idea.includes(v));
  if(hits.length!==1||d.selected?.[key]!==hits[0])continue;
  const value=hits[0];
  const sentence=idea.split(/[。！？\n]/).find(line=>line.includes(value));
  if(!sentence||/不|别|避免|排除|拒绝|无需|禁止|取消|或|可能|也许|尝试|这次|本次|暂时|仅限|参考|比如/.test(sentence))continue;
  if(!/(?:想要|希望|喜欢|偏爱|风格|语气|采用|使用|保持|请用|改成|偏好)/.test(sentence))continue;
  explicit.manual[key]=true;explicit.selected[key]=value;explicit.explicitPicks[key]=[value]
 }
 return learnPreferences(manual,explicit,t)
}
