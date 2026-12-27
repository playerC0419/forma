import {storyPicture} from './story-pictures.js';
import {workPicture} from './work-pictures.js';
import {visualPicture,generatedPicture} from './visual-pictures.js';
import {tripPicture} from './trip-pictures.js';
import {options,dimensions,fields} from './engine.js';
import {icon as I} from './icons.js';
import {values,tripFact} from './preferences.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const picture=(k,v,id)=>tripPicture(k,v,id)||visualPicture(k,v,id)||storyPicture(k,v,id)||workPicture(k,v,id);
const subjects='book chart speech screen canvas camera city nature people tools calendar target idea box food music study fitness'.split(' ');
const palettes='blue green amber rose purple teal'.split(' '), layouts=['left','center','right'];
// Only a short, validated data description is reusable. Never render model markup.
export function customTemplate(entry){
 try{
  const {id,spec:s}=entry;
  if(!/^ai-[a-f0-9-]{36}$/.test(id)||s.id!=='new'||!['write','web','image','other'].includes(s.cat))return null;
  const text=(v,limit)=>{
   if(typeof v!=='string'||!v.trim()||v.length>limit||/[<>\u0000-\u001f]|^(__proto__|prototype|constructor|toString)$/.test(v))throw Error();
   return v.trim()
  };
  const label=v=>{const x=text(v,14);if(/[、|"'=&]/.test(x)||Object.hasOwn(Object.prototype,x))throw Error();return x};
  const title=text(s.title,24),groups=[],questions=[],scenes=[];
  if(!Array.isArray(s.groups)||s.groups.length!==3)return null;
  for(const [i,row] of s.groups.entries()){
   if(!Array.isArray(row)||row.length!==5)return null;
   const [k,q,...opts]=row;
   questions.push(text(q,64));
   const values=[label(k)],art=[];
   for(const [j,option] of opts.entries()){
    if(!Array.isArray(option)||option.length!==5)return null;
    const [v,a,b,p,l]=option;
    values.push(label(v));
    const subject=subjects.includes(a)?a:subjects[(i*3+j)%subjects.length];
    const scene={subject,accent:subjects.includes(b)?b:'none',palette:palettes.includes(p)?p:palettes[(2*i+j)%6],layout:layouts.includes(l)?l:layouts[j]};
    if(art.some(x=>x.palette===scene.palette&&x.subject===subject))scene.palette=palettes.find(p=>!art.some(x=>x.palette===p));
    art.push(scene)
   }
   if(new Set(values.slice(1)).size!==3||groups.some(g=>g[0]===values[0]))return null;
   groups.push(values);scenes.push(art)
  }
  return {id,title,cat:s.cat,seed:'我需要一份关于「'+title+'」的方案',tags:groups.flat(),role:text(s.role,80),method:text(s.method,500),deliver:text(s.deliver,400),checks:text(s.checks,400),groups,questions,scenes}
 }catch{return null}
}
export function cardPicture(t,k,v,id){
 if(!t?.groups)return picture(k,v,id);
 const row=t.groups.findIndex(g=>g[0]===k);
 const col=t.groups[row]?.slice(1).indexOf(v);
 return generatedPicture(t.scenes[row]?.[col]||t.scenes[0][0],id)
}
const headings={
 '论文类型':'准备写哪类论文？','现有材料':'手头已经有什么？','写作任务':'这次想先完成什么？',
 '同行人':'和谁一起出发？','节奏':'想用什么节奏旅行？','偏好':'最想体验什么？',
 '画面风格':'你喜欢哪种画风？','光影':'想让光线带来什么感觉？','画幅':'画面要多宽？',
 '读者':'想写给谁？','语气':'希望读起来是什么感觉？','篇幅':'想写多长？',
 '视觉风格':'第一眼是什么感觉？','交互':'想让访客怎样探索？','交付范围':'希望做到哪一步？',
 '目标':'想先解决什么？','详细程度':'需要讲到多细？','呈现方式':'想怎么读结果？',
 '基础':'你现在处在哪个阶段？','每天投入':'每天能留出多少时间？','学习方法':'喜欢怎么学？',
 '阅读目的':'这次最想读懂什么？','阅读深度':'需要解释到什么深度？','方向':'想从哪里寻找灵感？',
 '限制':'希望遵循哪些限制？','输出':'想看到什么成果？','排查范围':'先检查哪里？',
 '优先级':'现在最重要的是什么？','技术偏好':'喜欢用什么来做？','使用环境':'准备在哪儿运行？'
};
const welcome={
 presentation:'这次汇报，想让听众记住什么？',
 'paper-writing':'这篇论文，想先写到哪一步？',
 'trip-planning':'这趟旅行，你想怎么过？','paper-reading':'想从这篇论文里找到什么？','study-plan':'找到适合自己的学习节奏',
 'ideation':'从喜欢的画面里找灵感',developer:'先定下开发偏好',debugging:'找准排查的起点',web:'你心中的网站是什么样？',
 image:'哪种画面最贴近你的想象？',write:'先定下这篇文字的基调',other:'你想得到怎样的结果？'
};
const countLabel=n=>n?'已选 '+n:'可多选';
const allLabel=full=>full?'清空本组':'全都要';
export function allChoicesButton(key,choices,d,className=''){
 const current=values(d.selected[key]),full=choices.every(v=>current.includes(v));
 return `<button type="button" class="${esc(className)}" data-action="all-choices" data-key="${esc(key)}" aria-pressed="${full}" aria-label="${allLabel(full)}，${esc(key)}">${allLabel(full)}</button>`
}
export function refreshGroupButtons(d){
 for(const button of document.querySelectorAll('[data-action="all-choices"]')){
  const group=button.closest('.prefGroup,dialog');
  if(!group)continue;
  const key=button.dataset.key,current=values(d.selected[key]);
  const choices=[...group.querySelectorAll('[data-action="option"]')].filter(b=>b.dataset.key===key);
  const count=choices.filter(b=>current.includes(b.dataset.v)).length;
  const full=choices.length>0&&count===choices.length;
  button.setAttribute('aria-pressed',String(full));
  button.setAttribute('aria-label',allLabel(full)+'，'+key);
  button.textContent=allLabel(full);
  const badge=group.querySelector('.prefCount');
  if(badge)badge.textContent=countLabel(count)
 }
}
export function gallery(t,d,compact=false){
 return options(t).map(([key,...choices],r)=>{
  const current=values(d.selected[key]).filter(v=>choices.includes(v));
  return `<fieldset class="prefGroup" aria-label="${esc(key)}" data-group="${esc(key)}">
   <legend><span class="prefHeader">
    <span class="prefTitle">${esc(compact?key:t.questions?.[r]||(t.id==='presentation'?['主要讲给谁听？','希望用怎样的语气？','讲稿想写多长？'][r]:headings[key])||key)}<small class="prefCount">${countLabel(current.length)}</small></span>
    <span class="groupTools">
     <button type="button" data-action="magnify" title="放大看" data-key="${esc(key)}" aria-label="放大查看${esc(key)}"><svg width="16" height="16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7.2"/><path d="M15 15l6 6M10 7v6M7 10h6"/></svg></button>
     <button class="autoPick" type="button" data-action="unsure" data-key="${esc(key)}" aria-label="帮我选${esc(key)}">${I('dice',15)}帮我选</button>
     ${allChoicesButton(key,choices,d)}
    </span>
   </span></legend>
   <div class="prefGrid" style="--count:${choices.length}">${choices.map((v,i)=>`<button type="button" class="picOption" data-key="${esc(key)}" data-v="${esc(v)}" data-action="option" aria-pressed="${current.includes(v)}">
     <span class="scene" aria-hidden="true">${cardPicture(t,key,v,'pic'+r+'v'+i)}<i>${I('check',15)}</i></span><span class="picName">${esc(v)}</span></button>`).join('')}</div>
   </fieldset>`
 }).join('')
}
export function tripFields(d){
 const render=(k,title,ph,n)=>`<label>${title}<input type="text" data-trip="${k}" autocomplete="off" maxlength="${n}" value="${esc(d.trip?.[k])}" placeholder="${ph}"></label>`;
 return `<div class="tripFields">${render('destination','目的地','还没想好',44)}${render('days','时长','几天',18)}${render('budget','预算','不限',34)}</div>`
}
export const starters=[
 ['旅行规划','我想做个旅游规划','偏好','自然风光'],
 ['画一幅画','帮我画一座未来城市','画面风格','电影摄影'],
 ['设计网站','帮我设计个人作品集网站','视觉风格','杂志排版']
];
export const starterStrip=()=>`<div class="samples" aria-label="从示例开始">${starters.map(([label,,k,v],i)=>`<button type="button" data-action="sample" data-v="${i}"><span>${picture(k,v,'sample'+i)}</span>${label}</button>`).join('')}</div>`;
export function facts(d){
 return [tripFact(d.trip),...Object.values(d.selected)].filter(Boolean).join(' · ')
}
export function summaryLine(d,t){
 const s=d.selected,trip=d.trip||{},days=trip.days?.trim();
 if(t.id==='trip-planning'){
  const parties=values(s['同行人']),paces=values(s['节奏']);
  const party=parties.length===1?{'独自出发':'一个人','两个人':'两个人一起','朋友同行':'和朋友一起','全家同行':'和家人一起'}[parties[0]]:'';
  const companions=parties.length>1?'按'+parties.join('、')+'分别规划':'';
  const pace=paces.length>1?'节奏上兼顾'+paces.join('、'):{'轻松闲逛':'慢慢逛，给临时发现留点时间','高效游览':'顺路多看几个地方，少走回头路','深度体验':'少换地方，花时间深入体验'}[paces[0]];
  const bits=[(party||'')+(trip.destination?.trim()?'去'+trip.destination.trim():'')+(days?'玩'+days+(/^\d+$/.test(days)?'天':''):''),companions,pace,s['偏好']?'想体验'+s['偏好']:'',trip.budget?.trim()?'预算 '+trip.budget.trim():''].filter(Boolean);
  return bits.length?bits.join('，')+'。':'还没决定去哪儿也没关系，先挑喜欢的画面。'
 }
 const opts=options(t).map(([k])=>s[k]&&k+'选「'+s[k]+'」').filter(Boolean);
 return opts.length?opts.join('，')+'。':'点击喜欢的画面，我们会把这些偏好写进提示词。'
}
const poster=(d,t)=>{
 const [key,...choices]=options(t)[0],item=values(d.selected[key]).find(v=>choices.includes(v))||choices[0];
 if(t.id!=='trip-planning')return cardPicture(t,key,item,'briefposter');
 return `<svg viewBox="0 0 400 146" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
 <linearGradient id="brsky" x2="0" y2="1"><stop stop-color="#75c4e0"/><stop offset=".8" stop-color="#ffebbf"/></linearGradient>
 <linearGradient id="brsea" x2="0.3" y2="1"><stop stop-color="#98dbc8"/><stop offset="1" stop-color="#278caa"/></linearGradient>
 </defs>
 <rect width="400" height="146" fill="url(#brsky)"/><circle cx="246" cy="51" r="30" fill="#fff9cf"/>
 <path fill="#fff8df" opacity=".85" d="M145 46h80q-25-4-26-10q-14-7-29 1q-15 1-25 9M269 56h99q-15-8-27-7q-14-17-36-4q-21 0-36 11"/>
 <path d="M0 57L60 34L111 69L141 62L177 72L223 66L270 84L327 65L400 54V120H0Z" fill="#81b6b9"/>
 <path d="M0 38Q42 33 95 78Q125 67 206 94L0 110Z" fill="#3b8b91"/>
 <path d="M400 45L344 48L309 74L248 96L400 104Z" fill="#468e91"/>
 <path d="M0 88H400V146H0Z" fill="url(#brsea)"/>
 <path fill="#fff5bb" d="M210 90h72l-39 3l45 2l-85 2l40-3ZM223 100l45-1l-23 3l22 2l-51 1l17-3ZM245 110l32 1l-58 2ZM204 119h69l-25 2l33 3l-77-1l20-2Z"/>
 <path fill="#fffbea" d="M182 88l-2 26h-14Zm2 7l10 19h-10Z"/><path d="M164 116h32l-6 4h-21Z" fill="#a54224"/>
 <path d="M276 98L317 79L351 72L400 34V149H334L345 126L304 119L328 104Z" fill="#1e6671"/>
 <path d="M400 70L356 94L333 93L300 98L337 82L369 64L400 56Z" fill="#76a054"/>
 <path d="M0 72Q35 54 95 100L141 110L93 124L112 149H0Z" fill="#1e6671"/>
 ${Array.from({length:11},(_,i)=>`<g transform="translate(${i<6?15+15*i:316+(i-6)*16},${i<6?69+i*6:80-(i-6)*4})"><rect width="16" height="${10+i%4*3}" fill="${['#fee4b2','#ffefc6','#fac192'][i%3]}"/><path d="M-2 0l9-7h8l4 7Z" fill="#d1633e"/><path d="M3 4h3v4H3zm7 0h3v4h-3Z" fill="#275161"/></g>`).join('')}
 <path d="M0 104L68 117L118 140L176 146H0ZM400 85L378 108L380 123L324 133L290 146H400Z" fill="#133f46"/>
 <path d="M0 4Q168 65 400 0" fill="none" stroke="#214455" stroke-width="1.7"/>
 <g transform="translate(100 38)" fill="#233e47"><path d="M0-10v17M-8 6H8" stroke="#20364e" stroke-width="3"/><rect x="-18" y="6" width="36" height="27" rx="8" fill="#df573b"/><path d="M-16 12h32v10h-32Z"/><path d="M-5 12v10M5 12v10" stroke="#fce4b8" stroke-width="2"/><rect x="-13" y="31" width="26" height="4" rx="2"/></g>
 <path d="M156 48q7 0 10 5q3-6 10-7M192 58q5-1 8 3q4-5 9-5M298 32q5 0 8 3q4-6 10-5" fill="none" stroke="#264353" stroke-width="1.7"/></svg>`
};
export function previewCard(d,t){
 return `<div class="previewPic ${t.id==='trip-planning'?'land':'largeArt'}">${poster(d,t)}</div><div class="wish">
 <div class="wishHead"><strong>${t.id==='trip-planning'?'我的行程':'我的偏好'}</strong><button type="button" data-action="clear-prefs" class="textbutton">重置</button></div>
 ${t.id==='trip-planning'?tripFields(d):''}
 <p id="prefStory" aria-live="polite">${esc(summaryLine(d,t))}</p>
 <label class="remark">补充要求<textarea id="extra" maxlength="2000" rows="2" placeholder="${t.id==='trip-planning'?'比如，想晚点起床，尽量少换酒店':'还有什么想要保留或避开的？'}">${esc(d.extra)}</textarea></label>
 <span id="conflict" role="status">${esc('')}</span>
 </div>`
}
export function briefAiAction(id,enabled){
 const read=id==='read'||id==='compact',action=read?'ir-read':'customize';
 const label=read?'AI 补充':'AI 重新设计选图';
 const tip=read?'用 AI 补充需求分析':'由 AI 根据你的想法设计新选图';
 const desc=enabled?tip:'接入 AI 后可'+(read?'补充需求分析':'按需设计新选图');
 return `<button type="button" class="${read?'irBtn irRead':'textbutton'}" data-action="${action}" title="${desc}" aria-label="${desc}" ${enabled?'':'disabled data-ai-locked'}>${I(enabled?'spark':'lock',15)}${label}</button>`+
  (!enabled&&id!=='read'?'<button type="button" class="gateLink" data-action="connection" aria-haspopup="dialog">接入 AI</button>':'')
}
function aiSlot(id,enabled){
 return '<span class="aiSlot" data-brief-ai="'+id+'">'+briefAiAction(id,enabled)+'</span>'
}
export function briefPage(d,t,ai){
 return `<section class="intake fade">
 <div class="briefline">${I(t.cat,18)}<span>${esc(d.idea)}</span><button type="button" data-action="revise" class="textbutton">${I('write',16)}修改想法</button></div>
 <div id="reviewSpace"></div>
 <div class="questionTitle">
 <div class="matchInfo"><span>${I(t.groups?'spark':'auto',16)}${esc(d.matchSource||'本地匹配')} · ${esc(t.title)}</span><button type="button" data-action="rematch" class="textbutton">更换模板</button>${aiSlot('cards',ai)}</div>
 <h2>${esc(t.groups?'为「'+t.title+'」选偏好':welcome[t.id]||welcome[t.cat])}</h2>
 <p>${d.matchNote?esc(d.matchNote):'每组都能多选，再点一次可取消。不确定的可以留空。'}</p></div>
 <div class="intakeGrid">
 <div class="intakeOptions">${gallery(t,d)}</div>
 <aside class="wishCard"><div id="wishInner">${previewCard(d,t)}</div>
 <div class="continueRow"><button type="button" class="ghost" data-action="skip-ideas">转快速生成</button><button type="button" class="primary" data-action="directions">${I('spark',18)}比较方向</button></div>
 <p class="modeLabel">${ai?'使用已连接的模型':'使用本地模板'} · 选择偏好时不调用模型</p></aside>
 </div></section>`
}
export function refreshPreview(d,t){
 const line=document.querySelector('#prefStory');
 if(!line)return;
 line.textContent=summaryLine(d,t);
 if(t.id!=='trip-planning')document.querySelector('.previewPic').innerHTML=poster(d,t);
}
export function travelCover(d,item,i){
 const interest=values(d.selected['偏好']),[pace]=values(d.selected['节奏']),[party]=values(d.selected['同行人']);
 const words=item.title+' '+item.preview;
 const mode= /美食|早餐|小吃|尝|一口|餐馆|味道/.test(words)?['偏好','街巷美食']:
 /展馆|艺术|历史|古迹|博物馆|建筑/.test(words)?['偏好','人文艺术']:
 /湖|海|山|森林|风景|绿地/.test(words)?['偏好','自然风光']:null;
 const pref=i===0?['偏好',interest[0]||mode?.[1]||'当地生活']:i===1?['节奏',pace||'轻松闲逛']:party?['同行人',party]:['偏好',interest[1]||'人文艺术'];
 return picture(...pref,'travelcover'+i);
}

// The original wording, confirmed additions, and open questions remain visually distinct.
export function reviewMarkup(d,{compact=false,collapsed=false,editing=-1,loading=false,canAsk=false,error=''}={}){
 const review=d.review;
 if(!review||d.mode==='polish'||review.input!==d.idea)return '';
 const rows=review.rows.map((r,i)=>({...r,i}));
 const stated=rows.filter(r=>!r.removed&&(r.origin==='explicit'||r.answer));
 const waiting=rows.filter(r=>!r.removed&&!r.answer&&r.origin!=='explicit');
 const removed=rows.filter(r=>r.removed);
 const btn=(action,i,label,content,cls='')=>`<button class="irBtn ${cls}" data-action="ir-${action}" data-v="${i}" aria-label="${esc(label)}" title="${esc(label)}" type="button">${content}</button>`;
 const rlabel=r=>r.origin==='question'?(r.answer?'已回答':'待明确'):r.field==='need'&&r.answer?'需求':dimensions[r.field];
 const edit=r=>`<div class="irEditor" data-index="${r.i}"><label for="intentEdit">${esc(r.origin==='question'?r.text:dimensions[r.field])}</label>
   <textarea id="intentEdit" rows="2" maxlength="240" placeholder="${r.origin==='question'?'在这里补充…':'写下准确的要求…'}">${esc(r.answer||(r.origin==='question'?'':r.text))}</textarea>
   <div>${btn('cancel',r.i,'取消编辑','取消')}${btn('save',r.i,'确认并保存','确认','irAdopt')}</div></div>`;
 const item=r=>{
  if(editing===r.i)return edit(r);
  const label=rlabel(r),text=r.answer||r.text,ask=r.origin==='question'&&!r.answer;
  const guess=r.origin==='inferred'&&!r.answer;
  return `<div class="irLine ${guess?'isGuess':''}" data-index="${r.i}" data-origin="${r.answer?'confirmed':r.origin}">
   <div class="irWords">
    <span class="irTag">${esc(label)}</span>
    ${guess?`<span class="irSource ${r.ai?'aiInk':''}">${r.tentative?'原话待定':r.ai?'AI 推测':'本地建议'}</span>`:''}
    ${r.answer?`<span class="irConfirmed">${r.origin==='explicit'?'已修改':'已确认'}</span>`:''}
    <span class="irBody ${r.ai&&(guess||ask)?'aiInk':''}">${r.origin==='question'&&r.answer?esc(r.text)+' ':''}${esc(text)}</span>
    ${guess&&r.ai&&r.quote&&r.quote!==text?'<small class="irEvidence">依据「'+esc(r.quote)+'」</small>':''}
   </div>
   <div class="irActions">
    ${guess?btn('adopt',r.i,'采纳这条建议','采纳','irAdopt'):''}
    ${btn('edit',r.i,(ask?'回答':'修改')+' · '+label,ask?'补充':I('write',15),ask?'irAdopt':'')}
    ${r.answer?btn('restore',r.i,'撤销修改 · '+label,I('history',15)):''}
    ${btn('remove',r.i,(guess||ask?'忽略':'移除')+' · '+label,I('close',14))}
   </div></div>`
 };
 return `<section class="intentBox ${compact?'compactIntent':''} ${collapsed?'folded':''}" aria-label="想法梳理">
  <div class="irHead">
    <button data-action="ir-fold" class="irTitle" aria-controls="intentRows" aria-expanded="${!collapsed}" type="button">${I('auto',18)}想法梳理${I('down',16)}</button>
    <span class="irMeta" role="status">${loading?'<span class="aiInk busyInk">AI 正在梳理…</span>':(review.assisted?'<span class="aiInk">AI 已梳理</span>':'本地梳理')}${collapsed?' · '+stated.length+' 条明确，'+waiting.length+' 条待确认':''}</span>
    ${!loading&&!review.assisted&&!collapsed?aiSlot(compact?'compact':'read',canAsk):''}
  </div>
  <div id="intentRows" ${collapsed?'hidden':''}>
    <div class="irColumns">
     <div class="irGroup stated"><h3>你已明确 <small>${stated.length}</small></h3>
       ${stated.map(item).join('')||'<p>先保留你的原话，等你补充更明确的要求。</p>'}</div>
     <div class="irGroup possible"><h3>待你确认 <small>确认后才写入提示词</small></h3>
       ${waiting.map(item).join('')||'<p>当前没有待确认项，可以继续创作。</p>'}
       ${error?'<p role="status">'+esc(error)+'</p>':''}
     </div>
    </div>
    ${removed.length?`<details class="irRemoved"><summary>已忽略 ${removed.length} 条</summary>${removed.map(r=>'<div><span>'+esc(r.text)+'</span>'+btn('restore',r.i,'恢复这条内容','恢复')+'</div>').join('')}</details>`:''}
  </div>
 </section>`
}

// Older records name the model for the whole result. A lock only controls future
// overwrites, so it is never used as evidence of who wrote an earlier section.
const creditNames={ai:'AI 生成',manual:'手动编辑',template:'本地模板',legacy:'逐段来源未记录',unknown:'来源未记录'};
const usedModel=d=>typeof d.source==='string'&&!!d.source.trim()&&!/^(?:本地|离线|无 AI|模板|手动)/.test(d.source);
export function sectionOrigin(d,k){
 const saved=d.sectionOrigins?.[k];
 if(Object.hasOwn(creditNames,saved))return saved;
 if(d.aiSections?.[k]===true)return 'ai';
 if(d.aiSections?.[k]===false)return 'unknown';
 return usedModel(d)?'legacy':'unknown'
}
export function setOrigin(d,k,kind){
 d.sectionOrigins??={};d.aiSections??={};
 d.sectionOrigins[k]=kind;
 d.aiSections[k]=kind==='ai'
}
export function recordOrigins(d,generated){
 for(const k of Object.keys(fields))setOrigin(d,k,d.locked?.[k]?sectionOrigin(d,k):generated?'ai':'template')
}
export function sectionCredit(d,k){
 const kind=sectionOrigin(d,k);
 if(kind==='legacy'||kind==='unknown')return '';
 return kind==='ai'?'<span class="sectionCredit aiByline aiInk">'+I('spark',14)+'AI 生成</span>':
  '<span class="sectionCredit plainByline">'+creditNames[kind]+'</span>'
}
export function resultCredit(d){
 if(!d.id)return '';
 const kinds=Object.keys(fields).map(k=>sectionOrigin(d,k));
 const count=kinds.filter(v=>v==='ai').length;
 const legacy=kinds.includes('legacy');
 const ai=usedModel(d)||count>0||legacy;
 const title=count===kinds.length?'AI 生成':ai?'AI 参与':d.source==='本地模板'?'本地模板':'';
 if(!title)return '';
 const note=legacy?(count?'部分段落来自旧版，未记录逐段来源。':'旧版只记录了模型，无法确认每段的来源。'):
  count>0&&count<kinds.length?'蓝色标出 '+count+' 段 AI 生成的内容。':
  !count&&ai&&kinds.includes('unknown')?'这一版没有可核实的 AI 原文段落。':'';
 return '<span class="resultBadge'+(ai?' modelCredit':'')+'">'+(ai?I('spark',15):I('library',14))+title+'</span>'+(note?'<span>'+note+'</span>':'')
}
