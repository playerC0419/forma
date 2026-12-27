import {fields, sectionsText} from './engine.js';
import {icon as I} from './icons.js';

const keys=Object.keys(fields);
const aliases={
 role:'角色|角色设定|身份|身份设定|人设|背景与角色|role|persona',
 goal:'目标|任务|目的|任务目标|核心目标|任务描述|goal|objective|task',
 method:'执行方法|方法|步骤|工作流程|流程|工作步骤|执行步骤|执行要求|策略|要求|风格|背景|上下文|method|instructions|steps|process|context',
 deliver:'交付形式|输出格式|输出形式|交付物|格式|交付|输出要求|输出|所需输出|deliverables?|output format|output|format',
 checks:'验收标准|验收|限制|限制条件|约束|注意事项|核对|核对要点|质量标准|自检|checks?|constraints?|criteria|validation'
};
const label=Object.values(aliases).join('|');
const header=new RegExp('^(?:#{1,6}\\s*|[-*+]\\s+|\\d+[.)、]\\s*)?(?:\\*\\*)?(?:【|\\[)?('+label+')(?:】|\\])?(?:\\*\\*)?\\s*(?:[：:]\\s*(?:\\*\\*)?\\s*|$)','i');
const brackets=new RegExp('(?:【|\\[)('+label+')(?:】|\\])\\s*[：:]?','gi');
const xmlTags={context:'role',task:'goal',instructions:'method',output_format:'deliver',criteria:'checks'};

function guess(text,first){
 if(/(?:你是|你将担任|你将扮演|你是一名|充当|扮演|作为一|^作为|身份是|^act as\b|^you are\b)/i.test(text))return 'role';
 if(/禁止|不得|确保|不允许|务必|请勿|不能|避免|不要|必须|核对|核查|检查|自检|验收|不超过|不少于|至少|至多|上限|下限|never\b|do not\b|must\b|check\b/i.test(text))return 'checks';
 if(/输出|交付|返回|导出|表格|清单形式|格式|字以内|字左右|markdown|json|csv|return\b|format\b|output\b/i.test(text))return 'deliver';
 if(/先|然后|最后|第一步|逐步|分别|按照|依次|采用|每一步|first\b|then\b/i.test(text))return 'method';
 if(first||/目标|任务|帮我|需要|写一|撰写|生成|设计|制定|做一|完成|写出|创作|构思|write\b|create\b|generate\b|design\b/i.test(text))return 'goal';
 return 'method';
}

// Keep fenced examples intact. Explicit headings outrank sentence heuristics.
export function splitPrompt(raw){
 const pieces=[];
 let field='',code=null,tag='';
 const push=(text,kind)=>{if(text.trim())pieces.push({text:text.trim(),field:kind||guess(text,!pieces.length)})};
 for(const original of String(raw||'').replace(/\r\n?/g,'\n').split('\n')){
  if(code){
   code.lines.push(original);
   if(original.trim().startsWith(code.fence)){push(code.lines.join('\n'),field||'deliver');code=null}
   continue;
  }
  const fence=original.trim().match(/^(```|~~~)/);
  if(fence){code={fence:fence[1],lines:[original]};continue}
  const xml=original.trim().match(/^<(context|task|instructions|output_format|criteria)>$/);
  if(xml){tag=xml[1];field=xmlTags[tag];continue}
  if(tag){
   if(original.trim()==='</'+tag+'>'){field='';tag=''}
   else push(original.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&'),field);
   continue;
  }
  for(let line of original.replace(brackets,'\n$1：').split('\n')){
   line=line.trim();
   const head=line.match(header);
   if(head){
    field=keys.find(k=>new RegExp('^(?:'+aliases[k]+')$','i').test(head[1]));
    line=line.slice(head[0].length).trim();
   }
   if(!line)continue;
   if(field||/^[{[|<]/.test(line)){push(line,field);continue}
   for(const sentence of line.split(/(?<=[。！？；])|(?<=[.!?;])\s+|(?<=[，,])\s*(?=请?(?:帮我|给我|为我|你的任务|写一|生成|制定|输出|返回|设计|创建|不要|必须|不得|先|按步骤|以表格|用表格|最后|确保|避免)|请为)/)){
    const piece=sentence.trim().replace(/[，,]$/,'。');
    push(piece);
   }
  }
 }
 if(code)push(code.lines.join('\n'),field||'deliver');
 return pieces;
}

const pairs=[
 ['版式',/横版|横向构图|横屏/,/竖版|纵向构图|竖屏/],
 ['输出格式',/(?:仅|只|纯)(?:允许|用|使用|输出|返回|提供|以)*\s*json\b/i,/(?:仅|只|纯)(?:允许|用|使用|输出|返回|提供|以)*\s*markdown\b/i],
 ['表格',/(?:必须|请用|请以|需要|务必)(?:提供|使用|附上|采用|用|包含|一张)*表格/,/(?:不要|不得|禁止|请勿|不能)(?:使用|提供|附上|采用|用|包含)*表格/],
 ['语言',/(?:全篇|全文|仅|只|全程|使用|用|以|纯|请)(?:使用|用|输出|返回|以)*中文(?:输出|回答|撰写|写作|交付)?/,/(?:全篇|全文|仅|只|全程|使用|用|以|纯|请)(?:使用|用|输出|返回|以)*英文(?:输出|回答|撰写|写作|交付)?/]
];
function limits(text){
 const out=[];
 const re=/(?:(不超过|不多于|至多|最多|不低于|不少于|至少|正好|约)\s*)?(\d{1,6})(?:\s*[-~～—至到]\s*(\d{1,6}))?\s*(字|页|分钟|秒|words?\b)\s*(以内|以下|以上|左右)?/gi;
 for(const m of text.matchAll(re)){
  let lo=Number(m[2]),hi=Number(m[3]||m[2]);
  if(/不超过|不多于|至多|最多|以内|以下/.test(m[0]))lo=0;
  else if(/不低于|不少于|至少|以上/.test(m[0]))hi=Infinity;
  else if(/约|左右/.test(m[0])){lo*=0.9;hi*=1.1}
  const unit=m[4].toLowerCase().replace(/^words?$/,'word');
  const scale=unit==='分钟'?60:1;
  out.push({unit:scale===60?'秒':unit,lo:lo*scale,hi:hi*scale,text:m[0].trim()});
 }
 return out;
}

function conflicts(items){
 const result=new Map(),seen=new Map();
 const warn=(type,a,b)=>{
  if(!result.has(type))result.set(type,{type,a,b});
 };
 for(const p of items){
  for(const limit of limits(p.text)){
   const group=seen.get(limit.unit)||{};
   const here={...limit,source:p.source,id:p.id};
   if(group.hi&&group.hi.hi<limit.lo)warn(limit.unit,group.hi,here);
   if(group.lo&&group.lo.lo>limit.hi)warn(limit.unit,group.lo,here);
   if(!group.hi||limit.hi<group.hi.hi)group.hi=here;
   if(!group.lo||limit.lo>group.lo.lo)group.lo=here;
   seen.set(limit.unit,group);
  }
 }
 for(const [type,left,right] of pairs){
  const a=items.find(p=>left.test(p.text)),b=items.find(p=>right.test(p.text));
  if(a&&b&&a!==b)warn(type,{...a,text:a.text.match(left)[0]},{...b,text:b.text.match(right)[0]});
 }
 return [...result.values()];
}

// A fresh projection on every change is the only input to local preview and AI.
export function combineFragments(pieces,goal=''){
 const groups=Object.fromEntries(keys.map(k=>[k,[]]));
 const unique=new Map(),items=[],duplicates=new Map();
 const selected=Object.fromEntries(keys.map(k=>[k,[]]));
 const objective=goal.trim();
 if(objective){
  groups.goal.push(objective);
  items.push({source:'目标',field:'goal',text:objective});
 }
 const chosen=pieces.filter(p=>p.chosen&&p.text.trim());
 for(const p of [...items,...chosen]){
  const text=p.text.trim();
  const signature=p.field+'\n'+text.normalize('NFC').replace(/[。；]$/,'').trim();
  if(unique.has(signature)){duplicates.set(p.id,unique.get(signature));continue}
  unique.set(signature,p.source);
  if(p.source==='目标')continue;
  groups[p.field].push(text);
  selected[p.field].push('['+p.source+'] '+text);
  items.push(p);
 }
 const join=g=>Object.fromEntries(keys.map(k=>[k,g[k].join('\n')]));
 return {sections:join(groups),chosen:chosen.length,duplicates,conflicts:conflicts(items),request:{text:sectionsText(join(selected)),goal:objective}};
}

const example=[
 '【角色】你是擅长写城市故事的编辑。\n【目标】为一家清晨六点开门的咖啡店写开业文案。\n【执行方法】从第一位到店的人写起，用声音和气味带出街区的变化。\n【交付形式】一个短标题和一段正文。\n【验收标准】全文不超过 150 字。\n不要编造地址、价格或顾客评价。',
 '## 角色\n你是熟悉社区的咖啡师。\n## 目标\n让附近的早起读者愿意进店坐坐。\n## 方法\n用第一人称邀请，结尾留一句自然的问候。\n## 输出格式\n给出三个候选标题和一篇短文。\n## 限制\n正文至少 300 字。\n不要编造地址、价格或顾客评价。'
];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const stamp=name=>`<span class="fu-stamp fu-${name}">${name}</span>`;
const btn=(action,text,icon='',extra='',className='')=>`<button type="button" data-fu="${action}" class="fu-btn ${className}" ${extra}>${icon?I(icon,16):''}${text}</button>`;
const sourceNames=['A','B','C','D'];
const sourceSlot=s=>s.sources.find(r=>!r.text.trim())?.name||sourceNames.find(n=>!s.sources.some(r=>r.name===n));
function updateSource(s,source,text){
 const prev=new Map();
 const remaining=[];
 for(const p of s.pieces){
  if(p.source!==source.name){remaining.push(p);continue}
  const key=p.original;
  if(!prev.has(key))prev.set(key,[]);
  prev.get(key).push(p);
 }
 const parts=splitPrompt(text).map(p=>{
  const original=p.field+'\n'+p.text;
  return prev.get(original)?.shift()||{...p,original,source:source.name,id:++s.serial,order:s.pieces.length+s.serial,chosen:true};
 });
 source.text=text;
 s.pieces=[...remaining,...parts].sort((a,b)=>a.order-b.order||a.id-b.id);
 s.pieces.forEach((p,i)=>p.order=i);
}

function putSource(s,text,title){
 const name=sourceSlot(s);
 if(!name)return false;
 let source=s.sources.find(r=>r.name===name);
 if(!source){source={name};s.sources.push(source)}
 source.title=title;
 updateSource(s,source,text);
 return true;
}
function sourcePanel(s){
 const space=sourceNames.length-s.sources.filter(r=>r.text.trim()).length;
 const history=btn('history','历史导入','history',`aria-expanded="${!!s.history}"${space?'':' disabled'}`);
 return `<div class="fu-row">
   <h3>参考提示词 <span>${4-space} / 4</span></h3>
   <div class="fu-actions">
    ${history}
    ${btn('add','添加','plus',s.sources.length<4?'':'disabled')}
   </div>
  </div>
  <div class="fu-history" ${s.history?'':'hidden'}></div>
  <div class="fu-sources ${s.sources.length===1?'fu-single':''}">
   ${s.sources.map(({name,text,title})=>`<div class="fu-source">
     <div class="fu-row">
      <label for="fu-src-${name}">${stamp(name)}<span>${esc(title||'提示词 '+name)}</span></label>
      ${btn('remove','','close',`data-source="${name}" aria-label="${s.sources.length===1?'清空':'移除'}提示词 ${name}"`)}
     </div>
     <textarea id="fu-src-${name}" data-raw="${name}" rows="4" placeholder="${name==='A'?'粘贴一份提示词，自动拆解内容…':'粘贴另一份想借鉴的提示词…'}">${esc(text)}</textarea>
    </div>`).join('')}
  </div>
  <div class="fu-row fu-meta">
   <span>支持纯文本、Markdown 或 Forma 分段格式</span>
   ${btn('example','载入示例','other',space<2?'hidden':'')}
  </div>`;
}
function historyPanel(records){
 return records.length?records.map(({idea,preview},i)=>btn('import',`<strong>${esc(idea||'未命名创作')}</strong><span>${esc(preview)}</span>`,'',`data-id="${i}"`)).join(''):'<p>还没有可导入的创作。你可以直接粘贴提示词。</p>';
}
function fragment(p,duplicates){
 const id=`data-id="${p.id}"`;
 const toggle=`<label><input type="checkbox" data-check="${p.id}" ${p.chosen?'checked':''}>
  ${stamp(p.source)}<span>${esc(p.text)}${duplicates.has(p.id)?`<small class="fu-repeat">已与 ${duplicates.get(p.id)} 合并</small>`:''}</span></label>`;
 return `<div class="fu-piece" data-piece="${p.id}">
   <div class="fu-row">${toggle}${btn('edit','','write',id+' aria-label="编辑和移动片段 '+p.id+'" title="编辑、移动或重新归类"')}</div>
   <div class="fu-edit" hidden></div>
  </div>`;
}
function editor(p,group){
 const id=`data-id="${p.id}"`;
 return `
  <textarea data-text="${p.id}" rows="3" aria-label="修改片段 ${p.id}"></textarea>
  <div class="fu-row">
   <div class="fu-actions">
    <select data-field="${p.id}" aria-label="片段归类">
     ${keys.map(k=>`<option value="${k}" ${k===p.field?'selected':''}>${fields[k]}</option>`).join('')}
    </select>
    ${group.length>1?btn('before','前移','',id+(p===group[0]?' disabled':''))+btn('after','后移','',id+(p===group.at(-1)?' disabled':'')):''}
   </div>
   <div class="fu-actions">${btn('cancel','取消','',id)}${btn('save','保存','check',id,'fu-blue')}</div>
  </div>`;
}

function fragmentPanel(s,summary){
 if(!s.pieces.length)return `<div class="fu-row"><h3>拆解与重组</h3></div>
 <div class="fu-map">${keys.map(k=>`<span>${fields[k]}</span>`).join('')}</div>
 <p class="fu-note">粘贴后会按这五类整理。勾选要保留的片段，点铅笔可以改写、排序或调整归类。</p>`;
 const all=summary.chosen===s.pieces.length;
 return `<div class="fu-row"><h3>拆解与重组 <span>已选 ${summary.chosen} / ${s.pieces.length}</span></h3>
  ${btn('all',all?'取消全选':'全选','',`data-choose="${all?'no':'yes'}"`)}
 </div>
 <div class="fu-row"><p class="fu-note">勾选要保留的片段，点铅笔可以改写、排序或调整归类。</p>
 ${summary.chosen?btn('jump','查看融合结果','', '', 'fu-jump fu-blue'):''}</div>
 ${keys.map(k=>{
  const group=s.pieces.filter(p=>p.field===k);
  if(!group.length)return '';
  const all=group.every(p=>p.chosen);
  return `<div class="fu-group"><div class="fu-row"><h4>${fields[k]}</h4>
   ${btn('all',all?'清空本组':'全选本组','','data-group="'+k+'" data-choose="'+(all?'no':'yes')+'"')}
   </div>${group.map(p=>fragment(p,summary.duplicates)).join('')}</div>`;
 }).join('')}`;
}

const warnings=items=>items.length?`<div class="fu-warnings">
  <strong>可能有冲突</strong><span>点击查看原片段，可编辑或取消勾选。</span>
  ${items.map(({a,b})=>`<div class="fu-actions">${[a,b].map(p=>btn('locate',esc(p.source+' · '+p.text),'',`data-id="${p.id||0}"`)).join('<span>与</span>')}</div>`).join('')}
 </div>`:'';
const art=`<svg width="124" height="98" viewBox="0 0 124 98" aria-hidden="true" fill="none" stroke-width="1.5" stroke-linecap="round">
 <path d="M6 74h112" stroke="#dce7fe" stroke-dasharray="2 5"/>
 <g transform="rotate(-14 36 48)"><rect x="16" y="18" width="44" height="59" rx="8" fill="#eaf2ff" stroke="#acccff"/>
 <path d="M25 31h11m-11 8h25m-25 7h25m-25 7h12" stroke="#85aef6"/></g>
 <g transform="rotate(14 88 48)"><rect x="63" y="18" width="44" height="59" rx="8" fill="#e3f8f6" stroke="#9eddd9"/>
 <path d="M72 31h11m-11 8h25m-25 7h25m-25 7h12" stroke="#79c8c8"/></g>
 <rect x="39" y="30" width="46" height="57" rx="8" fill="#fff" stroke="#87acfe"/>
 <path d="M49 44h14m-14 10h26m-26 7h26m-26 7h17" stroke="#4f86fd" stroke-width="2.8"/>
 <path d="M78 6q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10" fill="#5887ff"/>
</svg>`;

function aiLimit(summary,ctx){
 if(!ctx.smart)return '可手动拆解、去重和组合。连接模型后，可让 AI 融合所选片段。';
 if(ctx.advanced===false)return '当前连接只支持手动组合。重新连接新版 Forma 即可使用 AI 融合。';
 if(summary.request.goal.length>1200)return '统一目标超过 1,200 字，请精简后再使用 AI。';
 if(summary.request.text.length>12000)return '所选内容超过 12,000 字，请减少片段后再使用 AI。';
 if(!summary.request.text)return '请至少选择一个有别于统一目标的片段。';
 return '';
}

function preview(s,summary,ctx){
 const ai=!!(s.ai&&s.showAI),has=!!summary.chosen;
 const sections=ai?s.ai:summary.sections;
 const formatted=has?(ctx.format?.(sections)||sectionsText(sections)):'';
 const hint=aiLimit(summary,ctx);
 const locked=!ctx.smart||ctx.advanced===false;
 const meta=`<div class="fu-row fu-meta"><span>${esc(ctx.target||'通用格式')} · ${formatted.length} 字</span>
  ${ai?`<span class="aiInk">${esc(s.lastModel||ctx.model||'AI')} 生成</span>`:summary.duplicates.size?`<span>自动去重 ${summary.duplicates.size} 处</span>`:''}</div>`;
 const choices=s.ai?`<div class="fu-tabs">
 ${btn('manual','手动组合','',`aria-pressed="${!ai}"`)}
 ${btn('ai','AI 融合','spark',`aria-pressed="${ai}"`)}</div>`:'';
 const body=has?`<div class="fu-output ${ai?'aiInk':''}" tabindex="0">${esc(formatted)}</div>`:`<div class="fu-placeholder">
  ${art}<h4>${s.pieces.length?'选出想保留的片段':'在这里预览融合结果'}</h4>
  <p>${s.pieces.length?'每次勾选都会实时更新预览。':'可以只拆一份，也可以拼合多份提示词。'}</p>
  ${s.pieces.length?'':btn('example','用两份示例试试','other','','fu-outline')}
 </div>`;
 return `<div class="fu-row"><h3>融合结果</h3>${has?btn('copy','复制','copy'):''}</div>
  ${choices}${has?meta:''}
  ${ai?'':warnings(summary.conflicts)}
  ${body}
  ${has||locked?`<div class="fu-bottom">
   ${btn('ask',s.pending?'正在融合…':s.ai?'重新融合':'AI 融合',locked?'lock':'spark',locked?'disabled data-ai-locked aria-describedby="fuAccess"':hint||s.pending?'disabled':'','fu-ai')}
   <p id="fuAccess" class="fu-note" role="status">${locked?hint+' '+(ctx.connect?.()||''):s.error?esc(s.error):hint||'AI 仅使用所选片段、统一目标和当前偏好，手动版本会保留。'}</p>
   ${has?`<div class="fu-next">
    ${btn('use','带入工作台','write','','fu-dark')}
    ${btn('lab','去实验室','tune','','fu-outline')}
   </div>`:''}
  </div>`:''}`;
}

export function mountFusion(host,ctx){
 const s=ctx.state;
 if(!s.sources)Object.assign(s,{serial:0,sources:[{name:'A',text:''},{name:'B',text:''}],pieces:[],goal:ctx.idea||''});
 const records=(ctx.records||[]).flatMap(r=>{
  const text=r.sections?sectionsText(r.sections):'';
  return text.trim()?[{text,idea:r.idea,preview:text.replace(/\s+/g,' ').slice(0,100)}]:[];
 });
 function dirty(){
  s.pending=null;s.ai=null;s.showAI=false;s.error='';
 }
 s.pending=null;
 const fingerprint=JSON.stringify([ctx.target,ctx.prefs]);
 if(s.fingerprint!==fingerprint){dirty();s.fingerprint=fingerprint}
 if(ctx.seed&&s.seed!==ctx.seed){
  s.seed=ctx.seed;
  if(ctx.seed.idea)s.goal=ctx.seed.idea;
  if(ctx.seed.prompt){
   s.incoming={text:ctx.seed.prompt,title:'导入的提示词'};
   if(putSource(s,s.incoming.text,s.incoming.title))s.incoming=null;
  }
  dirty();
 }
 host.innerHTML=`<section class="fusion">
 <div class="fu-main">
  <section class="fu-card">
   <div class="fu-goal">
    <label for="fu-goal">统一目标 <span>可选</span></label>
    <textarea id="fu-goal" rows="2" placeholder="比如，保留 A 的故事感，用 B 的口吻写一段咖啡店文案。">${esc(s.goal)}</textarea>
   </div>
   <div class="fu-incoming"></div>
   <div class="fu-inputs"></div>
  </section>
  <section class="fu-card fu-fragments"></section>
 </div>
 <aside class="fu-card fu-preview"></aside>
 </section>`;
 const root=host.querySelector('.fusion');
 const get=q=>root.querySelector(q);
 const find=id=>s.pieces.find(p=>p.id===Number(id));
 const ready=()=>root.isConnected&&(!ctx.active||ctx.active());
 let summary;
 function renderInputs(){
  get('.fu-incoming').innerHTML=s.incoming?`<div class="fu-warnings">已放满四份。移除一份可导入新提示词。${btn('dismiss','取消导入')}</div>`:'';
  get('.fu-inputs').innerHTML=sourcePanel(s);
  if(s.history)get('.fu-history').innerHTML=historyPanel(records);
 }
 function renderResults(updateFragments=true){
  summary=combineFragments(s.pieces,s.goal);
  if(summary.chosen&&ctx.prefs&&!sectionsText(summary.sections).includes(ctx.prefs)){
    summary.sections.checks=[summary.sections.checks,'参考偏好（本次明确要求优先）',ctx.prefs].filter(Boolean).join('\n');
  }
  if(updateFragments){
   const draft=get('.fu-edit:not([hidden])');
   const draftId=draft?.closest('[data-piece]').dataset.piece;
   const text=draft?.querySelector('textarea').value;
   const field=draft?.querySelector('select').value;
   get('.fu-fragments').innerHTML=fragmentPanel(s,summary);
   if(draft&&find(draftId))openEditor(draftId,text,field);
  }
  get('.fu-preview').innerHTML=preview(s,summary,ctx);
 }
 function refresh(){dirty();s.history=false;renderInputs();renderResults()}
 function openEditor(id,text,field){
  const piece=find(id);
  get(`[data-piece="${id}"] .fu-edit`).innerHTML=editor(piece,s.pieces.filter(p=>p.field===piece.field));
  const area=get(`[data-text="${id}"]`);
  area.closest('.fu-edit').hidden=false;
  area.value=text;
  get(`[data-field="${id}"]`).value=field;
  return area;
 }
 async function ask(){
  if(s.pending||aiLimit(summary,ctx))return;
  const ticket={};
  s.pending=ticket;s.error='';renderResults(false);
  try{
   const response=await ctx.ask('fusion',summary.request);
   if(!ready()||ticket!==s.pending)return;
   const next=Object.fromEntries(keys.map(k=>[k,typeof response?.sections?.[k]==='string'?response.sections[k].trim():'']));
   if(!sectionsText(next))throw Error('未收到有效的融合结果，请重试。');
   s.ai=next;s.showAI=true;
  }catch(error){
   if(ready()&&ticket===s.pending)s.error=error?.message||'融合暂时失败，请稍后重试。';
  }finally{
   if(ready()&&ticket===s.pending){s.pending=null;renderResults(false)}
  }
 }
 function useResult(action){
  if(!summary.chosen)return;
  const ai=!!(s.ai&&s.showAI);
  const sections={...(ai?s.ai:summary.sections)};
  const idea=s.goal.trim()||sections.goal||'融合提示词';
  if(action==='use'){
   const sectionOrigins=Object.fromEntries(keys.map(k=>[k,ai?'ai':'manual']));
   return ctx.use({idea,sections,sectionOrigins,ai,title:'提示词融合'});
  }
  const prompt=ctx.format?.(sections)||sectionsText(sections);
  if(action==='copy')return ctx.copy(prompt);
  return ctx.open('lab',{prompt,idea});
 }

 root.addEventListener('input',e=>{
  const input=e.target;
  if(input.id==='fu-goal'){s.goal=input.value;dirty();renderResults();return}
  const source=s.sources.find(r=>r.name===input.dataset.raw);
  if(!source)return;
  updateSource(s,source,input.value);dirty();
  // Keep typing focus and IME composition in the original textarea.
  const space=4-s.sources.filter(r=>r.text.trim()).length;
  get('.fu-inputs h3 span').textContent=(4-space)+' / 4';
  get('.fu-inputs [data-fu="example"]').hidden=space<2;
  get('[data-fu="history"]').disabled=!space;
  if(!space){s.history=false;get('.fu-history').hidden=true;get('[data-fu="history"]').setAttribute('aria-expanded','false')}
  renderResults();
 });
 root.addEventListener('change',e=>{
  const p=find(e.target.dataset.check);
  if(!p)return;
  p.chosen=e.target.checked;
  dirty();renderResults();
  get(`[data-check="${p.id}"]`)?.focus({preventScroll:true});
 });
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-fu]');
  if(!b||b.disabled)return;
  const {fu:action,id,source,group,choose}=b.dataset;
  if(['ask','copy','use','lab'].includes(action)){
   const edit=get('.fu-edit:not([hidden])');
   if(edit){
    const item=find(edit.closest('[data-piece]').dataset.piece);
    if(edit.querySelector('textarea').value!==item.text||edit.querySelector('select').value!==item.field){
     edit.querySelector('textarea').focus();
     return ctx.toast('请先保存或取消正在编辑的片段');
    }
   }
  }
  const p=find(id);
  switch(action){
   case 'jump':get('.fu-preview').scrollIntoView({block:'start'});get('.fu-output')?.focus({preventScroll:true});break;
   case 'add':{
    const name=sourceNames.find(n=>!s.sources.some(r=>r.name===n));
    if(!name)return;
    s.sources.push({name,text:''});renderInputs();get('#fu-src-'+name).focus();break;
   }
   case 'remove':{
    const old=s.sources.find(r=>r.name===source);
    if(!old)return;
    s.pieces=s.pieces.filter(piece=>piece.source!==source);
    if(s.sources.length>1)s.sources=s.sources.filter(r=>r!==old);
    else {old.text='';old.title=''}
    if(s.incoming&&putSource(s,s.incoming.text,s.incoming.title))s.incoming=null;
    refresh();break;
   }
   case 'dismiss':s.incoming=null;renderInputs();break;
   case 'history':s.history=!s.history;renderInputs();get('[data-fu="history"]').focus({preventScroll:true});break;
   case 'import':{
    const r=records[Number(id)];
    if(!r||!putSource(s,r.text,r.idea||'历史记录'))return ctx.toast('最多可添加四份提示词');
    refresh();break;
   }
   case 'example':{
    if(s.sources.filter(r=>r.text.trim()).length>2)return ctx.toast('请留出两个空位');
    example.forEach((text,i)=>putSource(s,text,['城市故事','社区咖啡师'][i]));
    refresh();get('.fu-fragments').scrollIntoView({block:'nearest'});break;
   }
   case 'all':
    s.pieces.forEach(p=>{if(!group||group===p.field)p.chosen=choose==='yes'});
    dirty();renderResults();break;
   case 'edit':{
    const open=get('.fu-edit:not([hidden])');
    if(open&&open.closest('[data-piece]').dataset.piece!==id){
     ctx.toast('请先保存或取消正在编辑的片段');open.querySelector('textarea').focus();return;
    }
    if(open){open.querySelector('textarea').focus();return}
    openEditor(id,p.text,p.field).focus();break;
   }
   case 'cancel':b.closest('.fu-edit').hidden=true;get(`[data-fu="edit"][data-id="${id}"]`).focus();break;
   case 'save':{
    const text=get(`[data-text="${id}"]`).value.trim();
    if(!text)return ctx.toast('片段不能为空，可以取消勾选');
    p.text=text;p.field=get(`[data-field="${id}"]`).value;
    b.closest('.fu-edit').hidden=true;dirty();renderResults();
    get(`[data-fu="edit"][data-id="${id}"]`).focus();break;
   }
   case 'before':
   case 'after':{
    const list=s.pieces.filter(x=>x.field===p.field);
    const neighbor=list[list.indexOf(p)+(action==='before'?-1:1)];
    if(!neighbor)return;
    [p.order,neighbor.order]=[neighbor.order,p.order];
    s.pieces.sort((a,b)=>a.order-b.order);
    dirty();renderResults();get(`[data-text="${id}"]`).focus();break;
   }
   case 'locate':{
    const el=Number(id)?get(`[data-check="${id}"]`):get('#fu-goal');
    el?.focus({preventScroll:true});el?.scrollIntoView({block:'center'});break;
   }
   case 'ask':ask();break;
   case 'ai':
   case 'manual':s.showAI=action==='ai';renderResults(false);break;
   case 'copy':
   case 'lab':
   case 'use':useResult(action);break;
  }
 });
 renderInputs();renderResults();
}
