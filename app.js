import {isLocal,webBase,website,usage,source as companionDownload,connectTabs,localStatus,runLocal,transferData,partNames,describe} from './companion.js?v=0783608da767c487';
import {parseHandoff,composeHandoff} from './handoff.js';
import {targets,formatPrompt,targetHint,learnPreferences,automaticPreferences,learnFromDraft,corrections,reasons,revisionPlan,feedbackStats} from './profile.js';
import {mountReverse} from './reverse.js';
import {mountDiscover} from './discover.js';
import {mountFusion} from './fusion.js';
import {mountLab} from './lab.js';
import {extractIntent,reconcile,values,setChoice,setAllChoices,suggestion} from './preferences.js';
import {sectionOrigin,setOrigin,recordOrigins,sectionCredit,resultCredit,reviewMarkup,picture,customTemplate,cardPicture,briefPage,briefAiAction,starters,starterStrip,refreshPreview,refreshGroupButtons,allChoicesButton,gallery,tripFields,facts,travelCover} from './brief.js';
import {tripDirections} from './trip-planner.js';
import {localDirections} from './directions.js';
import {illustration} from './explore.js';
import {templates} from './templates.js';
import {icon as I} from './icons.js';
import {sculpture} from './art.js';
import {reviewIdea,reviseIntent,syncIntent,dimensions,currentIdea,names,styles,fields,defaults,detect,options,build,sectionsText,constraints,conflict,vague} from './engine.js';

const $=(q,el=document)=>el.querySelector(q), all=(q,el=document)=>[...el.querySelectorAll(q)];
const app=$('#app'),menu=$('#menu'),modal=$('#modal'),notice=$('#notice');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mini=(action,name,label,more='')=>`<button type="button" class="icon" data-action="${action}" title="${esc(label)}" aria-label="${esc(label)}" ${more}>${I(name,18)}</button>`;
const btn=(action,content,cls='',attr='')=>`<button type="button" data-action="${action}" class="${cls}" ${attr}>${content}</button>`;
const clone=obj=>JSON.parse(JSON.stringify(obj));
const storage=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('forma.pages.1.'+key))??fallback}catch{return fallback}};
function save(key,val){try{localStorage.setItem('forma.pages.1.'+key,JSON.stringify(val));return true}catch{return false}}
let records=storage('records',[]),prefs={history:true,smart:true,anim:true,autoGuide:true,...storage('prefs',{})};
prefs.idleHints??=prefs.autoGuide;
let d=clone(defaults),page='home',flash,engine={available:false},filter='all',search='',panel='',randomSet=[],pending=0,editTimer,menuOwner=null;
const personalize=()=>document.documentElement.classList.toggle('still',!prefs.anim);
const tNow=()=>((d.custom&&d.choice===d.custom.id&&customTemplate(d.custom))||detect(currentIdea(d),d.cat,d.choice));
function toast(s){notice.textContent=s;notice.classList.add('visible');clearTimeout(flash);flash=setTimeout(()=>notice.classList.remove('visible'),2900)}

const workModes=[
 ['quick','快速生成','写清任务，直接拿到可以复制和编辑的提示词。','M13.5 2 4 14h7l-.5 8L20 10h-7z'],
 ['inspire','灵感探索','从一句模糊的想法出发，比较三个方向，拼出你的创意简报。','M8.5 17v-1c0-2-3.5-3.5-3.5-7a7 7 0 1 1 14 0c0 3.5-3.5 5-3.5 7v1zM10 21h4m-2-4v-6m-2-2 2 2 2-2'],
 ['discover','模板发现','找创作方法、复用保存的选图，或从社区挑一份模板。','M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6M7 10h6m-6-3h3'],
 ['fusion','提示词融合','拆开几份提示词，挑出值得保留的片段，再组合成一份。','M3 6h3c5 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3c5 0 6-12 12-12h3m-3-3 3 3-3 3'],
 ['reverse','反向解析','从文字或图片里提取创作方法，换个主题也能用。','m14 3 1.8 5.2L21 10l-5.2 1.8L14 17l-1.8-5.2L7 10l5.2-1.8zM5 15l1.1 2.9L9 19l-2.9 1.1L5 23l-1.1-2.9L1 19l2.9-1.1zM5 2v4M3 4h4'],
 ['lab','实验室','让两版提示词回答同一道题，比较结果，再试一版。','M9 3h6M10 3v6L3.8 19a1.5 1.5 0 0 0 1.3 2h13.8a1.5 1.5 0 0 0 1.3-2L14 9V3M7 14h10m-6 3h.1']
];
const featureMounts={reverse:mountReverse,discover:mountDiscover,fusion:mountFusion,lab:mountLab};
let featureStates={},startMode='inspire',originPage='home',mounted='',featureAbort=null;
let refreshDiscover=null;
const targetById=id=>targets.find(t=>t.id===id);
let usualTarget=targetById(storage('target',''))?.id||'',targetId=usualTarget||'auto',candidate=targetId;
let askedTarget=!!usualTarget,once=false,firstTarget=false;
let memory=learnPreferences(storage('memory',[]),{},{});
let consent=storage('automaticMemory',null),releaseConsent;
prefs.remember=consent===true;
const learnedFor=(draft=d)=>prefs.remember?automaticPreferences(memory,tNow(),draft):[];
const activeNote=(draft=d)=>learnedFor(draft).map(m=>(m.key==='偏好'?'兴趣':m.key)+' · '+m.value).join('，');
const goalSignature=()=>currentIdea(d)+'|'+constraints({...d,personal:''});
const currentTarget=()=>targetById(targetId);
const finalText=sections=>formatPrompt(sections,targetId);
const advanced=()=>!!(smart()&&engine.studio);
function modeGlyph(path){
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
}
function modeDock(id){
 return '<nav class="modeDock" aria-label="工作模式">'+workModes.map(([v,label,desc,path])=>
  btn('work-mode',modeGlyph(path)+label,'modeTab','data-v="'+v+'" aria-pressed="'+(id===v)+'" title="'+desc+'"')
 ).join('')+'</nav>'
}
function modelBar(){
 return '<div class="modelBar">'+btn('target',I('tune',15)+'适配 '+currentTarget().name+(once?' · 本次':'')+I('down',13),'modelChoice','title="选择提示词将用于哪个模型"')+
 '<i></i>'+btn('memory',I('star',15)+(prefs.remember?'记忆已开启':'偏好记忆'),'memoryChoice','aria-label="管理偏好记忆"')+'</div>'
}
function targetDialog(){
 $('#panelBody').innerHTML='<p class="modelExplain">准备把提示词用在哪？Forma 会调整写法和复制格式。'+(smart()?'当前运行模型仍为 '+esc(modelName())+'。':'此处只改变导出格式，不会连接或调用 AI。')+'</p><div class="targetList">'+targets.map(t=>
 btn('target-option','<span><b>'+t.name+'</b><small>'+t.hint+'</small></span>'+I('check',17),'targetOption','data-v="'+t.id+'" aria-pressed="'+(t.id===candidate)+'"')
 ).join('')+'</div><div class="modelButtons">'+btn('set-target','仅此次创作','ghost','data-v="once"')+btn('set-target','始终使用','primary','data-v="always"')+'</div>'
}
function consentDialog(){
 $('#panelBody').innerHTML=`<div class="consentHero">
  <span class="memoryBloom" aria-hidden="true">${I('star',26)}</span>
  <p>你常选的风格，下次可以直接用。</p>
  <div class="memoryPreview" aria-label="自动记忆示例"><span>例如，写故事</span><b>${I('check',15)} 自然真诚</b></div>
 </div>
 <p class="consentText">开启后，Forma 会在生成时记住你手选的偏好，以及原话中明确指定的内置风格。同类任务自动沿用，优先听你这次的要求。</p>
 <p class="privacyHint">记忆只在本机保存选项和次数。使用 AI 时，会把本次用到的偏好发给所选模型。创作历史单独管理。</p>
 ${memory.length?'<p class="privacyHint">开启后会沿用已有的选图偏好。</p>':''}
 <div class="modelButtons">${btn('consent','暂不开启','ghost','data-v="off"')}${btn('consent','开启自动记忆','primary','data-v="on"')}</div>
 <p class="consentFoot">随时在「偏好记忆」里暂停或清空。</p>`
}
function chooseMemory(on){
 consent=prefs.remember=on;
 if(!save('automaticMemory',on)||!save('prefs',prefs))toast('无法保存设置，本次选择只在此页面生效。');
 if(!on){d.explicitPicks={};delete d.typedIdea;delete d.pauseMemory}
}
function memoryDialog(){
 const old=!!storage('preference','');
 $('#panelBody').innerHTML='<div class="setting">'+toggle('remember','自动记住并沿用偏好')+
 '<p>只记内置选项和使用次数。手选或明确指定风格并生成后才会学习。全选、帮选、AI 推测和自动沿用都不计次。</p>'+
 '<p>同类任务优先沿用最常用的选项，次数并列时留空。当前要求优先。关闭后暂停学习和使用，已有记录会保留。</p></div>'+
 '<div class="setting"><h3>这台设备上记住的偏好</h3><div class="learned">'+(memory.length?memory.map((m,i)=>'<div><span>'+esc(names[m.cat])+' · '+esc(m.key)+'　<b>'+esc(m.value)+'</b> × '+m.count+'</span>'+mini('remove-memory','trash','移除'+m.value,'data-v="'+i+'"')+'</div>').join(''):'<p>还没有偏好。试试选一种语气，或说「我喜欢自然真诚的语气」。</p>')+
 '</div>'+(old?'<p>已停用旧版手填要求。清空记忆也会删除旧版要求。</p>':'')+
 '<p>使用 AI 时，相关偏好会随本次请求发送。清空记忆不会删除历史作品。</p></div><div class="modelButtons">'+btn('clear-memory','清空记忆','ghost')+btn('save-memory','完成','primary')+'</div>'
}
// Respect consent changes and removals in other tabs of this origin.
window.addEventListener('storage',event=>{
 if(event.key!==null&&!['forma.pages.1.automaticMemory','forma.pages.1.memory'].includes(event.key))return;
 const allowed=storage('automaticMemory',false)===true;
 if(!allowed){d.explicitPicks={};delete d.typedIdea;delete d.pauseMemory}
 consent=prefs.remember=allowed;
 memory=learnPreferences(storage('memory',[]),{},{});
 if(modal.open&&panel==='consent'){modal.close();return}
 if(modal.open&&panel==='memory')memoryDialog();
 if(!$('#idea')?.disabled)applyProfile()
});
function setMemoryOptions(){
 chooseMemory($('[data-pref=remember]').checked);
 modal.close();applyProfile()
}
function learnPicks(t){
 if(prefs.remember&&!d.pauseMemory){
   const next=learnFromDraft(memory,d,t);
   if(JSON.stringify(next)!==JSON.stringify(memory)){memory=next;if(!save('memory',memory))toast('空间不足，本次偏好只在本页保留。')}
 }
 delete d.typedIdea;d.explicitPicks={}
}
function remembered(){
 if(!prefs.remember||d.mode==='polish'||!d.idea.trim())return '';
 const rows=learnedFor({...d,pauseMemory:false});
 if(!rows.length)return '';
 const pause=d.pauseMemory;
 return '<aside class="recall">'+I('star',15)+'<span>'+(pause?'本次已暂停':(page==='studio'&&d.dirty?'下次生成将沿用':'自动沿用'))+'</span><strong>'+rows.map(r=>esc(r.value)).join(' · ')+'</strong>'+btn('pause-memory',pause?'恢复使用':'本次不用','recallManage','aria-pressed="'+!!pause+'"')+btn('memory','管理','')+'</aside>'
}
function refreshRecall(){
 const host=$('#homeMemory')||$('#currentMemory');
 if(host)host.innerHTML=remembered()
}
function applyProfile(){
 for(const bar of all('.modelBar'))bar.outerHTML=modelBar();
 refreshRecall();
 if($('#reviewSpace')&&d.review)drawReview();
 if(page==='studio'){
   if(d.personal!==activeNote())dirty();
   results()
 }
 d.personal=activeNote();
 if(Object.hasOwn(featureMounts,page))showFeature(page);
}
function askTarget(){
 firstTarget=true;askedTarget=true;openPanel('target')
}
function applyTarget(scope){
 if(scope==='always'){
   usualTarget=candidate;
   if(!save('target',candidate))toast('空间不足，目标格式只在本页保留。')
 }
 targetId=candidate;once=scope==='once';askedTarget=true;
 modal.close();applyProfile()
}
function endOnce(){
 if(!once)return;
 once=false;targetId=usualTarget||'auto';askedTarget=!!usualTarget;
}
function profileKey(){
 return JSON.stringify([mode,sessionApi?.provider.id,smart(),advanced(),smart()?modelName():'',targetId,activeNote()])
}
function restoreFeatureConnection(){
 if(Object.hasOwn(featureMounts,page)&&mounted!==profileKey()&&!modal.open)showFeature(page)
}
function dropFeature(){
 refreshDiscover=null;
 featureAbort?.abort();featureAbort=null;mounted=''
}
function beginWork(next,seed){
 if(!workModes.some(([v])=>v===next))return;
 if(page===next&&!seed)return;
 if(!Object.hasOwn(featureMounts,page))originPage=page;
 if(page==='home'&&(next==='quick'||next==='inspire')&&!$('#idea')?.disabled){
   return changeHomeMode(next,'new')
 }
 switchPage();
 if(!Object.hasOwn(featureMounts,next)){
   if(next==='quick'&&d.mode==='new'&&startMode==='inspire'&&page==='brief')d.dirty=true;
   startMode=next;d.mode='new';return home(true)
 }
 showFeature(next,seed)
}
function useResult({idea,sections,title,ai,sectionOrigins},model){
 if(!sections||!Object.values(sections).some(x=>String(x).trim()))return toast('请先生成或选择需要的内容。');
 switchPage();
 const goal=String(idea||sections.goal||title||'').slice(0,4800);
 const keep=goal===currentIdea(d)&&!d.id;
 d={...(keep?d:clone(defaults)),idea:keep?d.idea:goal,style:d.style,id:crypto.randomUUID(),sections:{},usedTitle:title,source:ai?model||'AI':'本地整理',locked:{},mode:'new',dirty:false};
 for(const k in fields){
   d.sections[k]=String(sections[k]||'');
   setOrigin(d,k,sectionOrigins?.[k]||(ai?'ai':'template'))
 }
 d.basis=clone(d.sections);
 reviewIdea(d,tNow());syncSelected();d.lastGoal=goalSignature();
 record();workspace(true);
 if(innerWidth<=850&&!tour.open)$('.result')?.scrollIntoView({block:'start'})
}
function referencePanel(){
 if(!d.reference)return '';
 return '<details class="carried templateReference"><summary>已带入参考方法</summary><p>'+esc(d.reference)+'</p>'+btn('remove-reference','移除参考方法','textbutton')+'</details>'
}
function showFeature(next,seed){
 const arriving=page!==next;
 dropFeature();
 const controller=featureAbort=new AbortController(),ticket=pending;
 const state=featureStates[next]??={};
 if(next==='lab'){
   if(seed?.pair)state.trialOpen=true;
   else if(seed?.prompt)state.trialOpen=false
 }
 page=next;document.body.dataset.page=page;mounted=profileKey();
 const [,label,desc]=workModes.find(([v])=>v===next);
 const back=d.id?'返回工作台':originPage==='brief'?'返回选图':'返回首页';
 const idea=currentIdea(d),chosen=constraints({...d,personal:''});
 const shared=[chosen,activeNote()].filter(Boolean).join('\n');
 const ctxPrefs=state.omitPrefs?'':shared.slice(0,2000);
 app.innerHTML='<section class="featureHub'+(arriving?' fade':'')+'">'+modeDock(next)+'<div class="featureHead"><div><h1>'+label+'</h1><p>'+desc+'</p></div><div class="featureSwitch">'+modelBar()+btn('feature-back',back,'textbutton')+'</div></div>'+
 (next==='lab'&&(state.trialOpen||state.trial)?'<div class="trialBar"><span>'+ (state.trialOpen?'改稿对比 · A 是上一版，B 是改进版。使用同一份输入测试。':'普通实验 · 之前的改稿对比已在本页保留。')+'</span>'+btn('toggle-trial',state.trialOpen?'切回普通实验':'查看改稿对比','textbutton')+'</div>':'')+
 (shared?'<details class="carried"><summary>'+(ctxPrefs?'沿用的选择和要求'+(shared.length>2000?'（前 2000 字）':''):'本模式已暂停沿用偏好')+'</summary><p>'+esc(ctxPrefs)+'</p>'+btn('share-choices',ctxPrefs?'本模式暂停沿用':'恢复使用','textbutton')+'</details>':'')+'<div id="featureBody"></div></section>';
 const host=$('#featureBody');
 const active=()=>host.isConnected&&!controller.signal.aborted&&ticket===pending;
 const ctx={state,seed,idea,target:currentTarget().name,model:smart()?modelName():'',smart:smart(),advanced:advanced(),vision:!sessionApi||sessionApi.provider.vision,prefs:ctxPrefs,records,
  connect:connectionLink,format:finalText,active,toast,guide:()=>{if(active())offerGuide()},copy:text=>copy(false,text),
   get savedTemplates(){return savedCards.map(customTemplate)},
   get shelfLoading(){return false},
   get shelfFailed(){return false},
   thumbnail:id=>{
     const t=templates.find(t=>t.id===id)||customTemplate(cardEntry(id));
     return t?templateArt(t,'fd'):''
   },
  open:(id,seed)=>{if(active())beginWork(id,seed)},
  compose:(text,reference='',templateId)=>{
     if(!active())return;
     const idea=String(text||'').trim();
     if(!idea||idea.length>4800||reference.length>2000)return toast('请检查目标或参考方法的长度。');
     const same=idea===currentIdea(d).trim()&&d.mode==='new';
     const template=templateId&&allTemplates().find(t=>t.id===templateId);
     if(templateId&&!template)return toast('这套选图已移除，请重新选择。');
     switchPage();
     if(!same)d={...clone(defaults),style:d.style,idea};
     d.reference=reference;d.dirty=true;
     startMode='inspire';
     if(template){
       d.cat='auto';
       if(d.choice!==template.id)setMatch(template,template.groups?'已保存的选图':'手动选择',cardEntry(template.id)||null);
       return showBrief()
     }
     home();
     if(same)return showBrief();
     askForCards()
   },
   use:data=>{if(active())useResult(data,state.lastModel)},
  async ask(action,payload){
    if(!active())throw new DOMException('已离开此模式','AbortError');
    if(!advanced())throw Error('请重新连接模型后重试。');
    const body={...payload,action};
    if(action!=='run'){
      body.target=currentTarget().name;
      body.prefs=ctxPrefs;
      body.context=targetHint(targetId)
    }
    const signal=joinedSignals([controller.signal,timedSignal(140000)]);
    const model=modelName();
    const resp=await modelRequest('/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal},ticket);
    const result=await resp.json();
    if(!active())throw new DOMException('已取消','AbortError');
    if(!resp.ok)throw Error(result.error||'模型暂时不可用，请检查连接。');
    state.lastModel=model;return result
  }
 };
 const refresh=featureMounts[next](host,ctx);
 if(next==='discover')refreshDiscover=refresh;
 offerGuide()
}

let editRow=-1,folded=false,reviewTask=null,reviewError='',liveTimer;
function cancelReview(){
 reviewTask?.abort();reviewTask=null;editRow=-1;reviewError='';
 clearTimeout(liveTimer)
}
function drawReview(){
 const box=$('#reviewSpace');
 if(!box)return;
 const compact=page==='studio';
 box.innerHTML=reviewMarkup(d,{compact,collapsed:folded,editing:editRow,loading:!!reviewTask,canAsk:smart(),error:reviewError})+'<div id="currentMemory">'+remembered()+'</div>';
 if(editRow>=0)$('#intentEdit')?.focus({preventScroll:true})
}
function mountReview(){
 if(d.mode==='polish'||!d.idea.trim()){if($('#reviewSpace'))$('#reviewSpace').replaceChildren();return}
 reviewIdea(d,tNow());folded=page==='studio';editRow=-1;drawReview()
}
function reviewAction(action,i){
 const row=d.review?.rows[i];
 if(action==='read')return supplementReview();
 if(action==='fold'&&editRow>=0)return toast('请先确认或取消正在编辑的内容。');
 if(action==='fold'){folded=!folded;drawReview();$('.irTitle')?.focus({preventScroll:true});return}
 if(!row)return;
 if(editRow>=0&&action!=='cancel'&&action!=='save')return toast('请先确认或取消当前修改。');
 if(action==='edit'||action==='cancel'){
   editRow=action==='edit'?i:-1;drawReview();
   if(editRow<0)$('#reviewSpace [data-index="'+i+'"] button')?.focus({preventScroll:true});
   else $('#intentEdit')?.scrollIntoView({block:'nearest'});
   return
 }
 const value=$('#intentEdit')?.value||'';
 if(action==='save'&&!value.trim()){$('#intentEdit')?.focus();return toast('写下想确认的内容，或取消编辑。')}
 if(!reviseIntent(d,i,action,value))return toast('请保留一条有效想法，或直接修改原话。');
 editRow=-1;drawReview();
 if(page==='studio')refreshChoices();
 else if(page==='brief'){
   syncSelected();
   const wrap=$('.intakeOptions');if(wrap)wrap.innerHTML=gallery(tNow(),d);
   all('[data-trip]').forEach(el=>{el.value=d.trip?.[el.dataset.trip]||''});
   refreshPreview(d,tNow());$('#conflict').textContent=conflict(d)
 }
 if(action==='adopt'||action==='save')toast('已确认，生成时会用到这条要求。')
}
function showLiveClues(){
 refreshRecall();
 const el=$('#liveClues');if(!el)return;
 const input=d.idea.trim();
 if(startMode==='quick'||!input||d.mode==='polish'){el.hidden=true;return}
 const rows=extractIntent(input,tNow()).filter(r=>r.origin==='explicit');
 const seen=[...new Set(rows.map(r=>dimensions[r.field]))];
 el.hidden=false;
 el.innerHTML=I('auto',15)+'<span>'+esc(seen.length?'已读到'+seen.slice(0,4).join('、')+'。提交后可核对。':'想起什么就写什么，提交后可以逐项补充。')+'</span>'
}

// Existing local sessions continue using the three-view response until the next service launch.
function splitBrief(idea){
 return {
  idea:'请将这段零散想法整理成三个互补的需求视角，供用户确认后再写提示词。原话是 '+JSON.stringify(idea),
  category:'需求澄清',style:'短句，严格区分明确的原话、推测和问题，不替用户编造决定。',
  constraints:'三个视角固定为「目的和场景」「边界和形式」「可能的需要」。每项 preview 都用 | 分隔字段，不加前缀，无内容写 - 。第一项 preview 是 目标原话|场景原话|交付物原话，第二项 preview 是 限制原话|审美原话|其他限制原话，上述每一格都原样摘录连续短语，保留否定词，排除被纠正和未定的内容。第三项 preview 是 一条有针对性但未经用户明确要求的可选建议|一个尚缺信息的简短问题。第三项的建议和问题要具体且不重复原话。title 写视角名，guide 各写一句相关指引。'
 }
}
function readViews(data){
 const parts=data.directions?.map(v=>v.preview.split(/[|｜]/).map(x=>x.trim()));
 if(parts?.length!==3||parts.some(v=>v.length<2))return [];
 const items=[];
 for(const [i,keys] of [['goal','scene','output'],['limit','style','limit'],['need','unknown']].entries()){
   keys.forEach((field,j)=>{
    const text=parts[i][j]?.replace(/^可选[：:]\s*/,'');
    if(!text||/^[-—无]+$/.test(text))return;
    const origin=i<2?'explicit':j===0?'inferred':'question';
    items.push({field,text,quote:i<2?text:'',origin})
   })
 }
 return items
}
async function supplementReview(){
 if(reviewTask||!smart()||!d.idea.trim()||d.mode==='polish')return;
 if(editRow>=0)return toast('请先确认当前编辑的内容。');
 const controller=new AbortController(),ticket=pending,initial=d.review,idea=d.idea;
 reviewTask=controller;reviewError='';drawReview();
 try{
   const r=await modelRequest('/api/explore',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(splitBrief(idea)),signal:joinedSignals([controller.signal,timedSignal(75000)])},ticket);
   if(!r.ok)throw Error();
   const analysis=readViews(await r.json());
   if(controller!==reviewTask||ticket!==pending||initial!==d.review)return;
   if(!analysis.length)throw Error();
   const fresh=reviewIdea({idea,mode:d.mode},tNow(),analysis);
   if(!fresh?.assisted)throw Error();
   // Never replace something the user is editing or has already acted on.
   if(editRow>=0||initial.rows.some(v=>v.removed||v.answer)){
     for(const v of fresh.rows.filter(v=>v.ai&&v.origin!=='explicit')){
       if(!initial.rows.some(old=>old.text===v.text||old.origin===v.origin&&(old.answer||old.removed)))initial.rows.push(v)
     }
     initial.assisted=initial.rows.some(row=>row.ai)
   }else{d.review=fresh;syncIntent(d)}
 }catch(e){
   if(controller===reviewTask&&ticket===pending)reviewError='这次未能补充，已保留本地梳理。'
 }finally{
   if(reviewTask===controller){
    reviewTask=null;
    if(editRow<0)drawReview()
   }
 }
}

function reset(){switchPage();endOnce();featureStates={};d=clone(defaults);home();if(!askedTarget)askedTarget=true}
let lastResult=null,prior=null;
const previousVersion=()=>d.parentId?(prior?.id===d.parentId?prior:records.find(v=>v.id===d.parentId)):null;
function diffText(text,other){
 const a=Array.from(text),b=Array.from(other);
 let i=0,j=0;
 while(i<a.length&&i<b.length&&a[i]===b[i])i++;
 while(j<Math.min(a.length,b.length)-i&&a[a.length-j-1]===b[b.length-j-1])j++;
 return esc(a.slice(0,i).join(''))+'<mark>'+esc(a.slice(i,a.length-j).join(''))+'</mark>'+esc(a.slice(a.length-j).join(''))
}
function compareVersions(){
 const prev=previousVersion();
 if(!prev)return toast('没有可用的上一版。');
 const html=Object.entries(fields).map(([k,label])=>{
  const different=prev.sections[k]!==d.sections[k];
  return `<section class="changeBox"><h3>${label}${different?btn('keep-section',I('history',15)+'沿用上一版','textbutton','data-k="'+k+'"'):'<span>未变化</span>'}</h3>
   ${different?`<div class="beforeAfter"><div><small>上一版${sectionCredit(prev,k)}</small><p>${diffText(prev.sections[k],d.sections[k])}</p></div><div><small>当前版${sectionCredit(d,k)}</small><p>${diffText(d.sections[k],prev.sections[k])}</p></div></div>`:''}</section>`
 }).join('');
 $('#panelBody').innerHTML=`<p class="hint">沿用的段落会自动锁定，其他段落保留当前内容。</p>${html}<div class="compareFoot">${btn('previous',I('history',16)+'打开上一版','ghost')}${btn('close','完成','primary')}</div>`
}
function revisionCost(){
 return (smart()?'将调用一次 '+modelName():'使用本地规则调整')+' · 可对比两版'
}
function feedbackPanel(){
 const keys=reasons(d.reasons),scored=!!d.feedback;
 const available=keys.filter(k=>!d.locked[corrections[k].part]);
 const parts=available.map(k=>fields[corrections[k].part]).join('、');
 const locked=keys.filter(k=>d.locked[corrections[k].part]).map(k=>fields[corrections[k].part]);
 const description=(parts?'将改写「'+parts+'」，其余段落保持原样。':'')+(locked.length?'「'+locked.join('、')+'」已锁定，解锁后才能改写。':'');
 const prev=previousVersion();
 const delta=prev?.feedback&&scored&&reasons(d.improved).length?d.feedback-prev.feedback:null;
 return `<div class="rate"><span>${scored?'本版 '+d.feedback+' 星':'这份提示词好用吗？'}</span>${[1,2,3,4,5].map(v=>btn('rate',I('star',18),v<=(d.feedback||0)?'rated':'','data-v="'+v+'" aria-label="'+v+' 星" aria-pressed="'+(v===d.feedback)+'"')).join('')}</div>
 ${scored?`<div class="feedbackBody">
 <p role="status">${delta===null?'':delta===0?'与上一版同分。':(delta>0?'比上一版高 ':'比上一版低 ')+Math.abs(delta)+' 星。'}${d.feedback>3?'还有哪里值得微调？':'哪里没达到预期？'}可多选</p>
 <div class="feedbackTags">${Object.entries(corrections).map(([id,opt])=>btn('reason',opt.label,'','data-v="'+id+'" aria-pressed="'+keys.includes(id)+'"')).join('')}</div>
 ${keys.length?`<p>${description}</p><div class="revisionAction"><span id="revisionCost">${esc(revisionCost())}</span>${btn('improve',I('spark',16)+'按反馈改进','primary',available.length?'':'disabled')}</div>`:'<small>评分只用于本地回顾。选中问题后，可以针对相应段落生成新版。</small>'}
 </div>`:''}`
}
function changeFeedback(action,value){
 if(!d.id||page!=='studio')return;
 if(action==='rate')d.feedback=Number(value);
 else{
   if(!d.feedback||!Object.hasOwn(corrections,value))return;
   const keys=new Set(reasons(d.reasons));if(keys.has(value))keys.delete(value);else keys.add(value);
   d.reasons=[...keys]
 }
 record();
 const host=$('#feedback');
 host.innerHTML=feedbackPanel();
 $('[data-action="'+action+'"][data-v="'+value+'"]',host)?.focus({preventScroll:true});
 host.scrollIntoView({block:'nearest'})
}
function feedbackSummary(){
 const {rated,pairs,improved,counts}=feedbackStats(records);
 return '<div class="setting feedbackSummary"><h3>反馈回顾</h3>'+
 (rated?'<p>已评分 '+rated+' 版 · '+(pairs?'前后都评分的 '+pairs+' 次改稿中，'+improved+' 次评分提高。':'给改进后的版本也打分，就能查看评分变化。')+'</p>'+
 (counts.length?'<div>'+counts.map(([k,n])=>'<span>'+corrections[k].label+' × '+n+'</span>').join('')+'</div>':''):
 '<p>在提示词下方评星，选择问题并改稿。再给新版打分，就能在这里看到变化。</p>')+
 '<p>仅统计本机保留的历史记录，评分不会用于训练模型。</p></div>'
}
let lastSurprise='',choices=[],picks=[],round=0,sourceLabel='',visits=[],fromPage='home',fromFlow='inspire',loading=false,issue='',notes='';
// A user-entered API key only lives in this document. Never put it in preferences or drafts.
let skipHomeTour=false;
let mode=storage('mode','')==='offline'?'offline':'',statusRequest=0,entering=false;
let linked=false,inbox=null,planRequested=isLocal&&location.hash==='#use-plan'&&document.referrer===location.origin+'/connect';
if(isLocal&&location.hash==='#use-plan')history.replaceState(null,'',location.pathname);
const handoff=connectTabs({
 incoming:draft=>{inbox=draft;showParcel()},
 connected:ok=>{linked=ok;if(!isLocal&&ok&&modal.open&&modal.dataset.panel==='companion'){modal.close();toast('本机工作台已打开，保持此页开启即可接收结果。')}showParcel()},
 notify:toast
});
function showParcel(){
 const bar=$('#parcel');
 if(!bar)return;
 const canReturn=isLocal&&linked&&page==='studio'&&d.id;
 bar.hidden=!(inbox||canReturn);
 bar.innerHTML=inbox?'<span>'+esc(isLocal?'有一份来自镜像的草稿':'本机工作台已送回作品')+'</span>'+btn('view-parcel','查看内容','textbutton')+btn('skip-parcel','忽略','textbutton'):
 canReturn?'<span>已连接到刚才打开的镜像页</span>'+btn('return-parcel','送回镜像','textbutton'):'';
}
function parcelData(){
 const sections=d.id&&page==='studio'?d.sections:null;
 const origins=Object.fromEntries(Object.keys(partNames).map(k=>[k,sectionOrigin(d,k)]));
 return transferData({idea:d.idea,extra:d.extra,sections,origins})
}
function parcelPreview(x){
 return '<details class="carryPreview"><summary>查看将传递的文字</summary><pre>'+esc(describe(x))+'</pre></details>'
}
function goLocal(check=false){
 const parcel=parcelData();
 const mobile=typeof navigator!=='undefined'&&/iPhone|iPad|iPod|Android/i.test(navigator.userAgent||'');
 const login='<a class="pcConnect" href="http://127.0.0.1:4719/connect" rel="noopener noreferrer" target="_blank">打开本机 ChatGPT 登录页 '+I('other',16)+'</a>';
 apiPane('companion','本机 ChatGPT 登录','api-back',
  '<div class="pcSteps"><div class="pcIntro">'+I('spark',22)+'<div><strong>用自己的套餐，直接生成</strong><p>在本机工作台生成、改写和比较提示词。无需 API Key，也不用来回复制。</p></div></div>'+
  (mobile?'<div class="pcInlineHelp">电脑伴侣需要在同一台电脑上使用。现在可以选 API Key 在手机上生成，或使用本地模板。</div><div class="pcActions">'+btn('api-how','查看手机接入指南','primary')+'</div>':
  '<div id="probeNotice" role="status" aria-live="polite"></div>'+
  '<div id="loginReady" hidden>'+login+
  '<p class="pcFine">点登录就报错？请看本机登录页右上角。若没显示 1.2.1，先退出旧伴侣，再 <a href="https://github.com/playerC0419/forma/releases/download/companion-v1.2.1/Forma.exe" target="_blank" rel="noopener noreferrer">下载并打开新版</a>。文件未签名，可在 <a href="https://github.com/playerC0419/forma/releases/tag/companion-v1.2.1" target="_blank" rel="noopener noreferrer">发布页</a> 核对校验值。</p></div>'+
  '<div id="firstDesktop"><div class="pcStart"><b>首次使用</b><p>下载后双击 Forma.exe，自动打开本机登录页。在 OpenAI 页面确认授权即可开始。</p>'+
  '<a id="getForma" class="pcConnect" href="https://github.com/playerC0419/forma/releases/download/companion-v1.2.1/Forma.exe" download="Forma.exe" target="_blank" rel="noopener noreferrer">下载 Forma.exe 1.2.1 · Windows x64</a>'+
  '<p class="pcFine">无需解压或安装 Node.js。此版本未签名，请从 <a href="https://github.com/playerC0419/forma/releases/tag/companion-v1.2.1" rel="noopener noreferrer" target="_blank">发布页</a> 核对来源及校验值。</p></div>'+
  '<div class="pcWake"><a id="wakeCompanion" class="pcWakeBtn" href="forma-companion://start">一键启动伴侣</a>'+btn('probe-local','重新检测','textbutton','id="probeLocal"')+'</div>'+
  '<p class="pcFine">已在伴侣中允许网页唤起？点击「一键启动伴侣」，按浏览器提示打开。未启用时仍可直接双击下载的文件。</p></div>'+
  '<div class="pcCarry" id="carryReady" hidden><b>已经授权？</b><p>从这里打开本机工作台，完成后可把提示词送回此页。请保留两个标签页。</p>'+
  (parcel?parcelPreview(parcel)+'<p class="pcFine">仅传递已预览的文字及来源标记，不含图片、历史和密钥。</p>':'')+
  '<div class="pcActions">'+(parcel?btn('launch-with','带入草稿并打开','primary'):'')+btn('launch-pc',parcel?'打开空白工作台':'打开本机工作台','ghost')+'</div><p id="pcReport" role="status"></p></div>'+
  '<details class="pcSetup"><summary>登录报错、无法启动或使用其他系统？</summary>'+
  '<p>新版会显示登录卡在哪一步。反馈时只需提供 AUTH 开头的错误码，请勿发送验证码或回调网址。若使用旧版网页唤起，可先在原伴侣窗口取消唤起，再退出并在新版启用。</p>'+
  '<p>打开下载文件夹，双击 Forma.exe。保持伴侣运行，回到这里重新检测。检测只读取伴侣是否运行，不读取账号和草稿。</p>'+
  '<p>旧版请在解压目录双击 Start-Forma.cmd。若确认伴侣正在本机运行，浏览器仍无法检测，可 <a target="_blank" rel="noopener noreferrer" href="http://127.0.0.1:4719/connect">手动打开登录页</a>。</p>'+
  '<p>macOS 或 Linux 需 Node.js 22 或更新版本。解压 <a href="'+companionDownload+'" rel="noopener noreferrer" target="_blank">源码包</a>，在 companion 目录运行 <code>node app/server.mjs --connect</code>。</p></details>'+
  '<p class="pcFine">登录凭据只留在本机进程中，退出后需重新登录。验证和生成会使用你的套餐额度，相关创作内容会发送给 OpenAI。</p>'+
  btn('api-how','免下载？查看 API 接入指南','textbutton pcHelp'))+'</div>');
 if(mobile)return;
 const wake=$('#wakeCompanion'),download=$('#getForma');
 wake.addEventListener('click',()=>probeLocal('wake'));
 download.addEventListener('click',()=>{
  const box=$('#probeNotice');
  box.className='probeOk';box.textContent='下载完成后，双击下载列表中的 Forma.exe。请保持伴侣窗口开启。';
 });
 if(check===true)probeLocal('initial');
}
let probeId=0;
async function probeLocal(reason='manual'){
 const b=$('#probeLocal'),status=$('#probeNotice');
 if(isLocal||!b||!status||location.origin!==webBase)return;
 const id=++probeId;
 const current=()=>id===probeId&&b.isConnected&&modal.open&&modal.dataset.panel==='companion';
 const waking=reason==='wake';
 b.disabled=true;
 status.className='pcFine';
 status.textContent=waking?'正在唤起伴侣，请在浏览器提示中选择打开…':'正在检查本机伴侣…';
 let ready=false;
 const until=Date.now()+(waking?15000:0);
 do{
   try{
    const r=await fetch('http://127.0.0.1:4719/forma-ready',{method:'GET',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:timedSignal(3200)});
    ready=r.status===200&&(await r.text())==='forma-desktop-ready-v1';
   }catch{}
   if(!current())return;
   if(ready||!waking||Date.now()>=until)break;
   await new Promise(resolve=>setTimeout(resolve,1250));
 }while(current());
 if(!current())return;
 b.disabled=false;
 $('#firstDesktop').hidden=ready;
 $('#loginReady').hidden=!ready;$('#carryReady').hidden=!ready;
 status.className=ready?'probeOk':reason==='initial'?'pcFine':'probeError';
 status.textContent=ready?'本机伴侣已运行。请在本机页面完成登录和授权。':reason==='initial'?'还没检测到本机伴侣。':'暂时连不上伴侣。请双击下载的 Forma.exe 后重新检测，或查看下方帮助。';
}
function apiGuide(){
 const back=modal.dataset.panel==='providers'?'api-catalog':modal.dataset.panel==='companion'?'pc-back':'api-back';
 const docLinks=[['OpenAI','https://developers.openai.com/api/docs/quickstart'],['Claude','https://platform.claude.com/docs/en/get-started'],['Gemini','https://ai.google.dev/gemini-api/docs/api-key'],['DeepSeek','https://api-docs.deepseek.com/zh-cn/'],['MiniMax','https://platform.minimaxi.com/docs/guides/quickstart']];
 apiPane('api-guide','如何获取和使用 API Key',back,
 '<div class="pcSteps"><div class="pcIntro">'+I('tune',22)+'<div><strong>在网页上直接生成</strong><p>手机或电脑都能用，无需运行伴侣。API Key 是开发者密钥，各平台独立计费，ChatGPT 订阅不抵扣 API 费用。</p></div></div>'+
 '<ol><li><b>选服务商，看官方文档</b><p>选择你有账号的平台和地区。阅读「快速开始」，确认可用模型、价格和额度。</p>'+
 '<div class="pcDocs">'+docLinks.map(([name,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+'</a>').join('')+'</div></li>'+
 '<li><b>在服务商后台创建密钥</b><p>在 Forma 选好服务商，点「获取密钥」进入对应平台。在 API Keys 或密钥管理页创建并复制密钥，只粘贴到 Forma 的 API Key 输入框。</p></li>'+
 '<li><b>核对模型，验证并启用</b><p>在「接口文档」中查找模型 ID，核对默认值再验证。验证会发送一条简短测试，可能收费。如提示无权限，请核对账号区域、模型权限和余额。</p></li></ol>'+
 '<p class="pcFine">密钥和请求经 Forma 镜像服务端转发。刷新、断开或切换后需重新填写。请勿把密钥写进提示词或截图。</p>'+
 '<div class="pcActions">'+btn('api-catalog','选择服务商','primary')+'</div></div>')
}


function launchPc(include){
 const report=s=>{const node=$('#pcReport');if(node)node.textContent=s};
 const ok=handoff.launch(include?parcelData():null,()=>report('没有收到本机回应。请检查伴侣是否启动、浏览器是否允许弹窗，再重试。'));
 report(ok?'已请求打开本机工作台，请保留这个标签页。':'浏览器未打开新窗口，请允许弹窗后重试。')
}
function viewParcel(out){
 const item=out?parcelData():inbox;
 if(!item)return toast('暂无可传递的内容。');
 if(!out&&(editRow>=0||!canTransfer()))return toast('请先完成当前操作再导入。');
 if(tour.open)finishTour();
 openPanel('connection');
 const tip=out?'只发送下方文字到打开此次工作台的镜像标签页。请确认是你自己的 Forma 页面。':
   '内容会在当前页面打开。未保存的输入会被替换，请先保留需要的内容。此操作不会调用模型。';
 apiPane('parcel',out?'确认送回镜像':'接收创作内容','close','<div class="pcSteps"><p>'+tip+'</p><pre>'+esc(describe(item))+'</pre><div class="pcActions">'+btn(out?'confirm-send':'confirm-receive',out?'送回镜像':'在这里打开','primary')+btn('close','暂不处理','ghost')+'</div></div>');
 stagedParcel={item,out};
}
let stagedParcel=null;
function canTransfer(){
 return !document.querySelector('[aria-busy="true"],.busyInk')&&!loading
}
function finishParcel(out){
 if(!stagedParcel||stagedParcel.out!==out||modal.dataset.panel!=='parcel')return;
 const value=stagedParcel.item;stagedParcel=null;modal.close();
 if(out){if(!handoff.send(value))toast('连接已断开，作品仍保留在本机。');return}
 if(value!==inbox)return toast('内容已更新，请重新查看。');
 inbox=null;showParcel();
 switchPage();featureStates={};d={...clone(defaults),idea:value.idea,extra:value.extra};startMode='quick';
 if(Object.values(value.sections).some(s=>s.trim())){
   const ai=Object.values(value.origins).includes('ai');
   useResult({idea:value.idea,sections:value.sections,title:isLocal?'从镜像带入':'本机工作台',ai,sectionOrigins:value.origins},ai?'AI · 导入':'导入');
   d.extra=value.extra;record();workspace(true);
 }else{home(true)}
 showParcel();toast('已带入，可继续编辑。')
}
function localChoices(row){
 const active=mode==='plan'&&smart();
 const title=engine.stopped?'请重新启动电脑伴侣':engine.available?'已验证 · '+esc(engine.model):engine.signed?'登录后需要完成验证':'使用 ChatGPT 登录';
 return '<div class="pcSteps"><div class="pcIntro">'+I('spark',22)+'<div><strong>'+title+'</strong><p>授权与模型调用在此电脑上完成。验证及创作会消耗你的套餐用量。</p></div></div>'+
 '<a href="/connect" target="_blank" rel="noopener noreferrer" data-action="local-connect" class="pcConnect" data-oai-siwc-button>'+(engine.available?'管理模型或断开登录':engine.signed?'打开验证页':'使用 ChatGPT 登录')+'</a>'+
 '<div class="pcActions">'+btn('local-check','重新检测','ghost')+'<a href="'+usage+'" rel="noopener noreferrer" target="_blank">管理用量</a></div>'+
 '<div class="modeList">'+(engine.available?row('plan','spark','用 ChatGPT 套餐创作','本次使用 '+esc(engine.model)+'，按你的套餐限额计量。',active):'')+
 row('offline','library','用本地模板','本地创作不调用模型。',mode==='offline')+
 '</div><p>使用其他服务商请回到 <a href="'+website+'" target="_blank" rel="noopener noreferrer">Forma 镜像</a>。两个站点分别保存历史和偏好。</p></div>'
}
function usageBar(){
 const bar=$('#pcPlan');if(!bar)return;
 const ok=mode==='plan'&&smart();
 const available=isLocal&&engine.available&&!ok;
 bar.hidden=!(ok||available);
 if(available)bar.innerHTML='<span>已登录 ChatGPT · 当前使用本地模板</span>'+btn('mode','切换到套餐','textbutton','data-v="plan"');
 if(ok)bar.innerHTML='<span>使用 ChatGPT 套餐 · '+esc(engine.model)+'</span><a href="'+usage+'" target="_blank" rel="noopener noreferrer">管理用量</a>';
}
function localModel(path,init,ticket){
 if(mode!=='plan'||!smart()||!isLocal)throw Error('请先在本机授权 ChatGPT 套餐。');
 const model=engine.model;
 return runLocal(path,init.body,init.signal).then(r=>{
   if(ticket!==pending||mode!=='plan'||model!==engine.model)throw new DOMException('连接已切换','AbortError');
   if(r.status===401){engine.available=false;mode='offline';showConnection();toast('套餐连接已到期，请重新登录。')}
   if(r.status===429)toast('套餐额度或请求频率受限，可在「管理用量」中查看。');
   return r
 })
}


const apiName=()=>sessionApi?.model||'';
const apiReady=()=>!!sessionApi;
const smart=()=>mode==='plan'?isLocal&&!!engine.available:mode==='api'&&apiReady();
const modelName=()=>mode==='plan'?engine.model||'':apiName();
const modeName=()=>mode==='plan'&&smart()?'ChatGPT 套餐':smart()?providerName()+' API':mode==='handoff'?'ChatGPT 协作':'本地模板';
function connectionLink(vision=false){
 return btn(vision?'vision-providers':'connection',vision?'选择图文模型':smart()?'切换连接':mode==='handoff'?'切换方式':'接入 AI','gateLink','aria-haspopup="dialog"')
}
function limitsLink(){
 return btn('limits',I('help',15)+'无 AI 功能说明','gateLink','aria-haspopup="dialog"')
}
function limitsPanel(){
 const features={
  quick:['用模板生成、编辑和按反馈改稿','根据上下文生成和改写'],
  inspire:['整理想法、选图、组合创意简报','补充需求分析、设计新选图和构思方向'],
  discover:['搜索模板、复用选图和联网查找','查找模板无需 AI'],
  fusion:['拆解、去重、手动组合片段','让模型融合并润色片段'],
  reverse:['拆解文字，提取图片画幅、配色和明暗','分析创作手法，理解画面内容'],
  lab:['粘贴两版结果，比较并打分','运行提示词、评估和优化']
 };
 const rows=workModes.map(([id,label,,path])=>{
  const [local,remote]=features[id];
  const free=id==='discover';
  return '<tr><th scope="row"><span>'+modeGlyph(path)+label+'</span></th><td>'+local+'</td><td class="'+(free?'freeLookup':'')+'"><span>'+I(free?'check':'lock',14)+remote+'</span></td></tr>'
 }).join('');
 return '<p class="limitsIntro">无 AI 时，六种模式都能打开。带灰色锁的操作需要连接模型。</p>'+
  '<table class="limitsTable" aria-label="六种模式的功能对照"><thead><tr><th scope="col">工作模式</th><th scope="col">无 AI 可用</th><th scope="col">连接 AI 后</th></tr></thead><tbody>'+rows+'</tbody></table>'+
  '<p class="limitsNote">联网查找模板需要网络。AI 看图需要支持图片的模型。选择目标格式只会改变提示词的写法。电脑伴侣可使用自己的 ChatGPT 套餐。网页端可自备 API Key。</p>'+
  '<div class="modelButtons">'+btn('close',smart()?'知道了':'继续本地创作','ghost')+btn('connection',I('tune',16)+(smart()?'管理连接':'接入 AI'),'primary')+'</div>'
}
function renderUsage(){
 showParcel();
 const line=$('#plan-usage');
 if(!line)return;
 line.hidden=false;
 const content=mode==='plan'&&smart()?'<span>正在使用 ChatGPT 套餐</span>'+connectionLink():smart()?esc(providerName())+' API · '+esc(modelName())+' · 按服务商规则计费':
   mode==='handoff'?'<span>ChatGPT 协作 · 在 ChatGPT 内粘贴发送</span>'+connectionLink():'<span>当前使用本地模板</span>'+connectionLink()+limitsLink();
 if(line.innerHTML!==content)line.innerHTML=content
}
function showConnection(){
 usageBar();showParcel();
 const b=$('#connection');
 b.hidden=false;
 b.classList.toggle('online',smart());
 b.classList.toggle('cooperate',mode==='handoff');
 b.innerHTML=(smart()?'<i></i>':I('spark',16))+'<span>'+esc(smart()?(mode==='plan'?'ChatGPT 套餐':providerName()):mode==='handoff'?'ChatGPT 协作':'接入 AI')+'</span>'+I('down',14);
 b.setAttribute('aria-label',(smart()?'管理 AI 连接':mode==='handoff'?'ChatGPT 协作':'接入 AI')+'，切换创作方式，当前为'+modeName());b.title='切换创作方式';
 renderUsage();positionTour();restoreFeatureConnection();
 const cost=$('#revisionCost');if(cost)cost.textContent=revisionCost();
 const line=$('.modeLabel');
 if(line)line.textContent=(smart()?modeName():'本地模板')+' · 点选图片不调用模型';
 for(const slot of all('[data-brief-ai]',app)){
   const enabled=smart(),id=slot.dataset.briefAi;
   if(!!$('[data-ai-locked]',slot)===enabled){
     slot.innerHTML=briefAiAction(id,enabled)
   }
 }
 if(modal.open&&['settings','connection'].includes(modal.dataset.panel))settings()
}
function saveMode(next){
 if(mode!==next&&reviewTask){reviewTask.abort();reviewTask=null}
 mode=next;
 if(mode!=='api')sessionApi=null;
 save('mode',sessionApi?'offline':mode);
 showConnection();if(editRow<0&&$('#reviewSpace'))drawReview()
}
function confirmMode(next){
 if(!['offline','api','plan'].includes(next)||next==='plan'&&(!isLocal||!engine.available))return;
 if(isLocal)planRequested=next==='plan';
 if(page==='home')skipHomeTour=true;
 if(next==='api'&&!apiReady())return;
 const leaveMatch=page==='matching'&&next!==mode;
 saveMode(next);modal.close();
 if(page==='studio')results();

 if(leaveMatch)showBrief()
}
async function updateStatus(){
 const ticket=++statusRequest;
 let next;
 if(isLocal)next=await localStatus(timedSignal(4000));else try{
  const resp=await fetch('https://forma-mirror.wjciajackson.chatgpt.site/api/status',{method:'POST',mode:'cors',referrerPolicy:'origin',cache:'no-store',credentials:'omit',redirect:'error',signal:timedSignal(7000)});
  if(!resp.ok)throw Error();
  next=await resp.json()
 }catch{next={...engine,available:false}}
 if(ticket!==statusRequest)return;
 engine=next;
 if(document.body.classList.contains('opening'))showConnection();
 await welcome;
 if(ticket!==statusRequest)return;
 if(isLocal){
  const activate=engine.available&&(planRequested||mode==='plan'||!mode||(!guideReady&&storage('mode','')==='plan'));
  if(activate){const fresh=mode!=='plan';mode='plan';planRequested=false;save('mode',mode);if(fresh){if(modal.open&&modal.dataset.panel==='connection')modal.close();toast('已连接 ChatGPT 套餐，点击创作时才会调用。')}}
  else if(!engine.available&&mode==='plan'){mode='offline';toast('连接已断开，已切换为本地模板。')}
 }
 const first=!mode||(mode==='api'&&!apiReady());
 const initial=!guideReady;
 guideReady=true;
 if(first)mode='offline';
 showConnection();
 if((page==='home'||Object.hasOwn(featureMounts,page))&&!modal.open&&!tour.open&&!d.idea){
   if(location.hash==='#chatgpt'){
     history.replaceState(null,'',location.pathname+location.search);entering=first;openPanel('connection')
   }else if(location.hash==='#limits'){
     history.replaceState(null,'',location.pathname+location.search);
     entering=first;openPanel('limits')
   }else if(location.hash==='#api'){
    const action=location.hash.slice(1);history.replaceState(null,'',location.pathname+location.search);
    entering=first;openPanel('connection');configMode(action)
  }else if(first){
    entering=true;openPanel('connection')
  }else if(!askedTarget&&initial)askedTarget=true
 }
 if(initial||requestedGuide)offerGuide()
}
// Session-only API connections. The server owns the list of destinations.
let sessionApi=null,keyTest=null,providerQuery='',providerGroup='全部';
const apiDirectory=()=>Array.isArray(engine.providers)?engine.providers:[];
const byProvider=id=>apiDirectory().find(p=>p.id===id);
const apiTypes={openai:'OpenAI Responses',anthropic:'Anthropic Messages',gemini:'Gemini 原生接口',chat:'OpenAI 兼容接口'};
const providerAliases={
 openai:'ChatGPT GPT',anthropic:'Anthropic Claude 克劳德',gemini:'Google 谷歌 双子座 AI Studio',
 deepseek:'深度求索',minimax:'海螺 稀宇',qwen:'通义 千问 阿里云 百炼 dashscope alibaba',
 glm:'智谱 清言 bigmodel',zai:'智谱 GLM',kimi:'月之暗面 moonshot',hunyuan:'腾讯 混元',
 siliconflow:'硅基流动',stepfun:'阶跃星辰',ark:'火山引擎 豆包 字节跳动',qianfan:'百度 千帆 文心',
 xai:'Grok',openrouter:'聚合 路由',spark:'讯飞 星火'
};
const apiPopular=['openai','anthropic','gemini','deepseek','minimax','qwen','kimi','glm'];
const providerName=()=>sessionApi?.provider.name||'OpenAI';
const providerHeaders=({provider,model,key,workspace})=>({...workspace&&{'X-Forma-Workspace':workspace},'X-Forma-Key':key,'X-Forma-Provider':provider.id,'X-Forma-Model':model});
function cancelKeyTest(){
 keyTest?.abort();keyTest=null;
 const input=$('#keyBox');
 if(input)input.value='';
 for(const draft of all('#providerModel,#providerWorkspace',modal))draft.value=''
}
function apiBadge(p){
 const marks={openai:'O',anthropic:'C',gemini:'G',deepseek:'D',minimax:'M',qwen:'Q',glm:'GL',kimi:'K',openrouter:'OR'};
 const id=p.id.split('-')[0];
 const tone={openai:0,anthropic:1,gemini:2,deepseek:3,minimax:4,qwen:5,kimi:6,glm:2}[id]??p.id.length%7;
 const symbol=marks[id]||p.name.replace(/[^A-Za-z0-9]/g,'').slice(0,2).toUpperCase()||p.name.slice(0,1);
 return '<span class="apiBadge ab'+tone+'" aria-hidden="true">'+esc(symbol)+'</span>'
}
function apiPane(view,title,back,content){
 cancelKeyTest();
 modal.dataset.panel=view;
 $('#dialogTitle').innerHTML=btn(back,I('down',19),'apiBack','aria-label="返回上一级" title="返回上一级"')+esc(title);
 const body=$('#panelBody');
 body.innerHTML=content;
 body.scrollTop=0;
 presentModal();
 $('.apiBack',modal).focus({preventScroll:true})
}
function showApiCatalog(reset=false){
 if(isLocal)return openPanel('connection');
 if(reset){providerQuery='';providerGroup='全部'}
 const providers=apiDirectory();
 if(!providers.length){
  apiPane('providers','选择 API 服务商','api-back',btn('api-how','查看 API 指南和官方文档','textbutton pcHelp')+'<p class="apiInfo">镜像服务暂时不可用。可在<a target="_blank" rel="noopener noreferrer" href="https://forma-pocket.wjciajackson.chatgpt.site/#api">原站连接 AI</a>，或在这里重试。</p>'+btn('api-refresh','重新加载','ghost'));
  return
 }
 const account=sessionApi?'<div class="apiActive"><span>'+I('check',16)+'已验证 · '+esc(providerName())+' · '+esc(sessionApi.model)+'</span>'+btn('forget-key','清除密钥','textbutton')+'</div>':
  '';
 const groups=['全部','国内平台','国际平台','模型聚合','可传图'];
 apiPane('providers','选择 API 服务商','api-back',
  '<div class="apiIntro">选择平台和地区。'+btn('api-how','获取密钥与官方文档','textbutton pcHelp')+'</div>'+account+
  '<label class="finder apiFinder">'+I('search',17)+'<input id="providerSearch" type="search" maxlength="90" aria-label="搜索服务商或模型" placeholder="搜索服务商或模型，如 Claude、通义、Kimi" autocomplete="off" value="'+esc(providerQuery)+'"></label>'+
  '<div class="apiGroups" role="group" aria-label="按入口类型筛选">'+groups.map(g=>btn('api-group',g,'apiGroup','data-v="'+g+'" aria-pressed="'+(g===providerGroup)+'"')).join('')+'</div>'+
  '<p id="apiCount" role="status"></p><div id="providerGrid"></div>');
 drawProviders()
}
function drawProviders(){
 const host=$('#providerGrid');if(!host)return;
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s._/-]/g,'');
 const q=norm(providerQuery);
 const entries=apiDirectory().filter(p=>{
  if(providerGroup==='可传图'?!p.vision:providerGroup!=='全部'&&p.group!==providerGroup)return false;
  const aliases=providerAliases[p.id.split('-')[0]]||'';
  return norm([p.name,p.model,p.group,p.region,p.host,p.id,aliases].join(' ')).includes(q)
 });
 const common=entries.filter(p=>apiPopular.includes(p.id)).sort((a,b)=>apiPopular.indexOf(a.id)-apiPopular.indexOf(b.id));
 const rows=providerGroup==='全部'&&!q?[['常用入口',common],...['国内平台','国际平台','模型聚合'].map(g=>[g,entries.filter(p=>p.group===g&&!common.includes(p))])]:[['',entries]];
 const subtitles={'国内平台':'国内平台使用对应区域的开发者密钥。','国际平台':'使用国际站或指定区域的密钥，请核对服务区域。','模型聚合':'使用聚合平台的密钥。请求会经该平台转发到所选模型。','可传图':'默认模型支持图文。改用其他模型后，请先核对该模型是否支持图片。'};
 $('#apiCount').textContent=entries.length+' 个入口 · '+(subtitles[providerGroup]||'选择与你的密钥匹配的服务商和地区。');
 all('.apiGroup',modal).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===providerGroup)));
 host.innerHTML=rows.filter(([,ps])=>ps.length).map(([label,ps])=>(label?'<h3>'+label+'</h3>':'')+
  '<div class="apiTiles">'+ps.map(p=>btn('provider',apiBadge(p)+'<span class="apiTileText"><b>'+esc(p.name)+'</b><small>'+esc(p.region)+' · '+(p.vision?'图文':'文字')+'</small></span>'+(p.vision?I('image',15):''),'apiTile','data-v="'+esc(p.id)+'" title="'+esc(p.name+' · '+(p.model||'自填模型')+' · '+p.host)+'"')).join('')+'</div>').join('')||
 '<div class="apiNone"><p>没有符合条件的入口</p>'+btn('api-reset','查看全部','ghost')+'</div>';
 host.scrollTop=0
}
function showProvider(id){
 const p=byProvider(id);if(!p)return showApiCatalog(true);
 const link=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+label+'</a>';
 const channel=p.group==='模型聚合'?'请求会经聚合平台转发至所选模型':p.protocol==='chat'?'兼容指请求格式。请使用该平台自己的密钥':'由该平台直接提供服务';
 const initial=p.id===sessionApi?.provider.id?sessionApi.model:p.model;
 apiPane('api-form','配置 API Key','api-catalog',
  '<div class="apiIdentity">'+apiBadge(p)+'<div><h3>'+esc(p.name)+'</h3><p>'+esc(p.region)+' · '+esc(apiTypes[p.protocol])+'</p></div><small>'+(p.vision?'图文':'文字')+'</small></div>'+
  '<p class="apiInfo">'+esc(p.note)+'</p>'+
  '<details class="pcInlineHelp"><summary>第一次接入 '+esc(p.name)+'？</summary><p>先读 '+link(p.docs,'官方接口文档')+' 确认可用模型和计费方式。打开 '+link(p.keyUrl,'密钥管理页')+'，登录相同地区的账号，创建并复制 API Key。</p><p>把密钥粘贴到下方，核对模型 ID，再点「验证并启用」。请勿使用聊天账号的登录密码。</p></details>'+
  '<div class="apiField"><label for="keyBox">API Key</label>'+link(p.keyUrl,'获取密钥')+'</div>'+
  '<input class="apiInput" id="keyBox" data-provider="'+esc(id)+'" type="password" placeholder="粘贴 '+esc(p.name)+' 的开发者密钥" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="1024">'+
  '<div class="apiField"><label for="providerModel">模型 ID</label>'+link(p.docs,'接口文档')+'</div>'+
  '<input class="apiInput" id="providerModel" aria-describedby="modelHint" type="text" value="'+esc(initial||'')+'" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="填写平台提供的模型或接入点 ID" maxlength="180">'+
  '<div class="modelHint" id="modelHint">填写该区域已开通的模型。'+(p.model?btn('api-default','恢复默认','textbutton','data-v="'+esc(id)+'"'):'请从控制台复制 ID。')+'</div>'+
  (p.id==='anthropic'?'<div class="apiField"><label for="providerWorkspace">工作区 ID · 组织级密钥必填</label></div><input id="providerWorkspace" class="apiInput" type="text" placeholder="wrkspc_…　工作区级密钥留空" maxlength="100" autocomplete="off" spellcheck="false">':'')+
  '<div class="apiRoute"><b>'+esc(p.host)+'</b><p>'+channel+'。密钥和请求通过 Forma 镜像服务端转发至此平台，服务端不保存密钥。刷新、断开或切换后需重新填写。</p></div>'+
  '<p class="apiCost">验证发一次简短测试，不含草稿。测试及后续调用可能计费。匹配和生成会发送相关输入、偏好和参考资料。</p>'+
  '<div id="keyError" role="alert"></div><div class="apiSubmit">'+btn('api-catalog','换服务商','ghost')+btn('use-key','验证并启用','primary')+'</div>');
 if(innerWidth>650)$('#keyBox').focus({preventScroll:true})
}
async function useKey(){
 const field=$('#keyBox'),modelField=$('#providerModel');
 if(!field||!modelField||keyTest||!modal.open)return;
 const provider=byProvider(field.dataset.provider),key=field.value.trim(),model=modelField.value.trim();
 const error=$('#keyError'),submit=$('[data-action=use-key]',modal);
 if(!provider)return showApiCatalog(true);
 if(!/^[\x21-\x7e]{8,1024}$/.test(key)||key.includes(',')||provider.id==='openai'&&!/^sk-[\w-]{20,512}$/.test(key)){
  error.textContent='请检查密钥是否完整。只粘贴密钥本身，无需 Bearer 前缀。';field.focus();return
 }
 if(!/^[A-Za-z0-9][\w./:@-]{0,179}$/.test(model)||model.includes('..')||model.includes('//')||model.includes(key)||/^(?:https?:|sk-|AIza|gsk_|hf_|pplx-|xai-|nvapi-)/i.test(model)){
  error.textContent='请填写模型 ID 或接入点 ID。这里不能填写密钥或服务网址。';modelField.focus();return
 }
 const workspaceField=$('#providerWorkspace'),workspace=workspaceField?.value.trim()||'';
 if(workspace&&!/^wrkspc_[A-Za-z0-9_-]{1,90}$/.test(workspace)){
   error.textContent='请核对 Claude 工作区 ID，通常以 wrkspc_ 开头。';return
 }
 const knownKey=[["sk-ant-","anthropic"],["sk-or-v1-","openrouter"],["AIza","gemini"],["sk-proj-","openai"],["sk-svcacct-","openai"],["gsk_","groq"],["hf_","huggingface"],["pplx-","perplexity"],["xai-","xai"],["nvapi-","nvidia"]].find(([prefix])=>key.startsWith(prefix));
  if((knownKey&&knownKey[1]!==provider.id)||/^sk-(?:admin-|org-)/i.test(key)){
   error.textContent='密钥前缀与所选平台不匹配，请先核对服务商。';return
 }
 const candidate={provider,key,model,workspace};
 const controller=keyTest=new AbortController();
 if(workspaceField)workspaceField.disabled=true;
 error.textContent='';field.disabled=modelField.disabled=submit.disabled=true;submit.textContent='正在验证…';
 try{
  const resp=await fetch('https://forma-mirror.wjciajackson.chatgpt.site/api/provider/check',{method:'POST',headers:{'Content-Type':'application/json',...providerHeaders(candidate)},body:'{}',cache:'no-store',credentials:'omit',mode:'cors',referrerPolicy:'origin',redirect:'error',signal:joinedSignals([controller.signal,timedSignal(100000)])});
  const data=await resp.json();
  if(keyTest!==controller||!field.isConnected||!modal.open)return;
  if(!resp.ok||data?.ok!==true){
   error.textContent=typeof data?.error==='string'&&!data.error.includes(key)?data.error:'未能验证，请检查密钥、模型和区域。';error.scrollIntoView({block:'nearest'});return
  }
  sessionApi=candidate;save('lastProvider',provider.id);field.value='';keyTest=null;
  confirmMode('api');toast('已连接 '+provider.name+' · '+model)
 }catch(e){
  if(keyTest===controller)error.textContent=e.name==='TimeoutError'?'验证超时，请稍后重试。':'验证失败，请检查网络和服务商入口。'
 }finally{
  if(keyTest===controller)keyTest=null;
  if(field.isConnected){if(workspaceField)workspaceField.disabled=false;field.disabled=modelField.disabled=submit.disabled=false;submit.textContent='验证并启用'}
 }
}

function modePanel(){
 const row=(id,icon,title,hint,active)=>btn('mode',`<span class="modeIcon">${I(icon,23)}</span><span class="modeText"><b>${title}</b><small>${hint}</small></span>${active?'<span class="modeActive">'+I('check',15)+'当前</span>':''}`,'modeRow '+id,'data-v="'+id+'" aria-pressed="'+active+'"');
 return connectionChoices(row)
}
function configMode(next){
 if(next==='companion'&&!isLocal)return goLocal(true);
 if(next==='plan'&&isLocal)return confirmMode(next);
 if(next==='api'&&isLocal)return openPanel('connection');
 if(next==='offline')return confirmMode(next);
 if(next==='api')return showApiCatalog(true);
}
async function modelRequest(path,init,ticket){
 if(ticket!==pending)throw new DOMException('已取消','AbortError');
 if(isLocal)return localModel(path,init,ticket);
 const connection=sessionApi;
 if(!smart())throw Error('请先验证 API Key。');
 const res=await fetch('https://forma-mirror.wjciajackson.chatgpt.site'+path.replace('/api/','/api/provider/'),{...init,headers:{...init.headers,...providerHeaders(connection)},cache:'no-store',redirect:'error',credentials:'omit',mode:'cors',referrerPolicy:'origin'});
 if(connection!==sessionApi||!smart())throw Error('连接已切换，请重新生成。');
 return res;
}
const cleanError=s=>String(s).replace(/[。.,，]+$/u,'');
function startExplore(sample=false){
 if(editRow>=0)return toast('请先确认或取消正在编辑的内容。');
 reviewIdea(d,tNow());syncSelected();
 if(!d.idea.trim())return openPanel('examples');
 if(conflict(d)){toast(conflict(d));return}
 fromFlow=startMode;startMode='inspire';
 fromPage=page;choices=[];picks=[];visits=[];round=0;notes=d.extra;sourceLabel='';issue='';
 if(fromPage==='studio'&&d.inspiration?.length){
  picks=d.inspiration.slice();choices=picks.slice();visits=picks.map(p=>p.title);sourceLabel=[...new Set(picks.map(p=>p.source))].join(' + ');
  if(picks.length===3){page='explore';document.body.dataset.page=page;loading=false;switchPage();return renderExplore()}
 }
 page='explore';document.body.dataset.page=page;switchPage();loadIdeas(sample);
}
function exitExplore(){
 switchPage();loading=false;
 startMode=fromFlow;
 if(d.extra!==notes){d.extra=notes;d.dirty=true}
 if(fromPage==='studio')workspace(true);else if(fromPage==='brief')showBrief();else home(true)
}
async function loadIdeas(sample=false){
 if(picks.length===3)return toast('取消一个选择，就能换掉它。');
 const ticket=++pending, tpl=tNow(), kept=new Set(picks.map(c=>c.title));
 let variants=[],used='本地灵感库';
 const ai=!sample&&smart();
 loading=ai;issue='';
 if(ai){
   renderExplore();
   const started=Date.now();
   const timing=setInterval(()=>{
    const label=$('.deckmeta>span');
    if(label&&ticket===pending)label.textContent=modelName()+' · 已等待 '+Math.floor((Date.now()-started)/1000)+' 秒';
   },1000);
   const sourceModel=modelName();
   try{
     const r=await modelRequest('/api/explore',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
       idea:currentIdea(d),category:names[tpl.cat],style:styleRequest(),constraints:[constraints({...d,extra:notes,personal:activeNote({...d,extra:notes})}),d.reference,targetHint(targetId)].filter(Boolean).join('\n').slice(0,6000),round,previous:visits.slice(-15),selected:picks
     }),signal:timedSignal(115000)},ticket);
     const res=await r.json();
     if(!r.ok||res.directions?.length!==3)throw Error(res.error||'未收到完整的方向');
     variants=res.directions;used=sourceModel;
   }catch(e){if(ticket===pending)issue=(e.name==='TimeoutError'?'模型响应超时':cleanError(e.message))+'，本次已改用本地灵感库。'}
   finally{clearInterval(timing)}
 }
 if(ticket!==pending)return;
 loading=false;
 const candidates=[...variants];
 const input=currentIdea(d)+(notes?'\n'+notes:'');
 for(let i=0;i<4;i++){
   const local=tpl.id==='trip-planning'?tripDirections(input,d.selected,d.trip,round+i,d.manual).map((p,j)=>({...p,tripSlot:(round+i)%4*3+j})):localDirections(input,tpl,round+i);
   candidates.push(...local)
 }
 const last=new Set(choices.map(c=>c.title));
 const pool=[...candidates.filter(c=>!last.has(c.title)),...candidates];
 const next=[];
 for(let i=0;i<3;i++){
   const old=choices[i];
   if(old&&picks.includes(old)){next.push(old);continue}
   const v=pool.find(c=>!kept.has(c.title));
   if(!v)break;
   kept.add(v.title);
   next.push({...v,source:variants.includes(v)?used:'本地灵感库',artRound:round})
 }
 choices=next;visits.push(...choices.map(p=>p.title));visits=visits.slice(-30);
 sourceLabel=[...new Set(choices.map(c=>c.source))].join(' + ');
 renderExplore()
}
// A direction board is useful on its own. Creating or copying this summary
// never contacts a model, and reordering doesn't discard the other choices.
function planParts(){
 const draft={...d,extra:notes};
 const details=constraints({...draft,personal:''}),auto=activeNote(draft);
 return [['创作目标',currentIdea(d)],...picks.map((p,i)=>[(i?'补充':'主线')+' · '+p.title,p.guide||p.preview]),
   ['选择与补充',details],['自动沿用的偏好',auto],['参考方法',d.reference]].filter(([,v])=>v)
}
function planText(){
 return planParts().map(([k,v])=>'【'+k+'】\n'+v).join('\n\n')
}
function drawPlan(){
 const host=$('#ideaPlan');if(!host)return;
 host.hidden=loading||!picks.length;
 if(host.hidden){host.innerHTML='';return}
 const parts=planParts();
 host.innerHTML='<header><h3>'+I('write',18)+'创意简报</h3>'+btn('copy-plan',I('copy',16)+'复制简报','textbutton')+'</header>'+
  '<p>可以先带走简报，也可以把它写成提示词。</p>'+
  parts.map(([k,v],i)=>'<div class="planRow"><div><b>'+esc(k)+'</b>'+(i>1&&i<=picks.length?btn('lead','设为主线','textbutton','data-v="'+(i-1)+'"'):'')+'</div><p>'+esc(v)+'</p></div>').join('')
}
function renderExplore(){
 const tpl=tNow();
 const cards=Array.from({length:3},(_,i)=>{
   const item=choices[i],pos=picks.indexOf(item);
   if(!item||loading&&pos<0)return `<div class="concept skeleton" aria-hidden="true"><i></i><b></b><b></b><b></b></div>`;
   return btn('concept',`<span class="cover">${tpl.id==='trip-planning'?travelCover(d,item,i):illustration(tpl,d.idea,item,i,item.artRound||0)}<span class="pickIcon"></span></span>
    <span class="caption"><strong class="${item.source!=='本地灵感库'?'aiInk':''}">${esc(item.title)}</strong><span>${esc(item.preview)}</span></span><span class="cardHint"></span>`,'concept',`data-v="${i}" aria-pressed="${pos>=0}" ${loading?'disabled':''}`)
 }).join('');
 app.innerHTML=`<section class="discovery fade">
 <div class="briefline">${I(tpl.cat,18)}<span>${esc(d.idea)}</span>${btn('back',I('write',16)+(fromPage==='brief'?'调整偏好':'修改想法'),'textbutton')}</div>
 ${facts(d)?`<p class="briefFacts">${esc(facts(d))}</p>`:''}
 <div class="pickhead"><div><h2 class="${loading?'aiInk busyInk':''}">${loading?'正在构思不同的可能…':'哪一个方向最接近你的想法？'}</h2>
 <p aria-live="polite">${loading?(picks.length?'保留已选方向，AI 正在构思新的搭配。':'AI 正在写三个不同的片段。'):'选一张作为主线，再选几张补充细节。下方会同步整理成创意简报。'}</p></div>
 <div class="deckTools">${btn('all-ideas','全都要','ghost')}${btn('again',I('refresh',17)+'换一批','ghost',loading?'disabled':'')}</div></div>
 <div class="deck" aria-busy="${loading}">${cards}</div>
 <div class="deckmeta"><span>${esc(issue||(loading?'正在使用 '+modelName():sourceLabel))}</span>
 ${btn('extra-toggle',I('plus',16)+'补充想法','textbutton','aria-controls="idea-note" aria-expanded="'+!!notes+'"')}</div>
 <textarea id="idea-note" maxlength="2000" placeholder="例如，保留第一种的氛围，换成第二种的开头…" aria-label="补充想法" ${notes?'':'hidden'}>${esc(notes)}</textarea>
 <section id="ideaPlan" aria-label="创意简报" hidden></section>
 <div class="mixbar"><div id="summary" aria-live="polite"></div><div class="mixActions">
 ${btn('skip',loading?'返回':'返回调整','ghost')}
 ${btn('mix',I('spark',18)+'生成提示词','primary',loading?'disabled':'')}</div></div>
 </section>`;
 updatePicks();
 if(!loading)offerGuide()
}
function updatePicks(){
 all('[data-action=concept]',app).forEach(b=>{
   const pos=picks.indexOf(choices[+b.dataset.v]);
   b.setAttribute('aria-pressed',String(pos>=0));
   $('.pickIcon',b).innerHTML=I(pos>=0?'check':'plus',18);
   $('.cardHint',b).textContent=pos===0?'已选为主线':pos>0?'已选为补充':picks.length?'融入这个方向':'选这个方向';
 });
 const every=$('[data-action=all-ideas]'),full=choices.length>0&&picks.length===choices.length;
 every.disabled=loading||!choices.length;
 every.setAttribute('aria-pressed',String(full));
 every.textContent=full?'清空选择':'全都要';
 const change=$('[data-action=again]');
 change.disabled=loading||picks.length===3;
 change.innerHTML=I('refresh',17)+(picks.length?'换掉未选的':'换一批');
 const skip=$('[data-action=skip]');
 skip.textContent=loading?'返回':'返回调整';
 skip.title='返回上一步，保留补充想法';
 const mix=$('[data-action=mix]');
 mix.disabled=loading||!picks.length;
 mix.innerHTML=I('spark',18)+(picks.length>1?'融合生成提示词':'生成提示词');
 $('#summary').innerHTML=picks.length?picks.map((p,i)=>'<span>'+(!i?'主线 · ':'')+esc(p.title)+'</span>').join(I('plus',14)):'<span class="mixHint">'+(loading?'正在等待模型回复':'先选一个方向，实时查看创意简报')+'</span>';
 drawPlan();
}
async function finishExplore(){
 if(loading||!picks.length)return;
 if(d.locked.goal&&(d.extra!==notes||d.lastGoal!==goalSignature()))return toast('请先返回工作台解锁目标，或保留原来的要求。');
 const newD={...d,extra:notes,inspiration:picks.slice(),inspirationCat:tNow().cat,inspirationTask:tNow().id,dirty:true};
 if(conflict(newD))return toast(conflict(newD));
 if(Object.keys(fields).every(k=>d.locked[k]))return toast('请返回工作台，解锁要修改的部分。');
 d=newD;startMode='inspire';await generate('mix');
}

const styleNotes=[
 '紧贴原要求，缺关键信息时先提问',
 '保留原意，补足必要的细节',
 '在主题内加入一个意外的亮点',
 '先构思三种方向，再选一种展开'
];
function styleRequest(){return styles[d.style]+'。'+(d.style===3&&d.inspiration?.length?'沿着已选方向，尝试更大胆的做法':styleNotes[d.style])+'。'}
function levelMeter(n){
 return '<i class="levelMeter" aria-hidden="true">'+styles.map((_,i)=>'<i'+(i<=n?' class="lit"':'')+'></i>').join('')+'</i>'
}
function styleFace(){
 return levelMeter(d.style)+'<span class="levelLabel">创意程度<span> · </span></span><b>'+styles[d.style]+'</b>'+I('down',15)
}
function styleControl(){
 return btn('style',styleFace(),'styleControl','aria-haspopup="dialog" aria-controls="menu" aria-expanded="false" aria-label="创意程度，当前为'+styles[d.style]+'"')
}
// Show one contextual hint at a time without replacing the user's draft.
const tour=$('#tour'),tourCard=$('.tourCard',tour),tourBody=$('.tourBody',tour),tourFocus=$('.tourFocus',tour);
let tourSteps=[],tourIndex=0,tourScroll=0,tourReturn=null,guideReady=false,requestedGuide=false,guideFrame=0;
const seenGuides={...storage('guides12',{})};
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const useMotion=()=>prefs.anim&&!reducedMotion.matches;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
const popAnimations=new Map();
let tapPoint=null,dismissing=null,leavingTour=null;
document.addEventListener('pointerdown',event=>{
 tapPoint=event.isPrimary&&event.button===0?{x:event.clientX,y:event.clientY,time:Date.now()}:null
},{capture:true,passive:true});
document.addEventListener('keydown',()=>{tapPoint=null},true);
function playOnce(el,frames,ms,easing='linear'){
 popAnimations.get(el)?.cancel();
 if(!useMotion()||!el?.animate)return;
 const a=el.animate(frames,{duration:ms,easing});
 popAnimations.set(el,a);
 const done=()=>{if(popAnimations.get(el)===a)popAnimations.delete(el)};
 a.finished.then(done,done);
 return a
}
function stopMotion(){for(const a of popAnimations.values())a.cancel();popAnimations.clear()}
reducedMotion.addEventListener?.('change',()=>{if(!useMotion())stopMotion()});
// A short, damped entrance. Only transform and opacity are animated.
function spring(el,x,y,depth=1){
 const w=el.offsetWidth,h=el.offsetHeight;
 el.style.transformOrigin=clamp(x,0,w)+'px '+clamp(y,0,h)+'px';
 // Sample a damped spring instead of animating the geometry of the dialog.
 const frames=Array.from({length:25},(_,i)=>{
   const t=i/24;
   const displacement=i===24?0:Math.exp(-6.8*t)*(Math.cos(10.4*t)+6.8/10.4*Math.sin(10.4*t));
   return {transform:'scale('+(1-.138*depth*displacement)+')',opacity:Math.min(1,4*t)}
 });
 playOnce(el,frames,390)
}
function presentModal(){
 hideIdleHint();clearTimeout(idleTimer);
 const change=modal.open;
 dismissing=null;
 popAnimations.get(modal)?.cancel();
 if(!change)modal.showModal();
 if(!useMotion())return;
 const r=modal.getBoundingClientRect();
 const t=tapPoint&&Date.now()-tapPoint.time<600?tapPoint:null;
 // Keep large sheets within the viewport while suggesting their launch point.
 const x=t?clamp(t.x-r.left,r.width*.18,r.width*.82):r.width/2;
 const y=t?clamp(t.y-r.top,r.height*.16,r.height*.84):r.height*.55;
 modal.style.setProperty('--tap-x',x+'px');modal.style.setProperty('--tap-y',y+'px');
 spring(modal,x,y,change ? .34 : .78)
}
function dismissModal(){
 if(!modal.open||dismissing)return;
 if(keyTest||$('#keyBox'))cancelKeyTest();
 if(!useMotion()||!modal.animate)return modal.close();
 const a=dismissing=playOnce(modal,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.965)'}],125,'ease-out');
 const finish=()=>{if(a===dismissing){dismissing=null;if(modal.open)modal.close()}};
 a.finished.then(finish,finish)
}
modal.addEventListener('cancel',e=>{e.preventDefault();dismissModal()});

function guideKey(){
 if(page==='home')return d.mode==='polish'?'polish':startMode==='quick'?'quick':'home';
 if(page==='reverse'&&$('.rv-out'))return 'reverseResult';
 return page
}
function guideSteps(key,manual=false){
 const models=['.modelChoice','tune','选好提示词要给谁','在这里切换 ChatGPT、Claude 等写法。可只用于本次创作，也可设为默认。实际运行的模型由顶部连接决定。'];
 const memoryStep=['.memoryChoice','star','让 Forma 记住常用风格',prefs.remember?'手选或明确指定的风格会在同类任务中自动沿用。点「本次不用」可暂停，也能在这里清空记录。':'开启后可自动沿用你常选的风格。本次明确的要求始终优先。'];
 const styleStep=['.styleControl','tune','留多少创意空间？','想贴近原话，选「严谨」。想多看几种可能，试试「创意」或「探索」。点这里就能切换。'];
 const paths=['.modeDock','spark','从哪一步开始？','目标明确就用「快速生成」，还在找方向就用「灵感探索」。喜欢一张图或一篇文章，可以直接试「反向解析」。'];
 const help=['#guide','help','随时重看本页提示','问号会介绍当前页面的操作。找模板和已保存的选图用「模板发现」，之前的作品在顶部的「历史记录」里。'];
 switch(key){
  case 'home':
   if(!manual&&storage('seenTour',false))return [
    ['.modeDock','spark','新模式各有自己的引导','可以先找模板，或从参考作品提取创作方法。进入「提示词融合」和「实验室」后，也会有对应的操作提示。'],
    models,memoryStep,help
   ];
   return [
    ['.compose','write','先说一个不完整的想法','比如「想做个网站，暖一点，给咖啡店用」。按 Enter 梳理需求，Shift + Enter 换行。核对想法后，挑选方向来组合创意简报。'],
    paths,['#connection','spark','怎样用 AI？','在电脑上登录 ChatGPT，使用自己的套餐。在手机上可用 API Key。点「接入 AI」查看步骤和官方文档。'],styleStep,models,memoryStep,help
   ];
  case 'quick':return [
   ['.compose','spark','跳过提问，直接写','把目标、限制和想要的输出写在一起。按 Enter 直接生成，之后还能改段落、加偏好。'],
   styleStep,models
  ];
  case 'polish':return [
   ['.compose','write','粘贴现有提示词','保留你的目标和限制，补足执行方法、交付形式与验收标准。想从零开始，点「新的想法」。'],
   styleStep
  ];
  case 'brief':return [
   ['.irHead','auto','先核对 Forma 的理解','「你已明确」里可以改掉误解。「待你确认」里的推测只有在采纳后才会写入，也可以回答问题或忽略。'],
   ['.intakeOptions .prefGroup','image','可以多选，也能全都要','点图片选中，再点取消。放大查看细节，或用「帮我选」找灵感。帮选和全选都不会记入长期偏好。'],
   ['[data-action=with-picks]','other','带着偏好去其他模式','想找一份模板或借用参考图的风格？从这里切换，已选要求会带过去。你也可以在新模式里暂停沿用。'],
   ['.continueRow','spark','决定下一步','选「比较方向」查看三个方案。已确定需求时，可带着当前选择转到快速生成。']
  ];
  case 'explore':return [
   ['.deck .concept','other','先选最喜欢的方向','第一个选中的方向是主线。再选几张，Forma 会把其他方向的细节融进去。'],
   ['.deckTools','refresh','保留喜欢的，换掉其余的','「换一批」会留住已选方向。三张都喜欢就点「全都要」。'],
   ['[data-action=extra-toggle]','write','还差一点感觉？','补一句「保留第一种氛围，换用第二种开头」，查看创意简报。简报可以单独复制，也能接着生成提示词。']
  ];
  case 'discover':return [
   ['.fdSources','web','从哪里找模板？','「精选模板」收录了内置模板和你保存的选图。「联网发现」可以查找社区模板，使用前请先检查内容和来源。'],
   ['.fdTags','search','缩小搜索范围',$('.fdTags')?.dataset.source==='online'?'用关键词查找社区模板。切回精选模板，还可以复用已保存的 AI 选图。':'按任务筛选，或点「AI 选图」复用已保存的选图。「研究实测」会列出相关论文和方法的适用范围。'],
   [$('.fdActions')?'.fdActions':'.fdList','library','把模板用到你的任务上','选中模板，填入自己的想法。点「选图创作」可以直接调整偏好，也可以把模板送去融合或实验室。']
  ];
  case 'fusion':return [
   ['.fu-source textarea','library','贴进一到四份提示词','一份可以单独拆解，多份可以互补。每段都会标明来自哪一份，也可以从历史记录导入。'],
   ['#fu-goal','write','说清楚各取什么','比如「用 A 的叙事结构，保留 B 的语气，全文 200 字以内」。有矛盾时，用这句话定取舍。'],
   ['.fu-fragments h3','tune','只留下有用的片段','按五类勾选片段，点铅笔改写、移动或换分类。遇到冲突提示，点开就能找到原文。'],
   ['.fu-preview h3','spark','先组合，再润色','手动组合会保留你挑选的文字。连接 AI 后可进一步融合，切换两版对照，再送到工作台。']
  ];
  case 'reverse':return [
   ['.rv-kind','image','从喜欢的作品开始','可以粘贴文案或提示词，也可以切到图片上传。还没有素材？先点页面里的示例体验一次。'],
   ['.rv-pair','write','把方法换到新主题上','比如沿用海报的配色和留白，把海边音乐节换成书店开业。这里分别写想保留和想替换的部分。'],
   ['.rv-source .rv-buttons','spark','自己决定是否发送原作','本地解析在本机完成，图片可提取画幅、颜色和明暗。连接 AI 后，点「AI 解析」才会发送参考作品。']
  ];
  case 'reverseResult':return [
   ['.rv-results .rv-block','auto','先看依据，再判断推测','这里列出从原作观察到的特征。如果出现「可能的意图」，只有勾选后才会用到。'],
   ['.rv-method','write','挑出要复用的方法','取消不合适的方法，也可以直接改写。下方会按你的选择重组提示词，无法保证还原作者的原始指令。'],
   ['.rv-out summary','copy','预览，再拿去试','点这里展开重组后的提示词。可以到工作台逐段修改、与其他提示词融合，或送去实验室试跑。']
  ];
  case 'lab':return [
   ['#flInput','write','用同一份素材测试','把样例、文章或问题放在这里。两版都会收到相同内容，更容易看出提示词写法带来的差别。'],
   ['#flPromptA','tune','先试 A，也能加上 B','可以只跑 A，再把另一种写法放入 B。每运行一版会调用一次当前模型。没有连接时可以手动粘贴真实结果。'],
   ['#flCompare','spark','对照结果，再改一轮','给结果打分，或连接 AI 按你的标准评估。AI 评估会单独调用一次模型，优化后的提示词可以放回 B 复测。']
  ];
  case 'studio':return studioSteps();
  default:return []
 }
}
function studioSteps(){
 const key=Object.keys(fields).find(k=>!d.locked[k])||'role';
 const part='#part-'+key;
 const locked=d.locked[key];
 const group=$('#choices .prefGroup');
 return [
  [part,'write',locked?'先解锁，再编辑':'点正文，直接改',
   locked?'这份提示词的段落都已锁定。点「角色」旁的小锁解锁，就能修改这段文字。':
   '点「'+fields[key]+'」下的文字就能改。改过的段落会自动锁定，重新生成时保留。'],
  ['#resultCredit .modelCredit','spark','分清 AI 和手动修改','蓝色「AI 生成」标出模型写的段落。亲手改过的内容会标成「手动编辑」。如果旧记录缺少来源，也会在这里说明。'],
  ['#output [data-action=lock][data-k="'+key+'"]','lock','保留满意的段落',
   '点小锁就能保留整段。再点一次解锁，下次生成时就能改写它。'],
  group?['#choices .prefGroup','image','看图调整偏好',
   '点图片可以选中或取消偏好，拿不准就点「帮我选」。更多细节写进「补充要求」。']:
   ['#extra','write','补充具体要求','把想保留或避免的细节写在这里，再点「应用调整」。'],
  ['.side [data-action=apply]','spark','更新未锁定的段落',
   d.locked.goal?'要改需求，先解锁「目标」。改好偏好后点「应用调整」，其他锁定的段落会保留。':
   d.dirty?'点「应用调整」让新偏好生效。你锁定的段落会原样保留。':
   '改动偏好后，「重新生成」会变成「应用调整」。点它才会生成新版，锁定的内容不变。'],
  ['#resultTools [data-action=compare]','history','按段找回上一版','对比两版提示词的改动。喜欢原版的某一段，可以只取回这一段，其他部分继续用新版。'],
   ['#feedback .rate','star','让反馈直接改稿','给这版打分，再选具体问题。点「按反馈改进」，只重写对应的未锁定段落，新旧版本可逐段比较。'],
  ['.handoff','tune','拆开重组，或直接试跑','想借用其他提示词的片段，点「拆解与融合」。想看看实际效果，点「送入实验室」，再决定是否运行。'],
  ['#output .actions','copy','复制完整提示词',
   '复制会按照你选的目标格式输出。可以先展开格式预览，也可以复制后打开 ChatGPT，再粘贴到对话框。']
 ]
}
function canTour(){
 if(page==='home')return !!$('#idea')&&!$('#idea').disabled;
 if(page==='studio')return !!$('#output [data-part]')&&!$('#output [data-part]').disabled;
 if(page==='explore')return !loading;
 return page==='brief'||Object.hasOwn(featureMounts,page)
}
// A short, optional tip beside the question mark. It never starts a tour by itself.
const hintBox=$('#helpHint'),helpButton=$('#guide'),hintText=$('#helpExample');
const idleTips={
 home:'怎么写想法、选模式和设置偏好',
 quick:'怎么直接生成提示词、调整创意程度和选择模型格式',
 polish:'在哪里粘贴原文，怎么调整改写幅度',
 brief:'怎么核对需求、多选图片和带着偏好切换模式',
 explore:'怎么确定主线、组合方向和补充要求',
 discover:'怎么找模板、复用 AI 选图和开始创作',
 fusion:'怎么拆分提示词、挑选片段和重新组合',
 reverse:'怎么导入文字或图片、指定想保留的特点',
 reverseResult:'怎么挑选创作方法、预览和复用提示词',
 lab:'怎么比较两版提示词、给结果打分',
 studio:'怎么编辑段落、锁定内容和对比版本'
};
const hinted=new Set(),idleDelay=45000,tipLifetime=12000;
let idleTimer,tipTimer;
function hintSeen(key){
 if(hinted.has(key))return true;
 try{return sessionStorage.getItem('forma.hint.'+key)==='1'}catch{return false}
}
function hideIdleHint(){
 clearTimeout(tipTimer);
 if(hintBox.hidden)return;
 hintBox.hidden=true;
 popAnimations.get(hintBox)?.cancel();
 helpButton.removeAttribute('aria-describedby')
}
function dismissIdleHint(){
 const restore=hintBox.contains(document.activeElement);
 hideIdleHint();
 if(restore)helpButton.focus({preventScroll:true})
}
function canHint(){
 if(!prefs.idleHints||!guideReady||document.hidden||document.hasFocus?.()===false||
    modal.open||tour.open||!menu.hidden||!canTour()||reviewTask||notice.classList.contains('visible'))return false;
 const field=document.activeElement,lab=featureStates.lab;
 if(field?.isContentEditable||field?.matches('input,textarea,select')&&!(field.id==='idea'&&!field.value)||
    window.getSelection?.()?.isCollapsed===false)return false;
 return !($('[aria-busy=true],.busyInk',app)||page==='fusion'&&featureStates.fusion?.pending||
   page==='lab'&&(lab?.trialOpen?lab.trial:lab?.experiment)?.busy)
}
function scheduleIdleHint(){
 clearTimeout(idleTimer);
 if(!prefs.idleHints||!guideReady||document.hidden||modal.open||tour.open||!hintBox.hidden)return;
 const key=guideKey();
 if(!idleTips[key]||hinted.has(key))return;
 idleTimer=setTimeout(()=>{
   if(guideKey()!==key)return scheduleIdleHint();
   if(hintSeen(key))return;
   if(!canHint())return scheduleIdleHint();
   const r=helpButton.getBoundingClientRect();
   if(!r.width||!r.height||r.top<0||r.left<0||r.right>innerWidth||r.bottom>=innerHeight)return;
   hintText.textContent='跟着高亮提示，了解'+idleTips[key]+'。可随时跳过或重看。';
   hintBox.hidden=false;
   const width=hintBox.offsetWidth,top=r.bottom+10;
   if(top+hintBox.offsetHeight>innerHeight-10)return hideIdleHint();
   const center=r.left+r.width/2,left=clamp(center-width+44,12,innerWidth-width-12);
   hintBox.style.left=left+'px';hintBox.style.top=top+'px';
   hintBox.style.setProperty('--tip-x',clamp(center-left,20,width-20)+'px');
   helpButton.setAttribute('aria-describedby','helpTip');
   hinted.add(key);
   try{sessionStorage.setItem('forma.hint.'+key,'1')}catch{}
   spring(hintBox,center-left,0,.46);
   expireIdleHint()
 },idleDelay)
}
function expireIdleHint(){
 clearTimeout(tipTimer);
 if(!hintBox.hidden&&!hintBox.contains(document.activeElement)&&!hintBox.matches(':hover')){
   tipTimer=setTimeout(hideIdleHint,tipLifetime)
 }
}
function hintActivity(e){
 if(!hintBox.hidden){
   if(e.key==='Escape')return dismissIdleHint();
   if(hintBox.contains(e.target)||e.key==='Tab')return;
   hideIdleHint()
 }
 scheduleIdleHint()
}
hintBox.addEventListener('pointerenter',()=>clearTimeout(tipTimer));
hintBox.addEventListener('pointerleave',expireIdleHint);
hintBox.addEventListener('focusin',()=>clearTimeout(tipTimer));
hintBox.addEventListener('focusout',()=>queueMicrotask(expireIdleHint));
for(const type of ['pointerdown','click','keydown','input','focusin','scroll']){
 document.addEventListener(type,hintActivity,{capture:true,passive:true})
}
document.addEventListener('visibilitychange',()=>{hideIdleHint();scheduleIdleHint()});
window.addEventListener('blur',()=>{hideIdleHint();clearTimeout(idleTimer)});
window.addEventListener('focus',scheduleIdleHint);
window.addEventListener('resize',()=>{hideIdleHint();scheduleIdleHint()});
function offerGuide(){
 scheduleIdleHint();
 const key=guideKey(),frame=++guideFrame;
 if(!guideReady||!canTour()||modal.open||tour.open||document.hidden||(!requestedGuide&&page==='home'&&skipHomeTour))return;
 if(!requestedGuide&&(!prefs.autoGuide||seenGuides[key]||page==='home'&&d.idea.trim()))return;
 requestAnimationFrame(()=>{
   if(frame!==guideFrame||key!==guideKey()||!canTour()||document.hidden||tour.open||modal.open||!menu.hidden)return;
   if(!requestedGuide&&(!prefs.autoGuide||seenGuides[key]||page==='home'&&d.idea.trim()))return;
   if(!requestedGuide&&app.contains(document.activeElement)&&document.activeElement?.matches('textarea,input,select'))return;
   startTour(requestedGuide)
 })
}
function visibleTarget(selector){
 const el=$(selector);
 if(!el||el.hidden||el.closest('[hidden]'))return false;
 const rect=el.getBoundingClientRect();
 return rect.width>0&&rect.height>0
}
function startTour(manual=true){
 if(tour.open)return;
 if(!canTour())return manual&&toast('等当前内容准备好，再点问号查看引导。');
 const key=guideKey();
 tourSteps=guideSteps(key,manual).filter(([selector])=>visibleTarget(selector));
 if(!tourSteps.length)return;
 hideIdleHint();clearTimeout(idleTimer);
 requestedGuide=false;guideFrame++;
 clearTimeout(flash);
 notice.classList.remove('visible');
 if(modal.open)modal.close();
 closeMenu();
 $('.fade',app)?.classList.remove('fade');
 tourScroll=window.scrollY;
 tourReturn=document.activeElement;
 tour.dataset.page=page;
 tour.dataset.guide=key;
 $('#tourMute').checked=!prefs.autoGuide;
 $('.tourSilence',tour).hidden=manual;
 tour.showModal();
 seenGuides[key]=true;save('guides12',seenGuides);
 if(key==='home')save('seenTour',true);
 if(key==='studio')save('seenStudioTour',true);
 showTourStep(0)
}
function showTourStep(i){
 if(!tour.open||leavingTour||i<0)return;
 const step=i<tourIndex?-1:1;
 while(tourSteps[i]&&!visibleTarget(tourSteps[i][0]))i+=step;
 if(i<0)return;
 if(i>=tourSteps.length)return dismissTour(true);
 tourIndex=i;
 const [selector,icon,title,text]=tourSteps[i];
 $('.tourGlyph',tour).innerHTML=I(icon,19);
 $('#tourTitle').textContent=title;
 $('#tourDesc').textContent=text;
 $('#tourCount').textContent=(i+1)+' / '+tourSteps.length;
 $('#tourDots').innerHTML=tourSteps.map((_,n)=>'<i class="'+(n===i?'current':n<i?'passed':'')+'"></i>').join('');
 $('#tourPrev').hidden=i===0;
 $('#tourEdit').hidden=!(page==='studio'&&i===0&&selector.startsWith('#part-')&&!$(selector).readOnly);
 $('#tourNext').textContent=i===tourSteps.length-1?(page==='home'?'开始创作':'知道了'):'下一步';
 tourBody.scrollTop=0;
 positionTour(true);
 $('#tourNext').focus({preventScroll:true})
}
function positionTour(animate=false){
 if(!tour.open)return;
 const selector=tourSteps[tourIndex][0];
 if(!visibleTarget(selector))return finishTour();
 let target=$(selector);
 const w=tour.clientWidth,h=tour.clientHeight,edge=12,gap=19;
 tourBody.style.maxHeight='';
 const height=tourCard.offsetHeight,width=tourCard.offsetWidth;
 if(selector==='.compose'&&target.getBoundingClientRect().height+height+gap+edge*2>h)target=$('#idea');
 const cap=Math.min(selector.startsWith('#part-')?152:Infinity,Math.max(50,h-height-gap-edge*2));
 function measure(){
   const {left,top,width,height}=target.getBoundingClientRect();
   const size=Math.min(height,cap);
   return {left,top,width,height:size,bottom:top+size}
 }
 let r=measure();
 const space=Math.min(height+gap+edge,Math.max(0,h-r.height-edge));
 const below=r.bottom+space<=h||(r.top<space&&r.top+r.height/2<h/2);
 const wanted=below?clamp(r.top,edge,h-r.height-space):clamp(r.top,space,h-r.height-edge);
 if(Math.abs(r.top-wanted)>1){
   window.scrollBy({top:r.top-wanted,behavior:'instant'});r=measure()
 }
 const under=r.bottom+height+gap+edge<=h||(r.top<height+gap+edge&&h-r.bottom>=r.top);
 const room=(under?h-r.bottom:r.top)-edge-gap;
 tourBody.style.maxHeight=Math.min(h-edge*2,Math.max(96,room))+'px';
 const center=r.left+r.width/2;
 const left=clamp(center-width/2,edge,w-width-edge);
 const top=under?r.bottom+gap:r.top-gap-tourCard.offsetHeight;
 const radius=selector==='.compose'&&target.id!=='idea'?28:Math.min(17,r.height/2+4);
 Object.assign(tourFocus.style,{left:(r.left-4)+'px',top:(r.top-4)+'px',width:(r.width+8)+'px',height:(r.height+8)+'px',borderRadius:radius+'px'});
 Object.assign(tourCard.style,{left:left+'px',top:clamp(top,edge,h-tourCard.offsetHeight-edge)+'px'});
 tourCard.dataset.side=under?'below':'above';
 const pointer=clamp(center-left,26,width-26);
 tourCard.style.setProperty('--pointer',pointer+'px');
 if(animate&&useMotion()){
   spring(tourCard,pointer,under?0:tourCard.offsetHeight,.76);
   const wave=$('.tourWave',tour);
   Object.assign(wave.style,{left:left+pointer+'px',top:(under?r.bottom+4:r.top-4)+'px'});
   playOnce(wave,[{opacity:.84,transform:'scale(.12)'},{opacity:0,transform:'scale(1)'}],510,'cubic-bezier(.18,.56,.35,1)')
 }
}
function dismissTour(write=false){
 if(!tour.open||leavingTour)return;
 if(!useMotion()||!tourCard.animate)return finishTour(write);
 const a=leavingTour=playOnce(tourCard,[{transform:'scale(1)',opacity:1},{transform:'scale(.94)',opacity:0}],135,'ease-out');
 playOnce(tourFocus,[{opacity:1},{opacity:0}],135,'ease-out');
 const finish=()=>{if(leavingTour===a)finishTour(write)};
 a.finished.then(finish,finish)
}
function finishTour(write=false){
 if(!tour.open)return;
 leavingTour=null;popAnimations.get(tourFocus)?.cancel();
 for(const el of [tourCard,$('.tourWave',tour)])popAnimations.get(el)?.cancel();
 tour.close();
 const back=page==='home'&&(write||tour.dataset.guide!=='home')?$('#idea'):tourReturn;
 if(back?.isConnected)back.focus?.({preventScroll:true});
 tourReturn=null;
 window.scrollTo({top:tourScroll,behavior:'instant'})
 scheduleIdleHint();
}
$('#tourMute').onchange=e=>{
 prefs.autoGuide=!e.target.checked;
 if(e.target.checked)prefs.idleHints=false;
 save('prefs',prefs)
};
$('#tourEdit').onclick=()=>{
 const part=$(tourSteps[0][0]);
 finishTour();
 part.focus({preventScroll:true});
 part.scrollIntoView({block:part.offsetHeight>innerHeight/2?'start':'nearest',behavior:'instant'})
};
$('#tourSkip').onclick=()=>dismissTour();
$('#tourPrev').onclick=()=>showTourStep(tourIndex-1);
$('#tourNext').onclick=()=>showTourStep(tourIndex+1);
tour.addEventListener('click',e=>{
 e.stopPropagation();
 if(!tourCard.contains(e.target))dismissTour()
});
tour.addEventListener('cancel',e=>{e.preventDefault();dismissTour()});
tour.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();showTourStep(tourIndex+(e.key==='ArrowRight'?1:-1))
 }
});
// These examples only fill the input. A model call always needs a separate submit.
const quickExamples=[
 ['组会汇报','给食品专业研究生写一份 10 分钟组会汇报提纲，分成研究问题、结果和下一步计划，缺失的数据用占位符。','write'],
 ['旅行攻略','规划广州两天一夜的周末行程，两人出行，预算 1500 元，按时间列出交通和餐饮建议。','other'],
 ['产品海报','为无糖气泡水设计一张竖版海报，浅蓝背景，瓶身有冷凝水，顶部留出标题空间。','image']
];
function quickStarters(){
 return '<div class="quickStarters"><span>试填示例</span>'+quickExamples.map(([label,,icon],i)=>btn('quick-example',I(icon,16)+label,'','data-v="'+i+'"')).join('')+'</div>'
}
function story(){
 return `<div class="tools">
    ${btn('category',I(d.cat)+`<span>${names[d.cat]}</span>`+I('down',14),'select','aria-haspopup="true"')}
    <span class="vline"></span>
    ${styleControl()}
   </div>`;
}
// A home-mode change keeps the editor, canvas, navigation and scroll position.
function changeHomeMode(next,mode){
 if(startMode===next&&d.mode===mode)return;
 switchPage({keepScroll:true});
 startMode=next;d.mode=mode;
 updateHome(true);
 offerGuide()
}
function updateHome(changed=false){
 const root=$('.home',app),input=$('#idea',root);
 const polish=d.mode==='polish',quick=startMode==='quick';
 const title=$('h1',root),sub=$('.sub',root),go=$('.goText',root);
 const examples=$('.homeExamples',root),extras=$('.homeExtras',root);
 const moving=changed&&useMotion();
 const tools=[$('.modelBar',root),$('.c1',root)];
 const before=moving?tools.map(el=>el.getBoundingClientRect().left):null;
 root.classList.toggle('quickHome',quick);
 root.classList.toggle('ideaHome',!quick);
 title.textContent=polish?'优化你的提示词':quick?'把任务写成提示词':'让想法成形';
 sub.textContent=polish?'保留原意，补齐目标、方法和验收标准。':workModes[quick?0:1][2];
 for(const tab of all('.modeTab',root))tab.setAttribute('aria-pressed',String(tab.dataset.v===startMode));
 input.setAttribute('aria-label',polish?'原始提示词':'描述你的想法');
 input.setAttribute('placeholder',polish?'粘贴需要优化的提示词…':quick?'例如，为组会写一份 10 分钟的汇报提纲，列出每页标题和讲解要点。':'比如，下周要给老板汇报，数据有点乱……十分钟，PPT 干净点。');
 go.textContent=polish?'优化提示词':quick?'直接生成':'梳理想法';
 $('.switchText',root).textContent=polish?'新的想法':'优化提示词';
 extras.innerHTML=polish?btn('examples',I('other',17)+'选择示例','chip c2'):quick?'':btn('surprise',I('dice',16)+'给我惊喜','chip c3');
 examples.innerHTML=polish?'':quick?quickStarters():starterStrip();
 showLiveClues();
 if(!moving)return;
 // Keep shared controls in place while the shorter row re-centers.
 const dx=quick?-6:6,ease='cubic-bezier(.22,.72,.22,1)';
 for(const el of tools)popAnimations.get(el)?.cancel();
 const shifts=tools.map((el,i)=>before[i]-el.getBoundingClientRect().left);
 for(const el of [title,sub,go,examples,extras]){
   playOnce(el,[{opacity:.65,transform:'translateX('+dx+'px)'},{opacity:1,transform:'none'}],185,ease)
 }
 for(const [i,el] of tools.entries()){
   if(Math.abs(shifts[i])>.5)playOnce(el,[{transform:'translateX('+shifts[i]+'px)'},{transform:'none'}],210,ease)
 }
}
function home(focus=false) {
 clearTimeout(editTimer);
 page='home';document.body.dataset.page=page;closeMenu();
 app.innerHTML=`<section class="home fade">
   <div class="art"><canvas id="knot" width="432" height="432" aria-hidden="true"></canvas></div>
   <h1></h1>
   <p class="sub"></p>
   ${modeDock(startMode)}
   ${d.id?'<div class="resumeDraft">'+btn('feature-back','返回工作台','textbutton')+btn('new',I('plus',16)+'新建创作','textbutton')+'</div>':''}
   <div class="compose">
    <div class="inner">
     <div class="ideaField">
      <textarea id="idea" maxlength="4800">${esc(d.idea)}</textarea>
      <div id="liveClues" hidden></div>
     </div>
     <div class="composebar">${story()}${btn('go',I('spark',20)+'<span class="goText"></span>','primary go','title="Enter 开始，Shift + Enter 换行"')}</div>
    </div>
   </div>
   <div id="homeMemory"></div>
   <div class="quick">${modelBar()}${btn('switch',I('write',16)+'<span class="switchText"></span>','chip c1')}<div class="homeExtras"></div></div>
   <div class="homeExamples"></div>
   <p id="plan-usage" hidden></p>${pocketTools()}
 </section>`;
 updateHome();renderUsage();sculpture($('#knot'));window.scrollTo(0,0);
 const key=guideKey(),introducing=key!=='home'&&prefs.autoGuide&&!seenGuides[key]&&!d.idea.trim();
 if(focus&&!introducing)$('#idea').focus({preventScroll:true});
 if(!focus||introducing)offerGuide();
}
function closeMenu(){
 menuOwner?.setAttribute('aria-expanded','false');
 popAnimations.get(menu)?.cancel();menu.hidden=true;menuOwner=null
}
function returnToControl(){
 const owner=menuOwner;closeMenu();owner?.focus({preventScroll:true})
}
function choose(el,which){
 if(menuOwner===el)return returnToControl();
 closeMenu();
 const cat=which==='category',list=cat?Object.entries(names):styles.map((s,i)=>[i,s]);
 const summary=styleNotes.slice();
 if(d.inspiration?.length)summary[3]='沿着已选方向，尝试更大胆的做法';
 const title=cat?'任务类型':'创意程度';
 menu.dataset.kind=which;
 menu.setAttribute('role','dialog');
 menu.setAttribute('aria-label',title);
 const head=cat?'<div class="eyebrow">任务类型</div>':`<div class="levelHead"><strong>创意程度</strong>${mini('close-menu','close','关闭创意程度')}</div><p class="levelHelp">写提示词时，你希望保留多少自由发挥的空间？</p>`;
 menu.innerHTML=head+list.map(([v,label])=>{
  const selected=(cat?d.cat:d.style)===v;
  return btn('pick',`${cat?I(v,17):levelMeter(v)}<span>${label}${cat?'':'<small>'+summary[v]+'</small>'}</span>${selected?I('check',18):''}`,'opt',`data-key="${which}" data-value="${v}" aria-pressed="${selected}"`)
 }).join('')+(!cat&&page==='studio'?'<div class="levelFoot">切换后点「应用调整」，已锁定的段落会保留。</div>':'');
 menu.hidden=false;menuOwner=el;el.setAttribute('aria-expanded','true');
 const r=el.getBoundingClientRect(),b=menu.getBoundingClientRect(),below=innerHeight-r.bottom-9,above=r.top-9;
 const top=below>=b.height||below>=above?r.bottom+8:r.top-b.height-8;
 menu.style.left=Math.max(10,Math.min(innerWidth-b.width-10,cat?r.left:r.left+(r.width-b.width)/2))+'px';
 menu.style.top=Math.max(8,Math.min(innerHeight-b.height-8,top))+'px';
 menu.scrollTop=0;
 if(useMotion()){
   const box=menu.getBoundingClientRect();
   spring(menu,r.left+r.width/2-box.left,top>=r.bottom?0:box.height,.72)
 }
 $('.opt[aria-pressed=true]',menu)?.focus({preventScroll:true})
}
function switchPage({keepScroll=false}={}){queueMicrotask(showParcel);hideIdleHint();dropFeature();cancelReview();matchingController?.abort();matchingController=null;finishTour();notice.classList.remove('visible');clearTimeout(editTimer);pending++;if(modal.open)modal.close();closeMenu();if(!keepScroll)window.scrollTo(0,0)}
function take(t){
 if(!t)return;
 const rematch=modal.open&&panel==='rematch';
 if(!rematch)d={...clone(defaults),style:d.style,idea:t.seed};
 else d.cat='auto';
 setMatch(t,t.groups?'已保存的选图':'手动选择',cardEntry(t.id)||null);
 if(!rematch&&startMode==='quick'){switchPage();return home(true)}
 showBrief()
}
function randomize(){return templates.slice().sort(()=>Math.random()-.5).filter(t=>t.id!==d.choice)}
function enlarge(key){
 const row=options(tNow()).find(o=>o[0]===key);
 if(!row)return;
 panel='gallery';modal.dataset.panel=panel;
 modal.innerHTML=`<div class="modalHead"><h2 id="dialogTitle">${esc(key)} · 可多选</h2>${mini('close','close','关闭')}</div>
 <div id="panelBody"><div class="largeGrid">${row.slice(1).map((v,i)=>btn('option',`<span class="scene">${cardPicture(tNow(),key,v,'gallery'+i)}<i>${I('check',16)}</i></span><span class="picName">${v}</span>`,'picOption',`data-key="${key}" data-v="${v}" aria-pressed="${values(d.selected[key]).includes(v)}"`)).join('')}</div></div>
 <div class="galleryFoot">${allChoicesButton(key,row.slice(1),d,'ghost')}${btn('unsure',I('dice',17)+'帮我选','ghost','data-key="'+key+'"')}${btn('close','选好了','primary')}</div>`;
 presentModal();refreshGroupButtons(d)
}
function openPanel(type){
 cancelKeyTest();
 closeMenu();panel=type;modal.dataset.panel=type;
 const title={limits:'无 AI 功能说明',consent:'要记住你的创作偏好吗？',target:'选择目标模型',memory:'偏好记忆',compare:'对比两个版本',history:'历史记录',settings:'设置',examples:'选个想法试试',connection:'选择创作方式',rematch:'更换模板'}[type];
 modal.innerHTML=`<div class="modalHead"><h2 id="dialogTitle">${title}</h2>${mini('close','close','关闭')}</div><div id="panelBody"></div>`;
 const holder=$('#panelBody');
 if(type==='history'||type==='rematch'){
   filter='all';search='';
   holder.innerHTML=`<label class="finder">${I('search')}<input type="search" placeholder="搜索${title}" aria-label="搜索${title}"></label><div class="filters"></div><div id="items"></div>`;
   $('input',holder).oninput=e=>{search=e.target.value.toLowerCase().trim();items()};items();
 }
  if(type==='target'){candidate=targetId;targetDialog()}
 if(type==='limits')holder.innerHTML=limitsPanel();
 if(type==='consent')consentDialog();
 if(type==='memory')memoryDialog();
 if(type==='compare')compareVersions();
 if(type==='examples') {
  holder.innerHTML=`<p class="hint">从一个例子开始，任何细节都能改。</p><div id="items"></div>${btn('shuffle',I('refresh',16)+'换一批','ghost shuffle')}`;shuffle();
 }
 if(['settings','connection'].includes(type))settings();
 presentModal();
 $('.modalHead .icon').focus({preventScroll:true});
}
function settings(){
 if(panel==='connection'){$('#panelBody').innerHTML=modePanel();return}
 $('#panelBody').innerHTML=`<div class="setting"><h3>创作方式</h3><p>当前使用 ${modeName()}${smart()?' · '+esc(modelName()):mode==='handoff'?'，本地起稿后到 ChatGPT 继续':'，匹配和生成均使用本地模板'}。</p>${btn('connection',I('tune',16)+'切换创作方式','ghost replayTour')}${limitsLink()}</div>`;
 $('#panelBody').innerHTML+=`${feedbackSummary()}<div class="setting"><h3>创作偏好</h3>${modelBar()}</div><div class="setting">${toggle('history','在此设备保留历史记录')}<p>仅保留最近 50 次创作。关闭后停止记录新内容，已有记录可以单独删除。</p>${toggle('anim','柔和动效')}</div>
 <div class="setting"><h3>功能引导</h3>${toggle('autoGuide','首次进入页面时显示引导')}${toggle('idleHints','停留时在问号旁显示小提示')}<p>停留 45 秒后显示本页技巧。同一窗口内，每个页面只提示一次。随时点问号查看完整引导。</p>
 ${canTour()?btn('tour',I('help',17)+'重看本页引导','ghost replayTour'):''}</div>`;
}
function toggle(id,label){return `<label class="toggle">${label}<input type="checkbox" data-pref="${id}" ${prefs[id]?'checked':''}><span></span></label>`}
const templateScenes={
 'cinematic-city':['光影','霓虹冷光'],'narrative-essay':['语气','温柔克制'],portfolio:['视觉风格','杂志排版'],'trip-planning':['同行人','独自出发'],
 'paper-writing':['写作任务','起草正文'],'paper-reading':['阅读目的','文献综述'],explainer:['阅读深度','入门解释'],'short-video':['方向','艺术创作'],'brand-copy':['语气','轻松幽默'],
 'professional-email':['语气','客观专业'],presentation:['读者','决策者'],editing:['篇幅','长文详述'],portrait:['读者','普通读者'],
 'product-shot':['画面风格','未来三维'],illustration:['画面风格','水彩插画'],poster:['画面风格','极简平面'],landscape:['偏好','自然风光'],
 logo:['视觉风格','极简留白'],interior:['视觉风格','温暖复古'],'landing-page':['视觉风格','科技暗色'],dashboard:['阅读目的','方法复核'],
 storefront:['交互','沉浸式 3D'],'mobile-app':['方向','数字产品'],developer:['使用环境','跨平台'],debugging:['优先级','定位根因'],
 'interactive-site':['交互','滚动叙事'],'business-validation':['目标','制定计划'],'study-plan':['学习方法','系统阅读'],ideation:['方向','有趣的实验'],
 comparison:['目标','比较方案'],'data-analysis':['呈现方式','对照表格'],'project-plan':['呈现方式','时间线'],general:['目标','梳理思路']
};
function templateArt(t,prefix){
 const [key,v]=t.groups?t.groups[0]:templateScenes[t.id];
 return cardPicture(t,key,v,prefix+t.id)
}
function templateCard(t,expanded=false){
 const card=btn('take',`<span class="templatePicture">${templateArt(t,'tpl')}</span><span class="tile-body"><b>${t.groups?'AI · ':''}${esc(expanded?names[t.cat]:t.title)}</b><span>${esc(t.groups?t.groups.map(g=>g[0]).join(' · '):t.seed)}</span></span>`,'tile',`data-id="${t.id}"`);
 return t.groups?`<div class="savedTile">${card}${mini('remove-card','trash','移除选图模板','data-id="'+t.id+'"')}</div>`:card
}
function shuffle(){
 const list=randomize();
 randomSet=['write','image','web','other'].map(k=>list.find(t=>t.cat===k&&!randomSet.includes(t)));
 $('#items').innerHTML=randomSet.map(t=>templateCard(t,true)).join('');
}
function items(){
 const history=panel==='history';
 const list=history?[['all','全部'],['liked','已收藏']]:[['all','全部'],['saved','AI 选图'],...Object.entries(names).slice(1)];
 $('.filters',modal).innerHTML=list.map(([key,label])=>btn('filter',label,'pill '+(filter===key?'on':''),`data-v="${key}"`)).join('');
 const found=history?records.filter(r=>(filter==='all'||r.fav)&&(r.idea+' '+sectionsText(r.sections)).toLowerCase().includes(search)):
 allTemplates().filter(t=>(filter==='all'||t.cat===filter||filter==='saved'&&t.groups)&&[t.title,t.seed,...t.tags].join(' ').toLowerCase().includes(search));
 $('#items').innerHTML=found.length?found.map(r=>{
   if(!history)return templateCard(r);
   return `<div class="hist">${btn('restore',`<span>${esc(r.idea)}</span><small>${new Date(r.time).toLocaleString('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})} · ${esc(r.source)}</small>`,'open-record',`data-id="${r.id}"`)}
    ${mini('fav',r.fav?'liked':'bookmark',r.fav?'取消收藏':'收藏',`data-id="${r.id}"`)}${mini('delete','trash','删除记录',`data-id="${r.id}"`)}</div>`
 }).join(''):`<div class="empty">${I(history?'history':'search',34)}<h3>${search?'没有匹配的内容':filter==='liked'?'还没有收藏':filter==='saved'?'还没有 AI 选图':'还没有创作记录'}</h3><p>${search?'试试更短的关键词。':filter==='liked'?'在历史记录中点击书签图标即可收藏。':filter==='saved'?('AI 设计的新选图会保存在本机。'):prefs.history?'生成第一条提示词后，它会出现在这里。':'你已关闭自动记录，可在设置中开启。'}</p></div>`;
}
function record(){
 if(!d.id||!Object.keys(d.sections).length)return;
 const prev=records.find(r=>r.id===d.id);
 const version=d.dirty&&d.id===lastResult?.id?{...lastResult,sections:d.sections,locked:d.locked,feedback:d.feedback,reasons:d.reasons,aiSections:d.aiSections,sectionOrigins:d.sectionOrigins}:d;
 lastResult=clone(version);
 if(!prefs.history||d.noSave)return;
 const item=clone({...version,time:Date.now(),fav:!!prev?.fav});
 delete item.personal;delete item.explicitPicks;delete item.typedIdea;delete item.pauseMemory;
 records=[item,...records.filter(r=>r.id!==d.id)].slice(0,50);
 if(!save('records',records))toast('本地空间不足，本次创作只在当前页面保留。');
}
function workspace(scroll=false){
 clearTimeout(editTimer);syncSelected();
 page='studio';document.body.dataset.page=page;
 const t=tNow(),missing=!d.sections.role && !d.id;
 app.innerHTML=`<div class="studio fade">
 <div class="workhead"><h2>${d.mode==='polish'?'优化提示词':d.basis||!d.flow?'创作工作台':startMode==='quick'?'快速生成':'灵感探索'}</h2>${btn('new',I('plus',17)+'新建创作','ghost')}</div>
 ${modeDock(startMode)}
  <div class="grid">
  <section class="side pane">
   <div class="row"><h3>${d.mode==='polish'?'原始提示词':'你的想法'}</h3>${btn('category',I(t.cat,16)+(d.cat==='auto'?'识别为':'')+taskName(t)+I('down',14),'select compact')}</div>
   <textarea id="idea" aria-label="你的想法" class="brief" maxlength="4800" placeholder="用自己的话描述…">${esc(d.idea)}</textarea>
   <div id="reviewSpace"></div>${referencePanel()}${d.basis?'<div class="basisNote">沿用导入的五段结构 '+btn('drop-basis','改用常规模板','textbutton')+'</div>':''}
   <div class="revisit">${btn('explore',I('other',16)+(d.inspiration?.length?'调整创意方向':'带着想法去探索'),'textbutton')}<span>${(d.inspiration||[]).map(item=>esc(item.title)).join(' + ')}</span></div>
    ${startMode==='quick'?'<details class="quickDetails"><summary>微调偏好和细节</summary>':''}<div id="choices">${studioOptions(t)}</div>${startMode==='quick'?'</details>':''}
   <label class="notes">补充要求<textarea id="extra" maxlength="2000" class="brief" placeholder="想要保留或避免的细节…">${esc(d.extra)}</textarea></label>
   <span id="conflict" role="status">${esc(conflict(d))}</span>
   <div class="composebar">${styleControl()}
   ${btn('apply',I('spark',18)+(missing?'生成提示词':d.dirty?'应用调整':'重新生成'),'primary')}</div>
  </section>
  <section class="result pane">
   <div class="row"><h3>提示词</h3><div class="row-meta"><span id="source" aria-live="polite"></span>${d.id?mini('copy','copy','复制全文'):''}</div></div>
   <div id="resultCredit" aria-live="polite"></div>
   <div id="resultTools">${reasons(d.improved).length?'<span class="appliedFix">'+I('check',15)+'已调整'+reasons(d.improved).map(k=>fields[corrections[k].part]).join('、')+'</span>':''}${previousVersion()?btn('compare',I('history',16)+'对比上一版','textbutton'):''}${previousVersion()&&reasons(d.improved).length?btn('test-pair',I('spark',16)+'去实验室对比','textbutton'):''}${btn('apply-top',I('spark',16)+'应用新偏好','textbutton',d.dirty?'':'hidden')}</div>
   <div class="mobiletools">${btn('adjust',I('tune',16)+'调整偏好','ghost')}</div>
      <div class="exportBar">${modelBar()}</div>
   <div id="output"></div>
  </section>
 </div></div>`;
 mountReview();results();if(scroll)window.scrollTo(0,0);
 offerGuide()
}
function fit(el){el.style.height='0px';el.style.height=Math.ceil(el.scrollHeight+2)+'px'}
function results(){
 showParcel();
 const output=$('#output');if(!output)return;
 const t=tNow();
 $('#resultCredit').innerHTML=resultCredit(d);
 $('#source').textContent=d.source?d.source+' · '+(d.usedTitle||t.title):'';
 if(!d.id){
   output.innerHTML=`<div class="hintbox">${I('spark',24)}<h3>还没有方向？</h3><p>挑一个起点，或者直接生成探索思路的提示词。</p></div><div class="ideas">${randomize().filter(t=>t.cat!=='other').slice(0,3).map(t=>templateCard(t)).join('')}</div>${btn('shuffle-ideas',I('refresh',17)+'换几个方向','ghost')}`;
   return;
 }
 output.innerHTML=`<div class="blocks">${Object.entries(fields).map(([k,label])=>`<div class="section ${sectionOrigin(d,k)==='ai'?'aiGenerated ':''}${d.locked[k]?'locked':''}"><div class="row"><label for="part-${k}">${label}${sectionCredit(d,k)}</label>${mini('lock',d.locked[k]?'lock':'unlock',d.locked[k]?'解锁'+label:'锁定'+label,`data-k="${k}" aria-pressed="${!!d.locked[k]}"`)}</div><textarea rows="1" aria-label="${label}" id="part-${k}" data-part="${k}" maxlength="6500" ${d.locked[k]?'readonly':''}>${esc(d.sections[k])}</textarea></div>`).join('')}</div>
   <div class="outfoot">
   <details class="exportPreview"><summary>预览${currentTarget().name}格式</summary><pre>${esc(finalText(d.sections))}</pre></details>
   <div class="handoff">${btn('transfer',I('other',15)+'拆解与融合','textbutton','data-v="fusion"')}${btn('transfer',I('spark',15)+'送入实验室','textbutton','data-v="lab"')}</div>
  <div class="actions">${btn('copy',I('copy',18)+'复制提示词','primary') }${btn('chat',navigator.share?'分享提示词':'复制全文','ghost')}</div>
  ${handoffTools()}<section id="feedback" aria-label="评价和改进">${feedbackPanel()}</section>
 </div>`;
 all('[data-part]',output).forEach(fit);
}
function dirty(){
 if(page==='studio')adaptDirections(tNow());
 d.dirty=true;const quick=$('[data-action=apply-top]');if(quick)quick.hidden=false;
 const b=$('[data-action="apply"]');if(b)b.innerHTML=I('spark',18)+(d.id?'应用调整':'生成提示词');
 if($('#conflict'))$('#conflict').textContent=conflict(d)
}
function adaptDirections(t){
 if(!d.inspiration?.length)return;
 if((d.inspirationTask&&d.inspirationTask!==t.id)||d.inspirationCat!==t.cat)d.inspiration=[];
 if(t.id==='trip-planning'){
   const input=currentIdea(d)+'\n'+d.extra;
   d.inspiration=d.inspiration.map(p=>Number.isInteger(p.tripSlot)?{...p,...tripDirections(input,d.selected,d.trip,Math.floor(p.tripSlot/3),d.manual)[p.tripSlot%3]}:p);
 }
 if(page==='studio'&&$('.revisit')){
   $('.revisit span').textContent=d.inspiration.map(p=>p.title).join(' + ');
   $('.revisit button').innerHTML=I('other',16)+(d.inspiration.length?'调整创意方向':'探索更多方向')
 }
}
function syncSelected(){
 const t=tNow();reconcile(d,t,options(t));adaptDirections(t);
 d.personal=activeNote();
}
function studioOptions(t){
 return (t.id==='trip-planning'?tripFields(d):'')+gallery(t,d,true)
}
let savedCards=storage('cards',[]);
savedCards=Array.isArray(savedCards)?savedCards.filter(customTemplate).slice(0,40):[];
const allTemplates=()=>[...savedCards.map(customTemplate),...templates];
const cardEntry=id=>savedCards.find(x=>x.id===id);
async function fingerprint(idea,cat){
 const bytes=new TextEncoder().encode(cat+'|'+idea.trim().toLowerCase().replace(/\s+/g,' '));
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
}

function refreshShelf(){
 if(modal.open&&panel==='rematch')items();
 refreshDiscover?.()
}
async function writeShelf(entry,remove=false){
 const next=savedCards.filter(t=>t.id!==entry.id);
 if(!remove)next.unshift(entry);
 if(!save('cards',next))return false;
 savedCards=next;return true
}
async function storeCard(entry){
 if(!cardEntry(entry.id)&&savedCards.length>=40)return '已存满 40 套选图。请到「模板发现」的「AI 选图」移除旧选图，再保存。';
 if(!await writeShelf(entry))return '保存未完成，选图仍可使用。点「保存选图」重试。';
 return '已保存到'+'本机'+'，可在「模板发现」的「AI 选图」中找到。'
}
async function saveCurrent(b){
 const current=d;
 b.disabled=true;
 const note=await storeCard(current.custom);
 if(current===d&&page==='brief'){
  d.matchNote=note;$('.questionTitle p').textContent=note;
  if(cardEntry(d.custom.id))b.remove();else b.disabled=false
 }
}
async function removeCard(id,b){
 const entry=cardEntry(id);if(!entry)return;
 b.disabled=true;
 if(!await writeShelf(entry,true)){b.disabled=false;b.title='无法移除，请重试';b.innerHTML=I('refresh',16);b.setAttribute('aria-label',b.title);toast('无法移除选图，请重试。');return}
 refreshShelf();
 if(d.custom?.id===id&&page==='brief'){
  d.matchNote='已从「模板发现」移除，当前选择仍然保留。';
  $('.questionTitle p').textContent=d.matchNote;
  if(!$('[data-action=save-card]'))$('.matchInfo').insertAdjacentHTML('beforeend',btn('save-card','保存选图','textbutton'))
 }
}
function setMatch(t,label,entry=null,note=''){
 d.choice=t.id;d.custom=entry;d.matchSource=label;d.matchNote=note;
 d.selected={};d.explicitPicks={};d.manual={};d.inferred={};d.prefFamily='';d.inspiration=[];
}
function forgetMatch(){
 d.choice='';delete d.custom;delete d.matchSource;delete d.matchNote
}
let matchingController=null;
async function askForCards(force=false){
 if(!force&&d.choice)return showBrief();
 if(!smart()){
   const start=d,ticket=pending;
   
   if(ticket!==pending||d!==start||page!=='home')return;
   if(!force&&savedCards.length){
     const current=d,idea=d.idea,cat=d.cat;
     const hash=await fingerprint(idea,cat);
     if(ticket!==pending||d!==current||d.idea!==idea||d.cat!==cat||page!=='home')return;
     const hit=savedCards.find(x=>x.hash===hash);
     if(hit)setMatch(customTemplate(hit),'已保存的选图',hit)
   }
   return showBrief()
 }
 const idea=currentIdea(d),cat=d.cat,fallback=detect(idea,cat);

 switchPage();const ticket=pending;
 page='matching';document.body.dataset.page=page;
 const controller=new AbortController();matchingController=controller;
 app.innerHTML=`<section class="matching fade"><div class="matchOrb">${I('spark',35)}</div>
 <h2 role="status" class="aiInk busyInk">${force?'正在设计新的选图…':'正在梳理你的想法…'}</h2>
 <p>${esc(idea.slice(0,88))}${idea.length>88?'…':''}</p>
 <div class="matchProgress"></div>
 <small>${esc(modeName())} · ${force?'设计三组问题和配图':'核对原话，分清明确要求和可能的需求'}</small>
 <div>${btn('local-brief',force?'保留原来的选图':'先用本地模板','ghost')}${btn('revise','返回修改','textbutton')}</div></section>`;
 try{
  const hash=await fingerprint(idea,cat);
  
  if(ticket!==pending)return;
  const hit=!force&&savedCards.find(x=>x.hash===hash);
  if(hit){
   setMatch(customTemplate(hit),'已保存的选图',hit,'已复用保存的选图，本次匹配未调用 AI。');return showBrief()
  }
  const catalog=allTemplates().filter(t=>(cat==='auto'||t.cat===cat)&&t.id!=='general').map(({id,title})=>({id,title}));
  const body={idea,cat,catalog,forceCustom:force,analyze:!force};
  const r=await modelRequest('/api/match',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:joinedSignals([controller.signal,timedSignal(95000)])},ticket);
  const answer=await r.json();
  if(ticket!==pending)return;
  if(!r.ok)throw Object.assign(Error(),{status:r.status});
  const {analysis,...spec}=answer;
  if(!force&&Array.isArray(analysis)&&analysis.length)reviewIdea(d,fallback,analysis);
  if(!force&&['paper-reading','paper-writing'].includes(fallback.id)&&['paper-reading','paper-writing'].includes(spec.id)&&/写一篇论文|分析这篇论文|精读这篇论文/.test(idea))spec.id=fallback.id;
  const match=!force&&catalog.find(t=>t.id===spec.id);
  if(match){
    const t=allTemplates().find(t=>t.id===match.id);
    setMatch(t,'AI 匹配',cardEntry(t.id)||null)
  }else{
    const entry={id:'ai-'+crypto.randomUUID(),hash,spec};
    const t=customTemplate(entry);
    if(!t||(cat!=='auto'&&t.cat!==cat))throw Error();
    // Persist the validated labels and drawing vocabulary only.
    entry.spec={id:'new',title:t.title,cat:t.cat,role:t.role,method:t.method,deliver:t.deliver,checks:t.checks,
     groups:t.groups.map(([key,...options],r)=>[key,t.questions[r],...options.map((label,j)=>{
      const {subject,accent,palette,layout}=t.scenes[r][j];
      return [label,subject,accent,palette,layout]
     })])};
    const note=prefs.history?await storeCard(entry):'自动记录已关闭，这组选图只用于当前创作。';
    if(ticket===pending)setMatch(t,'AI 新选图',entry,note)
  }
 }catch(error){
  if(ticket!==pending)return;
  const why=error.status===401?(isLocal?'请在本机重新连接 ChatGPT 套餐。':'请检查 API Key 和项目权限。'):error.status===429?'模型额度不足或请求过于频繁。':'';
  d.matchNote=why+(force?'这次没能生成新的选图，已保留原来的内容。':'AI 匹配暂时不可用，已采用本地模板。可点「更换模板」手动选择。')
 }finally{if(matchingController===controller)matchingController=null}
 if(ticket===pending){showBrief();}
}
function taskName(t){
 return '<span>'+esc(t.id==='trip-planning'?'旅行规划':t.id.startsWith('paper-')||t.id==='presentation'||t.groups?t.title:names[t.cat])+'</span>'
}
function showBrief(){
 if(!d.idea.trim())return openPanel('examples');
 startMode='inspire';
 switchPage();syncSelected();
 page='brief';document.body.dataset.page=page;
 app.innerHTML=briefPage(d,tNow(),smart()).replace('<div id="reviewSpace">',()=>'<div class="briefTools">'+modelBar()+btn('with-picks','带着选择切换模式'+I('down',14),'textbutton','aria-expanded="false" aria-controls="briefDock"')+'</div><div id="briefDock" hidden>'+modeDock(startMode)+'</div>'+referencePanel()+'<div id="reviewSpace">');
 mountReview();
 if(d.custom&&!cardEntry(d.custom.id))$('.matchInfo').insertAdjacentHTML('beforeend',btn('save-card','保存选图','textbutton'));
 showConnection();
 $('#conflict').textContent=conflict(d);
 offerGuide()
}
function refreshChoices(){
 if(page!=='studio')return;
 const t=tNow();syncSelected();
 $('#choices').innerHTML=studioOptions(t);
 $('[data-action=category]').innerHTML=I(t.cat,16)+(d.cat==='auto'?'识别为':'')+taskName(t)+I('down',14);
 dirty()
}
function updateChoiceState(){
 notice.classList.remove('visible');
 all('[data-action=option]',document).forEach(b=>b.setAttribute('aria-pressed',String(values(d.selected[b.dataset.key]).includes(b.dataset.v))));
  refreshGroupButtons(d);refreshPreview(d,tNow());dirty();
 if($('#reviewSpace')&&editRow<0)drawReview()
}
function chooseOption(key,v,manual=true){
 if(!options(tNow()).some(row=>row[0]===key&&row.includes(v)))return;
  setChoice(d,key,v);
 if(prefs.remember&&!d.pauseMemory){
   d.explicitPicks??={};
   const choices=new Set(d.explicitPicks[key]||[]);
   if(manual&&values(d.selected[key]).includes(v))choices.add(v);else choices.delete(v);
   d.explicitPicks[key]=[...choices]
 }
 updateChoiceState()
}
function autoPick(key){
 const row=options(tNow()).find(r=>r[0]===key);
 if(!row)return;
 const picked=suggestion(row,d).find(v=>!conflict({...d,selected:{...d.selected,[key]:v}}));
 if(picked){
   chooseOption(key,picked,false);
   toast('试试「'+picked+'」，点图片可以取消。')
 }else{
   toast(values(d.selected[key]).length?'已保留当前选择。':'暂时没有合适的推荐。')
 }
}
function sampleBrief(n){
 const sample=starters[n];
 if(!sample)return;
 d={...clone(defaults),style:d.style,idea:sample[1]};showBrief()
}
function lockText(k,value,origin='manual'){setOrigin(d,k,origin);d.sections[k]=value;d.locked[k]=true;record()}
function go(){
 if(!d.idea.trim()){toast(d.mode==='polish'?'请先粘贴要优化的提示词。':startMode==='quick'?'先写下任务，也可以试填一个示例。':'先写下一点想法，或选择「给我惊喜」。');$('#idea').focus();return}
 if(page==='home'&&startMode!=='quick'&&d.mode!=='polish')return askForCards();
 generate();
}
async function generate(trigger=''){
 clearTimeout(editTimer);
 if(editRow>=0)return toast('请先确认或取消正在编辑的内容。');
 cancelReview();
 reviewIdea(d,tNow());
 syncSelected();
 if(d.locked.goal&&d.lastGoal&&d.lastGoal!==goalSignature()){
   toast('目标已锁定。请先解锁「目标」，以应用新的要求。');return
 }
 if(!d.idea.trim()){toast('请输入你的想法');$('#idea')?.focus();return}
 if(conflict(d)){toast(conflict(d));return}
 if(Object.keys(fields).every(k=>d.locked[k])){toast('所有段落已锁定，请先解锁要调整的部分。');return}
 const fromHome=page!=='studio';
 const ticket=++pending;
 const tpl=tNow(),prev=clone(d.sections),modelAtStart=modelName();
 const revision=trigger==='improve'?revisionPlan(d,tpl):null;
 if(revision&&d.dirty){toast('你还有未应用的调整。请先点「应用调整」，再给新结果反馈。');return}
 if(revision&&!revision.ids.length)return toast('请先选择要改进的问题，并解锁对应段落。');
 if(d.id&&!d.dirty&&!revision)d.pass++;
 let out=build(d,tpl),source='本地模板',issue='',generated=false;
 if(d.basis){
   const basis=d.basis;
   const directions=(d.inspiration||[]).map(p=>p.title+' · '+p.guide);
   out={...basis,goal:[basis.goal,basis.goal?.trim()===currentIdea(d).trim()?'':'本次任务以此为准，'+currentIdea(d),constraints(d)].filter(Boolean).join('\n'),
     method:[basis.method,...directions].filter(Boolean).join('\n')};
   source='本地调整'
 }
 if(d.reference)out.method+='\n\n'+d.reference;
 if(revision){out=revision.draft;source='本地调整'}
 if(smart()){
  const button=$('[data-action="'+trigger+'"]')||$('[data-action=go]')||$('[data-action=apply]');
  const controls=all('button:not(:disabled),textarea:not(:disabled),input:not(:disabled)',app);controls.forEach(c=>c.disabled=true);
  if(button)button.innerHTML='<i class="loading"></i><span class="aiInk busyInk">生成中</span><span class="seconds"></span>';
  const started=Date.now();
  const progress=setInterval(()=>{
   if(button&&pending===ticket){
    const secs=Math.floor((Date.now()-started)/1000);
    const seconds=$('.seconds',button);if(seconds)seconds.textContent=secs+'s';
   }
  },1000);
  try{
    const fixed=Object.keys(fields).filter(k=>d.locked[k]).map(k=>fields[k]+'已确认：'+prev[k]).join('\n');
    const resp=await modelRequest('/api/refine',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idea:currentIdea(d),category:names[tpl.cat],style:styleRequest(),constraints:[revision?.hint,targetHint(targetId),constraints(d),fixed,d.reference].filter(Boolean).join('\n').slice(0,6000),draft:revision?prev:out,selected:d.inspiration||[]}),signal:timedSignal(115000)},ticket);
    const result=await resp.json();
    if(!resp.ok||!result.sections)throw Error(result.error||'暂时无法连接模型');
    out=result.sections;source=modelAtStart;generated=true;
  }catch(e){issue=(e.name==='TimeoutError'?'模型响应超时':cleanError(e.message))+'，已保留本地结果。'}
  finally{clearInterval(progress);controls.forEach(c=>c.disabled=false)}
 }
 if(ticket!==pending)return;
 if(revision){
   const changed=revision.ids.filter(id=>{
     const k=corrections[id].part;
     return typeof out[k]==='string'&&out[k].trim()&&out[k]!==prev[k]
   });
   if(!changed.length){results();return toast(issue||'这一版没有变化。可更换问题或编辑原文。')}
   const selected=changed.map(id=>corrections[id].part);
   out={...prev,...Object.fromEntries(selected.map(k=>[k,out[k]]))};
   for(const k of selected){
     const keepsAI=!generated&&k!=='goal'&&sectionOrigin(d,k)==='ai'&&prev[k]&&out[k].includes(prev[k]);
     setOrigin(d,k,generated||keepsAI?'ai':'template')
   }
   d.improved=changed
 }else{
   for(const k in fields)if(d.locked[k])out[k]=prev[k];
   delete d.improved
 }
 if(!revision&&d.basis&&!generated){
    for(const k in fields)if(!d.locked[k]&&prev[k]!==out[k])setOrigin(d,k,'template')
 }else if(!revision)recordOrigins(d,generated);
 const oldId=d.id;
 prior=lastResult?.id===oldId?clone(lastResult):null;
 d.parentId=oldId||null;
 d.lastGoal=goalSignature();d.sections=out;d.source=source;d.usedTitle=revision?d.usedTitle:d.inspiration?.[0]?.title||(d.basis&&d.usedTitle)||tpl.title;d.dirty=false;d.id=crypto.randomUUID();d.feedback=0;d.reasons=[];d.flow=startMode;d.noSave=false;
 if(!revision)learnPicks(tpl);
 record();workspace(fromHome);
 if(mode==='handoff'&&!issue){openHandoff(true);return}
 if(revision&&!tour.open)$('#resultTools')?.scrollIntoView({block:'nearest'});
 if(issue){
  if(tour.open)tour.addEventListener('close',()=>toast(issue),{once:true});
  else toast(issue)
 }
 if(innerWidth<=850&&!tour.open)requestAnimationFrame(()=>{
  if(page==='studio'&&!tour.open&&!modal.open)$('.result').scrollIntoView({block:'start',behavior:prefs.anim?'smooth':'instant'})
 })
}
async function copy(chat,s=finalText(d.sections),success='提示词已复制'){
 if(!s)return toast('请先填写要复制的内容');
 if(chat&&navigator.share){try{await navigator.share({text:s});return}catch(e){if(e.name==="AbortError")return;}}
 let ok=false;
 try{await navigator.clipboard.writeText(s);ok=true}catch{
  const box=document.createElement('textarea');box.value=s;box.style.cssText='position:fixed;left:0;top:0;opacity:0';
  document.body.append(box);box.select();try{ok=document.execCommand('copy')}catch{}box.remove()
 }
 if(!ok){
  modal.innerHTML=`<div class="modalHead"><h2 id="dialogTitle">手动复制</h2>${mini('close','close','关闭')}</div><textarea class="manual" readonly>${esc(s)}</textarea>`;
  presentModal();$('textarea',modal).select();return;
 }
 toast(success)
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='providerSearch'){providerQuery=el.value;drawProviders();return}
 if(el.id==='idea'){
  if((el.value!==d.idea||!el.value.trim())&&!(page==='studio'&&d.custom&&el.value.trim()))forgetMatch();
  if(el.value!==d.idea){
   cancelReview();delete d.review;delete d.workingIdea;
   if(page==='studio')$('#reviewSpace')?.replaceChildren()
  }
  d.idea=el.value;
  d.typedIdea=!!prefs.remember&&!d.pauseMemory&&d.mode==='new';
  if(page==='home')liveTimer=setTimeout(showLiveClues,310);
  if(page==='studio'){
    clearTimeout(editTimer);editTimer=setTimeout(()=>{refreshChoices();mountReview()},310)}
 }
 if(el.dataset.trip){notice.classList.remove('visible');d.trip[el.dataset.trip]=el.value;d.manualTrip[el.dataset.trip]=true;refreshPreview(d,tNow());dirty()}
 if(el.id==='idea-note'){notes=el.value;drawPlan()}
 if(el.id==='extra'){d.extra=el.value;dirty();refreshRecall()}
 if(el.dataset.part){fit(el);const wasLocked=d.locked[el.dataset.part];lockText(el.dataset.part,el.value);const preview=$('.exportPreview pre');if(preview)preview.textContent=finalText(d.sections);if(!wasLocked)toast('修改已锁定，重新生成时会保留。');const section=el.closest('.section');section.classList.add('locked');section.classList.remove('aiGenerated');const label=$('label',section);
   if(!$('.plainByline',label)||$('.plainByline',label).textContent!=='手动编辑'){
     label.innerHTML=fields[el.dataset.part]+sectionCredit(d,el.dataset.part);
     $('#resultCredit').innerHTML=resultCredit(d)
   }
   const b=$('button',section);b.innerHTML=I('lock',18);b.title='解锁'+fields[el.dataset.part];b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed','true')}
 if(el.dataset.pref&&el.dataset.pref!=='remember'){prefs[el.dataset.pref]=el.checked;save('prefs',prefs);personalize();if(!useMotion())stopMotion()}
});
document.addEventListener('keydown',e=>{
 if(e.target.id==='intentEdit'&&!e.isComposing&&(e.key==='Escape'||e.key==='Enter'&&!e.shiftKey)){
   e.preventDefault();return reviewAction(e.key==='Escape'?'cancel':'save',editRow)
 }
 if(e.key==='Enter'&&['keyBox','providerModel','providerWorkspace'].includes(e.target.id)&&!e.isComposing){e.preventDefault();return useKey()}
 if(e.key==='Escape'&&!modal.open){
  if(!menu.hidden){returnToControl();e.preventDefault()}
 }
 if(!menu.hidden&&menu.contains(e.target)&&['ArrowUp','ArrowDown','Home','End'].includes(e.key)){
  const options=all('.opt',menu),cur=options.indexOf(e.target);
  const idx=e.key==='Home'?0:e.key==='End'?options.length-1:(cur+(e.key==='ArrowUp'?-1:1)+options.length)%options.length;
  options[idx].focus({preventScroll:true});options[idx].scrollIntoView({block:'nearest'});e.preventDefault()
 }
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.target.id==='idea'){e.preventDefault();go()}
});
modal.addEventListener('close',()=>{
 if(modal.open)return;
 dismissing=null;popAnimations.get(modal)?.cancel();
 if(panel==='consent'){
   if(typeof consent!=='boolean')chooseMemory(false);
   applyProfile();releaseConsent?.();releaseConsent=null;return
 }
 if(panel==='gallery')modal.replaceChildren();
 if(panel==='connection'||(panel==='limits'&&entering)){
  cancelKeyTest();
  $('#keyBox')?.remove();
  if(entering){
    skipHomeTour=true;entering=false;save('mode',mode);
    askedTarget=true
  }
 }
 if(firstTarget){firstTarget=false;askedTarget=true}
 restoreFeatureConnection();offerGuide()
});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismissModal()}});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');
 if(!e.target.closest('#menu')&&b!==menuOwner)closeMenu();
 if(!b||b.disabled)return;
 const {action,id,key,v,k}=b.dataset;
 if(action?.startsWith('ir-'))return reviewAction(action.slice(3),+v);
 if(action==='new'&&modal.open)modal.close();
 switch(action){
  case 'share-choices':{
   const state=featureStates[page];state.omitPrefs=!state.omitPrefs;return showFeature(page)
 }
 case 'remove-reference':delete d.reference;b.closest('details')?.remove();return dirty();
 case 'drop-basis':delete d.basis;b.closest('.basisNote')?.remove();return dirty();
 case 'with-picks':{
   const dock=$('#briefDock');dock.hidden=!dock.hidden;b.setAttribute('aria-expanded',String(!dock.hidden));return
 }
 case 'work-mode':return beginWork(v);
 case 'transfer':return beginWork(v,{prompt:v==='fusion'?sectionsText(d.sections):finalText(d.sections),idea:currentIdea(d)});
 case 'test-pair':{
   const prev=previousVersion();if(!prev)return toast('上一版不可用。');
   const criteria=reasons(d.improved).map(k=>corrections[k].hint).join(' ');
   return beginWork('lab',{pair:{a:finalText(prev.sections),b:finalText(d.sections),criteria:'使用同一测试材料，比较完成度与准确性。重点检查以下改动的实际效果。'+criteria}})
 }
 case 'toggle-trial':{
   const state=featureStates.lab;
   state.trialOpen=!state.trialOpen;
   return showFeature('lab')
 }
 case 'feature-back':{
   switchPage();
   if(d.id)return workspace(true);
   if(originPage==='brief')return showBrief();
   return home()
 }
 case 'target':case 'memory':return openPanel(action);
 case 'target-option':
   candidate=v;all('.targetOption',modal).forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.v===v)));return;
 case 'set-target':return applyTarget(v);
 case 'consent':chooseMemory(v==='on');modal.close();return;
 case 'pause-memory':
   d.pauseMemory=!d.pauseMemory;applyProfile();return;
 case 'save-memory':return setMemoryOptions();
 case 'remove-memory':
   memory.splice(+v,1);if(!save('memory',memory))toast('删除只在本页面生效，请检查本机存储。');
   b.closest('div').remove();if(!memory.length)$('.learned').innerHTML='<p>还没有记录。</p>';applyProfile();return;
 case 'clear-memory':
   if(b.dataset.confirm!=='yes'){b.textContent='确认清空';b.dataset.confirm='yes';return}
   memory=[];d.explicitPicks={};delete d.typedIdea;
   if(!save('memory',[])||!save('preference',''))toast('清空只在本页面生效，请检查本机存储。');
   setMemoryOptions();return;
 case 'dismiss-hint':return dismissIdleHint();
 case 'guide':case 'tour':
   if(hintBox.contains(b))dismissIdleHint();
   return startTour();
 case 'close-menu':return returnToControl();
 case 'style':case 'category':return choose(b,action);
 case 'pick':
  if(key==='style'){
   const next=+b.dataset.value;
   if(next!==d.style){
    d.style=next;menuOwner.innerHTML=styleFace();
    menuOwner.setAttribute('aria-label','创意程度，当前为'+styles[d.style]);
    if(page==='studio')dirty()
   }
   return returnToControl()
  }
  d.cat=b.dataset.value;forgetMatch();d.selected={};d.explicitPicks={};d.manual={};if(d.inspirationCat!==tNow().cat)d.inspiration=[];
  closeMenu();if(page==='home')home(true);else{dirty();workspace()}break;
 case 'all-choices':{
   const row=options(tNow()).find(o=>o[0]===key);
   if(row){if(d.explicitPicks)delete d.explicitPicks[key];setAllChoices(d,row);updateChoiceState()}return
 }
 case 'magnify':return enlarge(key);
 case 'quick-example':{
   const sample=quickExamples[+v];if(!sample)return;
   if(d.idea.trim()&&!quickExamples.some(row=>row[1]===d.idea)&&b.dataset.confirm!=='yes'){
     b.dataset.confirm='yes';b.textContent='确认替换';return
   }
   d={...clone(defaults),style:d.style,idea:sample[1]};home(true);return
 }
 case 'sample':return sampleBrief(+v);
 case 'revise':switchPage();return home(true);
 case 'local-brief':return showBrief();
 case 'rematch':return openPanel('rematch');
 case 'customize':return askForCards(true);
 case 'save-card':if(d.custom)return saveCurrent(b);return;
 case 'remove-card':{
  if(b.dataset.confirm!=='yes'){b.dataset.confirm='yes';b.title='确认移除';b.setAttribute('aria-label',b.title);b.innerHTML=I('check',17)+(b.classList.contains('fdRemove')?'确认移除':'');return}
  return removeCard(id,b)
 }
 case 'directions':return startExplore();
 case 'skip-ideas':{
   const before=startMode;startMode='quick';
   await generate('skip-ideas');
   if(page==='brief')startMode=before;return
 }
 case 'clear-prefs':{
  d.selected={};d.pauseMemory=!!prefs.remember&&learnedFor({...d,manual:{},selected:{},extra:'',pauseMemory:false}).length>0;d.explicitPicks={};d.inferred={};d.manual={};d.manualTrip={};d.trip={};d.extra='';return showBrief()
 }
 case 'go':return !d.idea.trim()&&d.mode!=='polish'&&startMode!=='quick'?openPanel('examples'):go();
 case 'explore':return startExplore();
 case 'back':return exitExplore();
 case 'again':round++;return loadIdeas();
 case 'all-ideas':{
   if(loading)return;
   picks=picks.length===choices.length?[]:[...picks,...choices.filter(c=>!picks.includes(c))];
   updatePicks();return
 }
 case 'concept':{
  const item=choices[+v];if(picks.includes(item))picks=picks.filter(c=>c!==item);else picks.push(item);
  updatePicks();return
 }
 case 'extra-toggle':{
  const note=$('#idea-note');note.hidden=!note.hidden;b.setAttribute('aria-expanded',String(!note.hidden));if(!note.hidden)note.focus();return
 }
 case 'copy-plan':if(picks.length)await copy(false,planText(),'创意简报已复制');return;
 case 'lead':{
   if(!loading&&picks[+v]){picks.unshift(...picks.splice(+v,1));updatePicks()}
   return
 }
 case 'skip':return exitExplore();
 case 'mix':return finishExplore();
 case 'limits':return openPanel('limits');
 case 'api-how':if(!isLocal)return apiGuide();return;
 case 'pc-back':return goLocal();
 case 'probe-local':return probeLocal();
 case 'launch-pc':return launchPc(false);
 case 'launch-with':return launchPc(true);
 case 'view-parcel':return viewParcel(false);
 case 'return-parcel':return viewParcel(true);
 case 'confirm-receive':return finishParcel(false);
 case 'confirm-send':return finishParcel(true);
 case 'skip-parcel':inbox=null;return showParcel();
 case 'local-check':if(isLocal){planRequested=true;await updateStatus();if(!engine.available)toast('暂未连接。请在登录页完成验证。')}return;
 case 'vision-providers':
   if(isLocal)return openPanel('connection');
   openPanel('connection');providerQuery='';providerGroup='可传图';return showApiCatalog();
 case 'connection':{
   openPanel(action);
   
   return
 }
 case 'mode':return configMode(v);
 case 'api-back':cancelKeyTest();return openPanel('connection');
 case 'api-catalog':return showApiCatalog();
 case 'api-refresh':return updateStatus().then(()=>{if(modal.open&&modal.dataset.panel==='providers')showApiCatalog(true)});
 case 'api-group':providerGroup=v;return drawProviders();
 case 'api-reset':providerQuery='';providerGroup='全部';$('#providerSearch').value='';return drawProviders();
 case 'provider':return showProvider(v);
 case 'api-default':$('#providerModel').value=byProvider(v)?.model||'';return;
 case 'use-key':return useKey();
 case 'forget-key':confirmMode('offline');return toast('本页密钥已清除，已切换为无 AI。');
 case 'pocket-install':case 'pocket-share':return pocketDialog(action);
 case 'pocket-copy-link':return copy(false,'https://playerc0419.github.io/forma/','已复制 Forma 网址');
 case 'pocket-system-share':return pocketShare();
 case 'reconnect-quick':return showProvider(v);
 case 'handoff-prompt':return openHandoff(true);
 case 'handoff-execute':return openHandoff(false);
 case 'relay-copy':return copyRelay(false);
 case 'relay-open':return copyRelay(true);
 case 'relay-import':return importReply();
 case 'relay-back':return modal.close();
 case 'quick-disconnect':confirmMode('offline');return toast('密钥已从本页清除');
 case 'apply':return generate('apply');
 case 'apply-top':return generate('apply-top');
 case 'compare':return openPanel(action);
 case 'keep-section':{
   const prev=previousVersion();if(!prev||!fields[k])return;
   const top=$('#panelBody').scrollTop;
   lockText(k,prev.sections[k],sectionOrigin(prev,k));results();compareVersions();$('#panelBody').scrollTop=top;return
 }
 case 'previous':{
  const prev=previousVersion();if(!prev)return;
  switchPage();d=clone(prev);startMode=d.flow||'inspire';prior=null;lastResult=clone(d);workspace(true);return
 }
 case 'adjust':return $('.side').scrollIntoView({block:'start',behavior:prefs.anim?'smooth':'instant'});
 case 'switch':return changeHomeMode(startMode,d.mode==='new'?'polish':'new');
 case 'history':case 'settings':case 'examples':return openPanel(action);
 case 'shuffle':return shuffle();
 case 'shuffle-ideas':return results();
 case 'surprise':{
  const rand=randomize();
  if(d.idea.trim()){d.style=3;return startExplore()}
  if(d.cat==='auto'){
   const prompts=['我想做点有意思的东西','给只在清晨营业的咖啡店做个网站','想画一座建在云层上的未来城市','帮我做一个让人记住我的个人作品集网站','写一个以一把没人认领的钥匙开头的故事'];
   const remaining=prompts.filter(s=>s!==lastSurprise);
   lastSurprise=remaining[Math.floor(Math.random()*remaining.length)];
   d.idea=lastSurprise;d.style=3;d.choice=vague(d.idea)?'ideation':'';return startExplore()
  }
  return take(rand.find(t=>d.cat==='auto'||t.cat===d.cat));
 }
 case 'take':return take(allTemplates().find(t=>t.id===id));
 case 'filter':filter=v;items();break;
 case 'close':return dismissModal();
 case 'restore':switchPage();d=clone(records.find(r=>r.id===id));startMode=d.flow||'inspire';prior=null;lastResult=clone(d);workspace(true);break;
 case 'delete':{
   if(b.dataset.confirm!=='yes'){b.dataset.confirm='yes';b.classList.add('warning');b.innerHTML=I('check',18);b.title='确认删除';b.setAttribute('aria-label','确认删除');return}
   records=records.filter(r=>r.id!==id);save('records',records);if(d.id===id)d.noSave=true;if(prior?.id===id)prior=null;if(d.parentId===id)$('[data-action=compare]')?.remove();items();break;
 }
 case 'fav':{const it=records.find(r=>r.id===id);it.fav=!it.fav;save('records',records);items();break}
 case 'option':return chooseOption(key,v);
 case 'unsure':return autoPick(key);
 case 'lock':d.locked[k]=!d.locked[k];record();results();toast(d.locked[k]?'已锁定，重新生成时保留。':'已解锁，可重新生成。');break;
 case 'copy':case 'chat':return copy(action==='chat');
 case 'rate':case 'reason':return changeFeedback(action,v);
 case 'improve':return generate('improve');
 case 'new':return reset()
 }
});
$('.brand').onclick=reset;
all('[data-i]').forEach(a=>a.outerHTML=I(a.dataset.i,20));
document.addEventListener('focusin',e=>{if(!menu.hidden&&!menu.contains(e.target)&&e.target!==menuOwner)closeMenu()});
window.addEventListener('resize',()=>{closeMenu();all('[data-part]').forEach(fit);positionTour()});
window.addEventListener('scroll',()=>{if(!menu.hidden)closeMenu()},{passive:true});
// Animate the actual header button. Its natural layout is the last frame, even on mobile.
async function arrive(){
 const body=document.body,brand=$('.brand'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const enabled=prefs.anim&&!motion.matches&&!location.hash&&!document.hidden&&brand.animate;
 body.classList.remove('arriving');
 if(!enabled)return;
 const animations=[],events=new AbortController();
 const skip=document.createElement('button');
 skip.id='skipIntro';skip.type='button';skip.setAttribute('aria-label','跳过开场动画');
 const end=()=>{for(const a of animations)a.cancel()};
 const play=(el,frames,duration,delay,easing='cubic-bezier(.17,.81,.27,1)')=>{
   const anim=el.animate(frames,{duration,delay,easing,fill:'backwards'});
   animations.push(anim)
 };
 try{
   $('.home',app)?.classList.remove('fade');
   document.body.append(skip);body.classList.add('opening');
   const r=brand.getBoundingClientRect(),x=innerWidth/2-r.x-r.width/2,y=innerHeight*.46-r.y-r.height/2;
   const size=Math.min(2.25,innerWidth*.58/r.width);
   const at=(x,y,k)=>'translate3d('+x+'px,'+y+'px,0) scale('+k+')';
   play(brand,[{transform:at(x,y,size)},{transform:at(0,0,1)}],605,445,'cubic-bezier(.52,.015,.23,1)');
   all('.brand path').forEach((p,i)=>play(p,[
     {opacity:0,transform:'translate(-8px,7px) rotate(11deg) scale(.12,.46)'},
     {opacity:1,transform:'translate(1px,-.5px) rotate(-2deg) scale(1.04,1)',offset:.74},
     {opacity:1,transform:'none'}
   ],335,35+i*53,'cubic-bezier(.22,.61,.32,1)'));
   play($('.brand span'),[{opacity:0,transform:'translate3d(-8px,0,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],255,138);
   play($('#silk'),[{opacity:0},{opacity:.91}],550,500);
   play(app,[{opacity:0,transform:'translate3d(0,10px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],395,655);
   play($('.mast nav'),[{opacity:0},{opacity:1}],246,804);
   for(const name of ['click','keydown','resize','pagehide','wheel','touchmove'])window.addEventListener(name,end,{once:true,signal:events.signal,passive:true});
   motion.addEventListener('change',end,{signal:events.signal});
   await Promise.allSettled(animations.map(a=>a.finished))
 }finally{
   events.abort();end();skip.remove();body.classList.remove('opening')
 }
}
function timedSignal(ms){
 if(AbortSignal.timeout)return AbortSignal.timeout(ms);
 const c=new AbortController();setTimeout(()=>c.abort(new DOMException('超时','TimeoutError')),ms);return c.signal
}
function joinedSignals(inputs){
 if(AbortSignal.any)return AbortSignal.any(inputs);
 const c=new AbortController();
 for(const s of inputs){
   if(s.aborted){c.abort(s.reason);break}
   s.addEventListener('abort',()=>c.abort(s.reason),{once:true,signal:c.signal})
 }
 return c.signal
}
function connectionChoices(row){
 if(isLocal)return localChoices(row);
 const prev=byProvider(storage('lastProvider',''));
 const resume=smart()?btn('quick-disconnect','断开并清除密钥','textbutton disconnectNow'):
   prev?btn('reconnect-quick',apiBadge(prev)+'重新连接 '+esc(prev.name),'resumeKey','data-v="'+esc(prev.id)+'"'):'';
 return '<p class="modeHint">可以随时切换，当前草稿会保留。</p><div class="modeList">'+
  row('companion','spark','本机 ChatGPT 登录<em class="apiTotal">免 API Key</em>','用自己的套餐生成和改写。Windows 首次双击打开，之后可从网页启动。',false)+
  row('api','tune',smart()?esc(providerName())+' · 已连接':'API Key · 网页生成',smart()?esc(apiName())+'。点此切换平台或模型。':'按平台获取密钥，手机也能用。支持 OpenAI、Claude、Gemini、DeepSeek 等，费用另计。',smart())+
  resume+
  row('offline','library','用本地模板','无需账号，直接选图、生成和编辑。',!smart()&&mode!=='handoff')+
  '</div>'+btn('api-how','如何获取 API Key？查看官方文档','textbutton pcHelp')+'<p class="modeFine">本机登录需要你在 OpenAI 页面授权。'+limitsLink()+'</p>'
}
function handoffTools(){
 return '<details class="pcInlineHelp"><summary>手动导入或导出</summary><div class="relayTools">'+btn('handoff-prompt','复制任务与导入回复','relayTool')+btn('handoff-execute','复制到 ChatGPT 运行','relayTool')+'</div></details>'
}
function openHandoff(improve){
 if(!d.id||!d.sections)return toast('先生成一份提示词。');
 if(tour.open)finishTour();
 closeMenu();panel='relay';modal.dataset.panel='relay';
 const task=improve?composeHandoff({idea:currentIdea(d),sections:d.sections,locked:d.locked||{},context:[constraints(d),targetHint(targetId)].filter(Boolean).join('\n'),style:styleRequest()}):finalText(d.sections);
 modal.innerHTML='<div class="modalHead"><h2 id="dialogTitle">'+(improve?'用 ChatGPT 优化提示词':'在 ChatGPT 运行提示词')+'</h2>'+mini('close','close','关闭')+'</div><div id="panelBody">'+
 '<div class="relayIntro">'+I('spark',20)+'<div><strong>使用你自己的 ChatGPT</strong><p>复制后，在 ChatGPT 里粘贴并发送。'+(improve?'任务已包含初稿和分段要求。':'这会让 ChatGPT 按提示词直接完成任务。')+'</p></div></div>'+
 '<details class="relayPreview"><summary>检查要复制的内容</summary><textarea id="relayTask" rows="6" aria-label="要复制的任务" spellcheck="false"></textarea></details>'+
 '<div class="relayActions">'+btn('relay-open',I('copy',16)+'复制并打开 ChatGPT','primary')+btn('relay-copy','仅复制','ghost')+'</div>'+
 '<p id="relayState" role="status">只复制到剪贴板，不会自动发送。<a rel="noopener noreferrer" target="_blank" href="https://chatgpt.com/">单独打开 ChatGPT</a></p>'+
 (improve?'<div class="relayReceive"><label for="relayReply">带回 ChatGPT 的回复</label>'+
 '<textarea id="relayReply" rows="3" placeholder="在这里粘贴完整回复，自动识别角色、目标等五个部分" autocomplete="off" maxlength="36001"></textarea>'+
 '<div class="relayLine" role="status" id="relayCheck">导入会生成新版本，保留锁定段落。</div>'+
 '<div class="relayActions">'+btn('relay-back','保留当前稿','ghost')+btn('relay-import','导入到工作台','primary','disabled')+'</div></div>':'')+'</div>';
 $('#relayTask').value=task;
 $('#relayReply')?.addEventListener('input',e=>{
   const v=e.target.value,parsed=parseHandoff(v);
   const ok=parsed&&v.trim()!==$('#relayTask').value.trim();
   $('[data-action=relay-import]',modal).disabled=!ok;
   $('#relayCheck').textContent=ok?'已识别 5 个段落，导入后可与上一版对比。':v.trim()?'请粘贴带有「角色、目标、执行方法、交付形式、验收标准」五个标题的回复。':'导入会生成新版本，保留锁定段落。';
 });
 presentModal()
}
async function copyRelay(launch){
 const box=$('#relayTask'),status=$('#relayState');if(!box||!box.value.trim())return;
 const text=box.value;
 try{
   if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(text);
   else{box.parentElement.open=true;box.focus();box.select();if(!document.execCommand('copy'))throw Error()}
   if(!box.isConnected||!modal.open)return;
   status.firstChild.textContent='已复制，请在 ChatGPT 中粘贴发送。若没有跳转，请点 ';
   if(launch)$('#relayState a').click()
 }catch{
   box.parentElement.open=true;box.focus();box.select();box.setSelectionRange(0,box.value.length);
   status.firstChild.textContent='剪贴板不可用。请手动复制上面的任务，再点 '
 }
}
function importReply(){
 const input=$('#relayReply'),sections=input&&parseHandoff(input.value);
 if(!sections||input.value.trim()===$('#relayTask').value.trim())return;
 const edited=Object.keys(fields).filter(k=>!d.locked[k]&&sections[k]!==d.sections[k]);
 if(!edited.length){$('#relayCheck').textContent='可修改的段落没有变化，原稿已保留。';return}
 prior=clone(d);
 for(const k of edited){d.sections[k]=sections[k];setOrigin(d,k,'ai')}
 d.parentId=prior.id;d.id=crypto.randomUUID();d.feedback=0;d.reasons=[];delete d.improved;
 d.basis=clone(d.sections);d.source='ChatGPT · 粘贴导入';
 d.dirty=prior.dirty;d.noSave=false;
 record();modal.close();workspace(false);
 toast('已导入 '+edited.length+' 个更新段落');
 requestAnimationFrame(()=>$('.result')?.scrollIntoView({block:'start'}))
}
window.addEventListener('pagehide',()=>{
 cancelKeyTest();
 if(sessionApi){sessionApi=null;mode='offline'}
});
window.addEventListener('pageshow',e=>{
 if(e.persisted){if(modal.open&&panel==='connection')modal.close();showConnection()}
});
function pocketTools(){
 if(isLocal)return '<div class="pocketTools"><a href="'+website+'" class="originalLink" target="_blank" rel="noopener noreferrer">打开网页版</a></div>';
 const icon='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-2M12 14V2m-4 4 4-4 4 4"/></svg>';
 return '<div class="pocketTools">'+(!window.navigator.standalone&&!window.matchMedia?.('(display-mode: standalone)').matches?btn('pocket-install',icon+'添加到主屏幕',''): '')+btn('pocket-share','<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="12" r="2.8"/><circle cx="18" cy="5" r="2.8"/><circle cx="18" cy="19" r="2.8"/><path d="M7.5 10.7l8-4.4m-8 7 8 4.4"/></svg>'+'分享 Forma','')+'<a class="originalLink" href="https://forma-pocket.wjciajackson.chatgpt.site/" target="_blank" rel="noopener noreferrer">原站</a></div>';
}
function pocketDialog(kind){
 cancelKeyTest();
 finishTour();closeMenu();panel=kind;modal.dataset.panel=kind;
 const share=kind==='pocket-share',url='https://playerc0419.github.io/forma/';
 const title=share?'分享 Forma':'添加到主屏幕';
 modal.innerHTML='<div class="modalHead"><h2 id="dialogTitle">'+title+'</h2>'+mini('close','close','关闭')+'</div><div id="panelBody">'+(share?
  '<div class="qrCard"><img src="./qr.svg" width="192" height="192" alt="用手机扫描，打开 Forma 口袋工作台"><strong>扫码打开 Forma</strong><p>仅分享工作台网址，不含你的输入、作品和偏好。</p></div><div class="phoneAux">'+btn('pocket-copy-link','复制网址','ghost')+(navigator.share?btn('pocket-system-share','系统分享','primary'):'')+'</div>':
  '<div class="phoneNote"><strong>在 iPhone 上使用 Safari</strong><ol><li>在 Safari 中打开这个网页。</li><li>点「分享」，选择「添加到主屏幕」。</li><li>如有「作为网页 App 打开」，保持开启，再点「添加」。</li></ol><p>如果找不到该项，在分享菜单底部点「编辑操作」。</p><p>安卓用户可用 Chrome 打开，点菜单中的「添加到主屏幕」或「安装应用」。</p></div><p class="phoneQuiet">历史和偏好保存在当前浏览器或主屏幕 App 内，两者可能分开保存。卸载或清理前请先复制要保留的作品。</p><div class="phoneAux">'+btn('pocket-copy-link','复制网址','ghost')+btn('close','知道了','primary')+'</div>')+'</div>';
 presentModal()
}
function pocketShare(){
 if(!navigator.share)return copy(false,'https://playerc0419.github.io/forma/','已复制 Forma 网址');
 navigator.share({title:'Forma · 口袋工作台',url:'https://playerc0419.github.io/forma/'}).catch(err=>{if(err.name!=='AbortError')toast('暂时无法分享，请点「复制网址」。')})
}

if(isLocal){
 document.title='Forma · 电脑伴侣';
 document.addEventListener('click',e=>{if(e.target.closest('[data-action="local-connect"]'))planRequested=true});
}
personalize();home();
const intro=arrive().catch(()=>document.body.classList.remove('arriving'));
// Consent precedes connection, target, tours and deep links, independently of network speed.
const welcome=intro.then(async()=>{
 if(typeof consent!=='boolean'){
   await new Promise(done=>{releaseConsent=done;openPanel('consent')})
 }
 trySample()
});
function trySample(){
 if(!isLocal&&(location.hash==='#companion'||(location.pathname.endsWith('/login.html')&&!location.hash))){history.replaceState(null,'',location.pathname.replace(/login\.html$/,'')+location.search);finishTour();openPanel('connection');goLocal();return}
 if(location.hash==='#guide'){
   history.replaceState(null,'',location.pathname+location.search);
   requestedGuide=true;offerGuide();return
 }
 const selected=location.hash.slice(1);
 if(workModes.some(([v])=>v===selected)){
   history.replaceState(null,'',location.pathname+location.search);
   return beginWork(selected)
 }
 if(location.hash==='#history'){
   history.replaceState(null,'',location.pathname+location.search);
   finishTour();openPanel('history');return
 }
 if(location.hash==='#travel'&&page==='home'&&!d.idea.trim()){history.replaceState(null,'',location.pathname+location.search);return sampleBrief(0)}
 if(location.hash!=='#coffee')return;
 history.replaceState(null,'',location.pathname+location.search);
 if(page!=='home'||d.idea.trim())return;
 d.idea='给一家只在清晨营业的咖啡店做个网站';startExplore(true)
}
window.addEventListener('hashchange',()=>{
 if(releaseConsent)return;
 if(location.hash==='#chatgpt'){
   history.replaceState(null,'',location.pathname+location.search);finishTour();openPanel('connection');return
 }
 if(location.hash==='#limits'){
   history.replaceState(null,'',location.pathname+location.search);
   finishTour();openPanel('limits');return
 }
 if(location.hash==='#api'){
   const next=location.hash.slice(1);
   history.replaceState(null,'',location.pathname+location.search);
   finishTour();openPanel('connection');configMode(next)
 }else trySample()
});
updateStatus();
window.addEventListener('focus',()=>{updateStatus();if(!isLocal&&modal.open&&modal.dataset.panel==='companion'&&$('#probeLocal')&&!$('#probeLocal').disabled)probeLocal('initial')});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateStatus()});

window.formaReady=true;
