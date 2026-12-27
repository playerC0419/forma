import {icon as I} from './icons.js';
import {sectionsText} from './engine.js';

const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=value=>typeof value==='string'?value.trim():'';
const limits={prompt:8000,output:8000,input:3000,criteria:1500};
const keys=['a','b'];
const sample={
 a:'根据素材，为一家独立书店写一则吸引人的活动预告。',
 b:'你是书店店员，给附近的读者写一则 80 字以内的朋友圈邀请。用一个细节开场，再说明时间、地点和参与方式。只用素材里的事实。',
 input:'晴窗书店，周六下午三点，带一本旧书换一本没读过的书。直接到店，免费参加。',
 criteria:'读者能否一眼看懂何时、去哪里、带什么？文案要亲切，80 字以内，不虚构活动细节。'
};
const defaultCriteria='回应任务，准确使用给定信息，满足格式与篇幅要求，交付内容可直接使用。';
const variant=()=>({prompt:'',output:'',stamp:null,score:0,error:''});
const validPrompt=(s,k)=>!!clean(s[k].prompt)&&s[k].prompt.length<=limits.prompt&&s.input.length<=limits.input;
const available=ctx=>!!(ctx.smart&&ctx.advanced);
const sameTask=(s,k,stamp)=>stamp&&stamp.prompt===s[k].prompt&&stamp.input===s.input;
const fresh=(s,k)=>!!(validPrompt(s,k)&&clean(s[k].output)&&sameTask(s,k,s[k].stamp));
const stats=text=>({length:[...text.replace(/\s/g,'')].length,lines:text.split(/\r?\n/).filter(line=>line.trim()).length});
const judgeBody=s=>{
 if(!fresh(s,'a')||s.criteria.length>limits.criteria)return null;
 const both=fresh(s,'b');
 if(s.a.output.length>limits.output||(both&&s.b.output.length>limits.output))return null;
 return {a:s.a.prompt,b:both?s.b.prompt:'',outputA:s.a.output,outputB:both?s.b.output:'',
         input:s.input,criteria:clean(s.criteria)||defaultCriteria};
};
const reviewKey=s=>JSON.stringify([s.target,s.prefs,judgeBody(s)]);
const reviewCurrent=s=>!!s.review&&s.review.key===reviewKey(s);
const stampFor=(s,k,model='',ms=0)=>({prompt:s[k].prompt,input:s.input,model,ms});
const label=k=>k.toUpperCase();
const errorText=err=>clean(err?.message)||'连接未完成，请稍后重试。';

// The state belongs only to the current lab session. Every mount invalidates older requests.
export function createLab(ctx,paint=()=>{}){
 // A revision comparison has its own in-page state. Keep the regular
 // experiment (including pasted outputs) intact, and never run on import.
 const freshExperiment=()=>({
  idea:ctx.idea||'',a:variant(),b:variant(),input:'',criteria:defaultCriteria,
  review:null,reviewError:'',attempts:0,busy:'',revision:0
 });
 const pair=ctx.seed?.pair;
 if(pair&&clean(pair.a)&&clean(pair.b)){
  const stamp=JSON.stringify([pair.a,pair.b,pair.criteria]);
  ctx.state.trialOpen=true;
  if(ctx.state.trial?.stamp!==stamp){
   const trial=ctx.state.trial=freshExperiment();
   trial.a.prompt=pair.a;trial.b.prompt=pair.b;
   trial.criteria=pair.criteria||defaultCriteria;trial.stamp=stamp
  }
 }
 const s=ctx.state.trialOpen&&ctx.state.trial?ctx.state.trial:ctx.state.experiment??=freshExperiment();
 const revision=++s.revision;
 const active=()=>s.revision===revision&&ctx.active();
 s.busy='';
 s.target=ctx.target||'';
 s.prefs=ctx.prefs||'';
 if(clean(ctx.seed?.prompt)){
  const prompt=ctx.seed.prompt,idea=ctx.seed.idea||ctx.idea||'';
  if(!clean(s.a.prompt)||s.a.prompt===prompt){
   s.idea=idea;
   s.a.prompt=prompt;
   s.a.error=s.reviewError='';
   s.incoming=null;
  }else if(s.b.prompt!==prompt){
   // Keep the existing experiment intact when returning from another mode.
   s.incoming={prompt,idea};
  }
 }
 function edit(field,value,k){
  if(s.busy)return;
  if(k){
   const v=s[k];
   v[field]=value;
   if(field==='output'){
    v.score=0;
    v.stamp=clean(value)?stampFor(s,k):null;
   }
   v.error='';
  }else{
   s[field]=value;
   if(field==='input')for(const key of keys)s[key].error='';
  }
  s.reviewError='';
  paint();
 }
 function score(k,n){
  if(!fresh(s,k)||s.busy)return;
  s[k].score=s[k].score===n?0:n;
  paint();
 }
 async function run(versions){
  if(s.busy||!available(ctx)||!active()||!versions.every(k=>validPrompt(s,k)))return;
  try{
   for(const k of versions){
    if(!active()||!available(ctx)||!validPrompt(s,k))break;
    const v=s[k],stamp=stampFor(s,k,ctx.model||'当前模型');
    const oldOutput=v.output;
    v.error=s.reviewError='';
    s.busy='正在运行 '+label(k);
    s.attempts++;
    paint();
    const start=Date.now();
    try{
     const data=await ctx.ask('run',{prompt:stamp.prompt,input:stamp.input});
     if(!active()||!sameTask(s,k,stamp)||v.output!==oldOutput)return;
     if(!clean(data?.output))throw Error('没有收到有效文本，请重试。');
     stamp.ms=Date.now()-start;
     Object.assign(v,{output:data.output,stamp,score:0});
    }catch(err){
     if(!active()||!sameTask(s,k,stamp))return;
     v.error=(v.output?'运行失败，已保留原结果。':'运行失败。')+errorText(err);
    }
   }
  }finally{
   if(s.revision===revision){s.busy='';if(active())paint();}
  }
 }
 async function judge(){
  const body=judgeBody(s);
  if(s.busy||!available(ctx)||!active()||!body)return;
  const key=reviewKey(s);
  const model=ctx.model||'当前模型';
  s.reviewError='';
  s.busy=body.b?'正在比较两版结果':'正在评估 A';
  s.attempts++;
  paint();
  try{
   const data=await ctx.ask('judge',body);
   if(!active()||key!==reviewKey(s))return;
   if(!clean(data?.verdict)||!clean(data?.optimized))throw Error('评估内容不完整，请重试。');
   s.review={key,model,both:!!body.b,verdict:data.verdict,
    findings:Array.isArray(data.findings)?data.findings.map(clean).filter(Boolean):[],
    optimized:data.optimized,original:data.optimized};
  }catch(err){
   if(active()&&key===reviewKey(s))
    s.reviewError=(s.review?'评估失败，已保留上次评估。':'评估失败。')+errorText(err);
  }finally{
   if(s.revision===revision){s.busy='';if(active())paint();}
  }
 }
 function adopt(){
  if(!reviewCurrent(s)||!clean(s.review.optimized)||s.review.optimized.length>limits.prompt)return;
  edit('prompt',s.review.optimized,'b');
 }
 function importPrompt(k){
  if(s.busy||!s.incoming)return;
  const {prompt,idea}=s.incoming;
  s.incoming=null;
  if(!k)return paint();
  s.idea=idea;
  edit('prompt',prompt,k);
 }
 return {s,edit,score,run,judge,adopt,importPrompt};
}

function summary(s,online){
 const a=fresh(s,'a'),b=fresh(s,'b');
 if(!a)return b?'再提供 A 的结果，就可以比较两版。':'运行提示词或粘贴实际结果后，在这里比较。';
 if(!b)return online?'已取得 A 的结果。你可以先评估 A，或补充 B 的结果做对照。':'已取得 A 的结果。再粘贴 B 的结果，即可对照字数和评分。';
 const diff=stats(s.a.output).length-stats(s.b.output).length;
 const lengths=diff===0?'两版字数相同。':`${diff>0?'A':'B'} 比 ${diff>0?'B':'A'} 多 ${Math.abs(diff)} 字。`;
 const scoreDiff=s.a.score-s.b.score;
 const scores=s.a.score&&s.b.score
  ?(scoreDiff===0?'你给了两版相同的分数。':`你给 ${scoreDiff>0?'A':'B'} 的评分高 ${Math.abs(scoreDiff)} 分。`)
  :'给两版打分，记录你更喜欢哪一版。';
 return lengths+scores;
}

const button=(action,text,cls='',key='',attrs='')=>`<button type="button" class="flBtn ${cls}" data-lab="${action}" ${key?'data-fl-key="'+key+'"':''} ${attrs}>${text}</button>`;
function modelAction(online,action,text,cls,key=''){
 return online?button(action,text,cls,key):button(action,I('lock',15)+text.replace(/ · [12] 次$/,''),cls,key,'disabled data-ai-locked aria-describedby="flAccess"')
}
function column(key,history,online){
 const id=label(key);
 return `<section class="flCard fl${id}" aria-labelledby="flTitle${id}">
  <div class="flRow">
   <h3 id="flTitle${id}"><span class="flLetter">${id}</span><label for="flPrompt${id}">提示词</label></h3>
   ${history.length?`<label class="flPicker">${I('history',15)} 从历史选择 ${I('down',14)}
    <select data-fl-key="${key}" aria-label="从历史选择提示词 ${id}">
    <option value="">从历史选择</option>${history.map((item,i)=>`<option value="${i}">${escapeHTML(item.title)}</option>`).join('')}</select></label>`:''}
  </div>
  <textarea id="flPrompt${id}" data-fl-field="prompt" data-fl-key="${key}" aria-label="提示词 ${id}" rows="5" maxlength="${limits.prompt}" placeholder="${key==='a'?'粘贴想测试的提示词，或直接在这里写。':'可选。换一种写法，看看结果有什么不同。'}"></textarea>
  <div class="flRow flActions">
   ${button('copyTest',I('copy',15)+'复制测试内容','flText',key,`aria-label="复制 ${id} 提示词和测试输入"`)}
   ${modelAction(online,'run','运行 '+id+' · 1 次','flRun',key)}
  </div>
  <div class="flError" id="flError${id}" role="alert"></div>
  <div class="flRow flOutputLabel">
   <label for="flOutput${id}">结果 ${id}</label><span class="flOrigin" id="flOrigin${id}"></span>
  </div>
  <textarea id="flOutput${id}" data-fl-field="output" data-fl-key="${key}" rows="6" maxlength="${limits.output}" placeholder="在这里查看运行结果，或粘贴外部模型的实际输出。"></textarea>
  <div class="flRow">
   <span class="flMeta" id="flStats${id}"></span>
   ${button('copyOutput',I('copy',15)+'复制结果','flText',key,`aria-label="复制结果 ${id}"`)}
  </div>
  <div class="flRow flVote">
   <div class="flStars" role="group" aria-label="为结果 ${id} 打分，再选一次取消">
    <span id="flRating${id}">评分</span>
    ${[1,2,3,4,5].map(n=>button('rate',I('star',18),'flStar',key,`data-fl-value="${n}" aria-pressed="false" aria-label="结果 ${id} 打 ${n} 分" title="${n} 分，再选一次取消"`)).join('')}
   </div>
   ${button('fuse','用 '+id+' 融合','flText',key)}
  </div>
 </section>`;
}

export function mountLab(host,ctx){
 const online=available(ctx);
 const history=(ctx.records||[]).map(r=>{
  const prompt=(ctx.format||sectionsText)(r.sections||{});
  return {prompt,title:(clean(r.idea)||prompt).slice(0,55)};
 }).filter(r=>r.prompt);
 const intro=online?'运行时只发送提示词和测试输入。评估时还会发送结果、标准、目标格式'+(ctx.prefs?'和沿用的要求':'')+'。'
  :ctx.smart?'当前连接不支持自动运行和评估。可粘贴外部结果，手动对照和打分。':
   '粘贴两版实际结果，就能手动对照和打分。自动运行和评估需要连接模型。';
 host.innerHTML=`<div class="formaLab">
  <div class="flRow">
   <div class="flMeta flContext">
    <span class="flBadge">${online?'运行模型 · '+escapeHTML(ctx.model||'当前模型'):'手动对照'}</span>
    ${ctx.target?'<span>目标格式 · '+escapeHTML(ctx.target)+'</span>':''}
    <span id="flRequests"></span>
   </div>
   ${button('sample','试试书店文案示例','flText')}
  </div>
  <p class="flHelp" id="flAccess">${intro}${online?'':' '+(ctx.connect?.()||'')}</p>
  <div class="flRow flIncoming" hidden>
   <div><strong>导入新提示词</strong><p class="flMeta" id="flIncomingText"></p></div>
   <div class="flGroup">
    ${button('import','填入 A','flRun','a')}
    ${button('import','填入 B','flRun','b')}
    ${button('import','忽略','flText')}
   </div>
  </div>
  <div class="flGrid">
   <div>
    <div class="flRow"><label for="flInput">共用测试输入 <small>选填</small></label>
     ${ctx.idea?button('idea','带入当前想法','flText'):''}</div>
    <textarea id="flInput" rows="3" data-fl-field="input" maxlength="${limits.input}" placeholder="两版都会收到相同的素材、问题或测试样例。"></textarea>
   </div>
   <div>
    <div class="flRow"><label for="flCriteria">评估标准</label>
     ${ctx.prefs&&!online?button('prefs','加入我的偏好','flText'):''}</div>
    <textarea id="flCriteria" rows="3" data-fl-field="criteria" maxlength="${limits.criteria}" placeholder="${defaultCriteria}"></textarea>
   </div>
  </div>
  <div class="flRow flPair">
   <div class="flMeta" id="flStatus" role="status"></div>
   ${modelAction(online,'both','运行两版 · 2 次','flPrimary')}
  </div>
  <div class="flGrid">${keys.map(k=>column(k,history,online)).join('')}</div>
  <section class="flReport" aria-labelledby="flCompare">
   <div class="flRow">
    <div><h3 id="flCompare">结果对照</h3><p id="flSummary"></p></div>
    ${modelAction(online,'judge','AI 评估与优化','flPrimary')}
   </div>
   <p class="flError" id="flJudgeError" role="alert"></p>
   <div id="flReview" hidden>
    <div class="flRow"><h3 class="aiInk">${I('spark',17)} AI 评估</h3><span class="flMeta" id="flBy"></span></div>
    <p class="flAlert" id="flWarning" hidden>实验内容或设置已变。以下是上次的评估，请重新评估后再使用。</p>
    <p id="flVerdict"></p>
    <ul id="flFindings"></ul>
    <div class="flRow"><label for="flOptimized">优化后的提示词</label><span class="flMeta" id="flEdited"></span></div>
    <textarea id="flOptimized" rows="6" maxlength="${limits.prompt}" data-fl-field="optimized"></textarea>
    <div class="flRow flActions">
     ${button('copyOptimized',I('copy',15)+'复制优化版','flText')}
     <div class="flGroup">
      ${button('fuseOptimized','送入融合','flRun')}
      ${button('adopt','填入 B 待测','flPrimary')}
     </div>
    </div>
   </div>
  </section>
 </div>`;
 const root=host.querySelector('.formaLab');
 const $=selector=>root.querySelector(selector);
 const all=selector=>root.querySelectorAll(selector);
 const action=(name,k='')=>$('[data-lab="'+name+'"]'+(k?'[data-fl-key="'+k+'"]':''));
 const show=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
 const update=(node,text)=>{if(node.value!==text)node.value=text;};
 const active=()=>ctx.active()&&host.contains(root);
 const {s,edit,score,run,judge,adopt,importPrompt}=createLab({...ctx,active},paint);
 let renderedReview;
 function paint(){
  const busy=!!s.busy;
  for(const node of all('textarea,select'))node.disabled=busy;
  for(const node of all('button'))node.disabled=busy;
  update($('#flInput'),s.input);
  update($('#flCriteria'),s.criteria);
  $('.flIncoming').hidden=!s.incoming;
  if(s.incoming)show($('#flIncomingText'),s.incoming.prompt);
  action('sample').hidden=!!(s.input||s.a.prompt||s.b.prompt||s.a.output||s.b.output||s.criteria!==defaultCriteria);
  show($('#flRequests'),s.attempts?'本次已请求 '+s.attempts+' 次':'');
  action('both').disabled=!online||busy||!keys.every(k=>validPrompt(s,k));
  const notices=[];
  if(s.input.length>limits.input)notices.push('请将测试输入缩至 3000 字以内。');
  if(s.criteria.length>limits.criteria)notices.push('请将评估标准缩至 1500 字以内。');
  for(const k of keys){
   const id=label(k),v=s[k],hasResult=!!clean(v.output),ok=fresh(s,k);
   const ready=validPrompt(s,k);
   update($('#flPrompt'+id),v.prompt);
   update($('#flOutput'+id),v.output);
   if(v.prompt.length>limits.prompt)notices.push('请将提示词 '+id+' 缩至 8000 字以内。');
   if(v.output.length>limits.output)notices.push('请将结果 '+id+' 缩至 8000 字以内再评估。');
   const origin=$('#flOrigin'+id);
   const details=v.stamp?.model?'AI 生成 · '+v.stamp.model+' · '+(v.stamp.ms/1000).toFixed(1)+' 秒':'手动输入';
   show(origin,hasResult?(ok?details:'条件已变 · 旧结果'):(clean(v.prompt)?'等待结果':'先填写提示词'));
   origin.classList.toggle('flAlert',hasResult&&!ok);
   origin.classList.toggle('aiInk',ok&&!!v.stamp?.model);
   if(hasResult&&!ok)notices.push('请重新运行 '+id+' 或替换旧结果。');
   $('#flOutput'+id).disabled=busy||(!hasResult&&!clean(v.prompt));
   const count=stats(v.output);
   show($('#flStats'+id),hasResult?count.length+' 字 · '+count.lines+' 个非空行':'字数不含空白');
   show($('#flError'+id),v.error);
   action('run',k).disabled=!online||busy||!ready;
   action('copyTest',k).disabled=busy||!clean(v.prompt);
   action('copyOutput',k).disabled=busy||!hasResult;
   action('fuse',k).disabled=busy||!clean(v.prompt);
   const rating=ok?v.score:0;
   show($('#flRating'+id),rating?rating+' 分':'评分');
   for(const star of all('[data-lab="rate"][data-fl-key="'+k+'"]')){
    const value=Number(star.dataset.flValue);
    star.disabled=busy||!ok;
    star.setAttribute('aria-pressed',String(rating===value));
    star.classList.toggle('flLit',rating>=value);
   }
  }
  const status=$('#flStatus');
  show(status,busy?s.busy+'…':notices.join('')||(online?'可以单独运行 A，也可以用同一输入依次运行 A、B。':'评分和统计在本机完成。'));
  status.classList.toggle('flAlert',!busy&&!!notices.length);
  show($('#flSummary'),summary(s,online));
  const body=judgeBody(s);
  action('judge').disabled=!online||busy||!body;
  if(online)show(action('judge'),body?.b?'对比并优化 · 1 次':'评估 A 并优化 · 1 次');
  show($('#flJudgeError'),s.reviewError);
  const review=s.review;
  $('#flReview').hidden=!review;
  if(!review)return;
  const current=reviewCurrent(s);
  $('#flWarning').hidden=current;
  if(renderedReview!==review){
   renderedReview=review;
   show($('#flBy'),review.model+' · '+(review.both?'对比 A 和 B':'仅评估 A'));
   show($('#flVerdict'),review.verdict);
   const items=$('#flFindings');
   items.replaceChildren(...review.findings.map(line=>{
    const li=document.createElement('li');
    li.textContent=line;
    return li;
   }));
   items.hidden=!review.findings.length;
  }
  update($('#flOptimized'),review.optimized);
  $('#flOptimized').readOnly=!current;
  const tooLong=review.optimized.length>limits.prompt;
  show($('#flEdited'),tooLong?'请缩至 8000 字以内':(review.optimized===review.original?'AI 生成':'AI 生成 · 已编辑'));
  for(const name of ['adopt','copyOptimized','fuseOptimized'])
   action(name).disabled=busy||!current||!clean(review.optimized)||(tooLong&&name!=='copyOptimized');
 }
 root.addEventListener('paste',event=>{
  const node=event.target;
  if(node.tagName!=='TEXTAREA'||!event.clipboardData||node.maxLength<0)return;
  const added=event.clipboardData.getData('text/plain').replace(/\r\n?/g,'\n').length;
  if(node.value.length+added-(node.selectionEnd-node.selectionStart)>node.maxLength){
   event.preventDefault();
   ctx.toast('内容超出 '+node.maxLength+' 字，本次未粘贴，请精简后重试。');
  }
 });
 root.addEventListener('input',event=>{
  const node=event.target,{flField,flKey}=node.dataset;
  if(!flField||s.busy)return;
  if(flField==='optimized'){
   if(reviewCurrent(s))s.review.optimized=node.value;
   paint();
  }else edit(flField,node.value,flKey);
 });
 root.addEventListener('change',event=>{
  const picker=event.target;
  if(picker.tagName!=='SELECT'||!picker.value||s.busy)return;
  const item=history[Number(picker.value)];
  picker.value='';
  if(item)edit('prompt',item.prompt,picker.dataset.flKey);
 });
 root.addEventListener('click',event=>{
  const el=event.target.closest('[data-lab]');
  if(!el||el.disabled||s.busy||!active())return;
  const {lab,flKey:k,flValue}=el.dataset;
  const idea=s.idea||ctx.idea||s.input;
  switch(lab){
   case 'import':
    importPrompt(k);
    if(k)$('#flPrompt'+label(k)).focus();
    break;
   case 'sample':
    s.input=sample.input;
    s.criteria=sample.criteria;
    for(const key of keys)s[key].prompt=sample[key];
    paint();
    break;
   case 'idea':edit('input',ctx.idea);break;
   case 'prefs':{
    if(s.criteria.includes(ctx.prefs))return ctx.toast('评估标准里已有这些偏好');
    edit('criteria',[s.criteria,ctx.prefs].filter(Boolean).join('\n'));
    break;
   }
   case 'copyTest':return ctx.copy(s[k].prompt+(s.input?'\n\n'+s.input:''));
   case 'copyOutput':return ctx.copy(s[k].output);
   case 'run':return run([k]);
   case 'both':return run(keys);
   case 'rate':return score(k,Number(flValue));
   case 'judge':return judge();
   case 'fuse':return ctx.open('fusion',{prompt:s[k].prompt,idea});
   case 'fuseOptimized':return ctx.open('fusion',{prompt:s.review.optimized,idea});
   case 'copyOptimized':return ctx.copy(s.review.optimized);
   case 'adopt':
    adopt();
    $('#flPromptB').focus();
    ctx.toast('优化版已填入 B，确认后可单独运行');
    break;
  }
 });
 paint();
}
