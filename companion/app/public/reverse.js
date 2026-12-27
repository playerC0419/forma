import {icon as I} from './icons.js';
import {fields, sectionsText} from './engine.js';
import {tripPicture} from './trip-pictures.js';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=(s,n=1200)=>typeof s==='string'?s.trim().slice(0,n):'';
const unique=a=>Array.isArray(a)?[...new Set(a.map(s=>clean(s)).filter(Boolean))].slice(0,12):[];
const mimeJPEG=/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
const imageLimit=1280000; // ~960 kB JPEG, including base64 padding
const samples={
 coffee:{
  title:'把咖啡店的开场白，写给书店',
  text:'今天，你给自己留了几分钟？\n\n七点半，磨豆机响了第一声。窗边那张木桌上，阳光正好够放下一杯咖啡。\n\n路过就进来坐坐。第一杯慢慢喝，今天慢慢来。',
  goal:'为一家街角独立书店写一则清晨开门的朋友圈文案。',
  keep:'开头的问句、具体时间和温和的邀请',change:'将咖啡的气味和声音换成翻页与纸张的细节'
 },
 poster:{
  title:'从日落插画里借一组配色',
  goal:'为海边夏日音乐节设计一张横版主视觉。',
  keep:'日落的暖色层次与远近景的明暗反差',change:'主体换成海岸、舞台和观众，右上方预留标题空间'
 },
 tutor:{
  title:'把陪练提示词改造成面试教练',
  text:'【角色】你是一位耐心的英语口语陪练。\n【目标】让我能自然地用英语在餐厅点餐。\n【步骤】\n1. 模拟店员，先问一个简短的问题。\n2. 等我回答后，指出一处可以更自然的表达。\n3. 让我重新回答，再进入下一轮。\n【输出】每轮只用两行，分别给出反馈和下一个问题。',
  goal:'设计一段可以陪我练习产品经理求职面试的提示词。',
  keep:'每次只问一个问题，回答后再给反馈',change:'换成产品面试官，反馈关注证据和取舍'
 }
};

export function textFeatures(source){
 const text=clean(source,10000);
 const lines=text.split(/\n+/).map(l=>l.trim()).filter(Boolean);
 const sentences=text.split(/[。！？!?；;\n]+|[.](?=\s|$)/).map(l=>l.trim()).filter(Boolean);
 const count=[...text.replace(/\s/g,'')].length, n=lines.length;
 const methods=[],inferences=[],observations=[n+' 个非空行，约 '+count+' 个非空白字符。'];
 const headings=[...text.matchAll(/(?:^|\n)\s*(?:【([^】\n]{1,18})】|(?:#{1,4}\s*)?(角色|任务|背景|目标|步骤|要求|约束|输出|格式|Role|Task|Context|Output|Format)\s*[:：])/gi)].map(m=>m[1]||m[2]);
 const prompt=headings.length>1||/^(?:你是|你将扮演|请扮演|作为一|act as\b|you are\b)/i.test(text);
 const numbered=lines.filter(l=>/^(?:[0-9一二三四五六七八九十]+[.、)）]|[-*•] )/.test(l)).length;
 if(headings.length){
  observations.push('使用分区标题，依次出现「'+headings.slice(0,6).join('」「')+'」。');
  methods.push('沿用分区顺序 '+headings.slice(0,6).join(' → ')+'。每个区块只写完成新任务所需的内容。');
 }else if(prompt){
  observations.push('开头指定了角色。');
  methods.push('第一句限定角色与能力边界，再说明要解决的具体问题。');
 }
 if(numbered>1){
  observations.push('有 '+numbered+' 行以序号或列表标记开头。');
  methods.push('把过程拆成 '+numbered+' 个按顺序执行的动作，每一步给出可核对的结果。');
 }
 if(/等我|逐轮|每轮|每次只|收到.{0,8}回答/.test(text)){
  observations.push('出现分轮互动或等待回答的用语。');
  methods.push('每轮只提出一个问题，等待对方回应后再给出一条具体反馈。');
  inferences.push('希望对方主动参与，适合采用简短的来回对话。');
 }
 if(/^[^。！!.？?\n]*[?？]/.test(text)){
  observations.push('第一句以问号结尾。');
  methods.push('用一个和读者日常体验有关的短问题开场，先让对方想起自己的经历。');
  inferences.push('可能面向熟悉这一场景的读者，可减少背景解释。');
 }
 if(!prompt){
  const avg=Math.round(sentences.map(s=>[...s].length).reduce((a,b)=>a+b,0)/Math.max(sentences.length,1));
  if(sentences.length>1){
   observations.push('按句末标点和换行拆分，每句约 '+avg+' 个字符。');
   methods.push(avg<20?'以短句推进，每句集中描写一个动作或感受，句间留出停顿。':'用较完整的句子展开细节，每段结尾用短句收束。');
  }
  if(n>1)methods.push('按 '+n+' 个短段展开，'+(n===2?'先铺陈场景，再写回应。':'开头引出主题，中间展开细节，结尾回扣开头。'));
  if(/(?:\d{1,2}[:：]\d{2}|[一二三四五六七八九十两\d]{1,3}点[半钟]|清晨|傍晚|深夜|黄昏)/.test(text)){
   observations.push('出现具体时刻或时段。');
   methods.push('选一个具体时刻，用声音、光线或触感写出一处可感知的细节。');
  }
  if(/欢迎|不妨|试试|快来|一起|来坐坐|来看看|加入我们/.test(lines.at(-1)||'')){
   observations.push('末行出现邀请用语。');
   methods.push('以一个容易做到的小行动结束，邀请读者参与。');
   inferences.push('可能想减少推销感，语气可以亲切、克制。');
  }
 }
 if(!methods.length)methods.push('围绕一个核心信息展开，保留原作约 '+count+' 个字符的篇幅。');
 if(!inferences.length)inferences.push(prompt?'可能需要反复使用，可以把题材和受众做成可替换变量。':'可能希望读者迅速抓住主旨，可以把最重要的信息放在第一句。');
 return {observations,inferences,methods,prompt};
}

// Measure pixels only. No content or subject is inferred from a colour bin.
export function imageFeatures({data,width,height},w=width,h=height){
 const colors=new Map();
 let sum=0,squares=0,top=0,bottom=0,topN=0,botN=0,total=0;
 for(let i=0;i<data.length;i+=4){
  const [r,g,b]=[data[i],data[i+1],data[i+2]];
  const l=.2126*r+.7152*g+.0722*b;
  sum+=l;squares+=l*l;total++;
  if(Math.floor(i/4/width)<height/2){top+=l;topN++}else{bottom+=l;botN++}
  const key=(r>>5)*64+(g>>5)*8+(b>>5);
  if(!colors.has(key))colors.set(key,[0,0,0,0]);
  const v=colors.get(key);v[0]+=r;v[1]+=g;v[2]+=b;v[3]++;
 }
 const palette=[];
 for(const v of [...colors.values()].sort((a,b)=>b[3]-a[3])){
  const rgb=v.slice(0,3).map(n=>Math.round(n/v[3]));
  if(palette.some(p=>Math.hypot(...rgb.map((a,i)=>a-p[i]))<42))continue;
  palette.push(rgb);if(palette.length===5)break;
 }
 const hex=palette.map(rgb=>'#'+rgb.map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase());
 const avg=sum/total, light=Math.round(avg/2.55);
 const contrast=Math.sqrt(Math.max(0,squares/total-avg*avg));
 const direction=w===h?'方形':w>h?'横向':'纵向';
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const unit=gcd(w,h);
 const ratio=Math.max(w,h)/unit<=100?w/unit+':'+h/unit:'约 '+(w/h).toFixed(2)+':1';
 const spread=contrast<28?'明暗反差较小':contrast>64?'明暗反差较大':'明暗反差适中';
 const delta=botN?top/topN-bottom/botN:0;
 const distribution=Math.abs(delta)<20?'上下区域亮度接近':delta>0?'上半部偏亮，下半部偏暗':'上半部偏暗，下半部偏亮';
 return {
  palette:hex,
  observations:[direction+'画幅，宽高比 '+ratio+'。','平均亮度约 '+light+'%，'+spread+'。',distribution+'。'],
  methods:['采用'+direction+'画幅，宽高比 '+ratio+'。','以 '+hex[0]+' 为主色'+(hex.length>1?'，搭配 '+hex.slice(1).join('、')+'。':'。'),'整体'+(light<40?'偏暗':light>65?'明亮':'亮度适中')+'，'+spread+'，'+distribution+'。'],
  inferences:[contrast>64?'可以让主体落在明暗交界处，引导视线。':'可以用小面积的对比色区分主体和背景。']
 };
}

function decode(url){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>resolve(img);
  img.onerror=()=>reject(new Error('无法读取这张图片，请试试相册截图、JPG 或 PNG。'));
  img.src=url;
 });
}
function readURL(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.addEventListener('load',()=>resolve(reader.result));
  reader.addEventListener('error',()=>reject(new Error('读取图片失败，请重新选择。')));
  reader.readAsDataURL(file);
 });
}
function posterArt(id){
 return tripPicture('偏好','人文艺术',id).replace('<svg ','<svg width="1080" height="672" ');
}
async function prepareImage(file){
 let source;
 if(file){
  if(!/^image\/(png|jpeg|webp|heic|heif)$/.test(file.type))throw new Error('请选择 JPG、PNG 或 WebP 图片。');
  if(file.size>20*1024*1024)throw new Error('图片超过 20 MB，请缩小后重试。');
  if(typeof createImageBitmap==='function'){
   try{source=await createImageBitmap(file)}catch{}
  }
  if(!source)source=await decode(await readURL(file));
 }else{
  source=await decode('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(posterArt('rvDemo')));
 }
 try{
  const w=source.width,h=source.height;
  if(!w||!h||w*h>64000000)throw new Error('图片尺寸不适合处理，请先缩小或重新导出。');
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  function draw(size){
   const k=Math.min(1,size/Math.max(w,h));
   canvas.width=Math.max(1,Math.round(w*k));canvas.height=Math.max(1,Math.round(h*k));
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.imageSmoothingQuality='high';
   ctx.drawImage(source,0,0,canvas.width,canvas.height);
  }
  let image='';
  for(const size of [1440,1024,768]){
   draw(size);
   for(const quality of [.89,.73,.57]){
    image=canvas.toDataURL('image/jpeg',quality);
    if(image.length<=imageLimit)break;
   }
   if(image.length<=imageLimit)break;
  }
  if(image.length>imageLimit||!mimeJPEG.test(image))throw new Error('压缩未成功，请换一张较小的图片。');
  draw(112);
  return {image,w,h,features:imageFeatures(ctx.getImageData(0,0,canvas.width,canvas.height),w,h)};
 }finally{source.close?.()}
}

// A hidden tab must never be bundled with the active reference.
export function reverseRequest(s){
 const visual=s.kind==='image';
 const image=visual?s.photo?.image:'';
 if(visual&&(!image||image.length>imageLimit||!mimeJPEG.test(image)))throw new Error('请先添加一张图片。');
 const text=clean(visual?s.note:s.text,10000);
 if(!visual&&!text)throw new Error('请先粘贴参考文字或提示词。');
 return {text,image,goal:clean(s.goal),keep:clean(s.keep),change:clean(s.change)};
}

export function reverseDraft(s,response){
 const local=s.kind==='image'?s.photo.features:textFeatures(s.text);
 const ai=!!response;
 // Keep hedged model claims on the opt-in side, even if they arrived in the
 // observation list. Do not reintroduce the same guess as a default method.
 const inferences=unique(response?.inferences),aiObservations=[];
 const normalized=t=>t.replace(/[，。！？.!?\s]/g,'');
 const inferred=t=>inferences.some(a=>normalized(a)===normalized(t));
 for(const line of unique(response?.observations)){
  if(inferred(line))continue;
  if(/可能|或许|似乎|推测|猜测|大概|也许|看起来像|可推断|貌似|\b(maybe|likely|perhaps|probably)\b/i.test(line))inferences.push(line);
  else aiObservations.push(line);
 }
 const methods=unique(response?.methods).filter(m=>!inferred(m));
 const fallback=clean(response?.sections?.method);
 if(!methods.length&&fallback&&!inferred(fallback))methods.push(fallback);
 if(ai&&!methods.length)throw new Error('AI 未返回可用的创作方法，可重试或改用本地解析。');
 const item=(text,selected)=>({text,selected,origin:ai?'ai':'template'});
 return {
  ai,prompt:local.prompt,observations:local.observations,aiObservations,
  methods:(ai?methods:local.methods).map(m=>item(m,true)),
  inferences:(ai?inferences:local.inferences).map(m=>item(m,false)),
  suggested:ai?Object.fromEntries(Object.keys(fields).filter(k=>k!=='method').map(k=>[k,clean(response.sections?.[k],2400)]).filter(([,v])=>!inferred(v))):{},
  initial:[s.goal,s.keep,s.change]
 };
}

export function composeReverse(s,prefs=''){
 const d=s.draft,visual=s.kind==='image';
 const same=d.initial.every((v,i)=>v===[s.goal,s.keep,s.change][i]);
 const suggestion=same?d.suggested:{};
 const base=visual?{
  role:'你是一位擅长用构图、色彩与明暗组织画面的视觉设计师。',
  goal:'围绕［新主体］设计一张用于［场景］的原创图像。',
  deliver:'输出一幅以新主体为焦点的完整作品，兼顾主体轮廓、空间层次和边缘细节。',
  checks:'检查主体是否清晰、视觉层次是否符合要求，避免无关文字或水印。'
 }:d.prompt?{
  role:'你是一位擅长拆解任务和设计对话流程的提示词编辑。',
  goal:'为［新的使用场景］编写一份可以直接使用的提示词。',
  deliver:'给出可直接复制的完整提示词，用方括号标出需要填写的变量。',
  checks:'检查新角色、使用场景、操作步骤和交付格式是否一致，删去与原题材有关的多余内容。'
 }:{
  role:'你是一位善于用具体细节表达主题的中文作者。',
  goal:'围绕［新主题］，为［目标读者］创作一篇［体裁］。',
  deliver:'直接给出完整成稿，根据内容自然分段。',
  checks:'确保用词和细节服务于新主题，检查事实与语气，避免复述参考作品的原句。'
 };
 // Reconstruct this section exclusively from checked rows. Never append the
 // original model method, which could reintroduce something the user removed.
 const selected=d.methods.filter(m=>m.selected&&m.text.trim());
 const confirmed=d.inferences.filter(m=>m.selected&&m.text.trim());
 const method=selected.map((m,i)=>(i+1)+'. '+m.text.trim());
 if(confirmed.length)method.push('我选用的创作方向\n'+confirmed.map(m=>'· '+m.text.trim()).join('\n'));
 const goal=clean(s.goal);
 const requirements=[clean(s.keep)&&'请沿用'+clean(s.keep),clean(s.change)&&'按以下要求替换内容\n'+clean(s.change)].filter(Boolean);
 const sections={},sectionOrigins={};
 for(const key of ['role','goal','deliver','checks']){
  const fromAI=!!suggestion[key];
  sections[key]=suggestion[key]||base[key];
  sectionOrigins[key]=fromAI?'ai':'template';
 }
 if(goal)sectionOrigins.goal='manual';
 sections.goal=[goal||sections.goal,...requirements].join('\n');
 if(clean(prefs)&&(!d.ai||!same))sections.goal+='\n参考偏好（本次明确要求优先）\n'+clean(prefs,2000);
 sections.method=method.join('\n');
 sectionOrigins.method=selected.some(m=>m.origin==='ai')?'ai':selected.some(m=>m.origin==='manual')||confirmed.length?'manual':'template';
 const idea=goal||sections.goal.split('\n')[0];
 return {sections,sectionOrigins,idea,ai:Object.values(sectionOrigins).includes('ai'),title:'反向解析 · '+idea.slice(0,34),valid:selected.length>0};
}

function button(id,body,cls='',extras=''){
 return '<button type="button" data-rv="'+id+'" class="'+cls+'" '+extras+'>'+body+'</button>';
}
function input(s,key,label,hint,rows=2,max=1200){
 return '<label class="rv-field"><span>'+label+'</span><textarea data-rvfield="'+key+'" rows="'+rows+'" maxlength="'+max+'" placeholder="'+esc(hint)+'">'+esc(s[key])+'</textarea></label>';
}
function sourceCard(s,ctx){
 const visual=s.kind==='image',p=s.photo,ai=ctx.smart&&ctx.advanced&&(!visual||ctx.vision!==false);
 const ready=visual?!!p:!!clean(s.text);
 const textOnly=visual&&ctx.smart&&ctx.advanced&&ctx.vision===false;
 const privacy=ai?'点击「AI 解析」会将'+(visual?'压缩图和补充说明':'参考文字')+'、本次要求、目标模型与偏好发送给当前 AI。':
   (visual?'本地可提取画幅、配色和明暗。':'本地可分析文字结构和节奏。')+
   (textOnly?'当前入口只支持文字，AI 看图需要图文模型。':ctx.smart?'当前连接不支持 AI 解析，请重新连接图文模型。':'连接模型后可使用 AI 解析。');
 const imageArea='<div class="rv-canvas">'+
  (p?'<img src="'+esc(p.image)+'" alt="待解析的参考图片"><div class="rv-replace"><span>'+p.w+' × '+p.h+'</span>'+
   button('browse','换图','rv-link')+button('remove','移除','rv-link')+'</div>':
   button('browse',I('image',30)+'<strong>点击选择图片，或拖到这里</strong><small>也可以粘贴截图 · JPG、PNG、WebP · 20 MB 以内</small>','rv-drop'))+
  '<input type="file" data-rvfile accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden></div>';
 return '<div class="rv-heading"><h2>参考作品</h2><div role="group" aria-label="参考类型" class="rv-kind">'+
  button('text',I('write',15)+'文字 / 提示词','','aria-pressed="'+!visual+'"')+button('image',I('image',15)+'图片','','aria-pressed="'+visual+'"')+'</div></div>'+
  (visual?imageArea+(ai?input(s,'note','图片补充说明 <small>仅供 AI 解析，选填</small>','可以补充主体、用途或画面细节。',2,10000):''):
   '<textarea aria-label="参考文字或提示词" data-rvfield="text" maxlength="10000" rows="6" placeholder="粘贴一段打动你的文案、文章或提示词，拆出它的结构、节奏和创作方法。">'+esc(s.text)+'</textarea><div class="rv-meta"><span>也可直接粘贴图片</span><span data-rvcount>'+s.text.length+' / 10000</span></div>')+
  input(s,'goal','想用它创作什么？','比如，借用这篇文案的节奏，写一篇书店开业预告。')+
  '<div class="rv-pair">'+input(s,'keep','想沿用','语气、配色、结构…')+input(s,'change','想替换','主题、受众、场景…')+'</div>'+
  '<p class="rv-note">'+I('lock',14)+'<span id="rvPrivacy">原作仅暂存在本页。'+privacy+(!ai?' '+(ctx.connect?.(textOnly)||''):'')+'</span></p>'+
  '<div class="rv-buttons">'+button('local',I('tune',17)+'本地解析',ai?'ghost':'primary','data-rvstart '+(!ready?'disabled':''))+
  (ai?button('ask',I('spark',17)+'AI 解析','primary rv-ask','data-rvstart '+(!ready?'disabled':'')):
    button('ask',I('lock',15)+'AI 解析','ghost rv-ask','disabled data-ai-locked aria-describedby="rvPrivacy"'))+'</div>'+
  '<div class="rv-status" role="status"></div>';
}

function examples(){
 return '<div class="rv-heading"><h2>先试一个例子</h2><small>本地演示</small></div><p class="rv-intro">选一份作品，看看哪些创作方法可以带到新主题里。</p>'+
 '<div class="rv-examples">'+
 button('coffee','<span class="rv-quote"><span>“</span>今天，你给自己<br>留了几分钟？</span><span><small>文案 · 句式与节奏</small><strong>'+samples.coffee.title+'</strong><em>拆解文案 →</em></span>','rv-example')+
 button('poster','<span class="rv-post">'+posterArt('rvThumb')+'</span><span><small>图片 · 画幅与色彩</small><strong>'+samples.poster.title+'</strong><em>提取色板 →</em></span>','rv-example')+
 button('tutor','<span class="rv-script"><span>角色</span><span>目标</span><span>步骤</span><span>输出</span></span><span><small>提示词 · 任务流程</small><strong>'+samples.tutor.title+'</strong><em>重组方法 →</em></span>','rv-example')+
 '</div><p class="rv-foot">选择示例后会自动填写参考作品，随时可以切回自己的草稿。</p>';
}

function methodRow(m,i){
 return '<div class="rv-method"><input type="checkbox" data-rvmethod="'+i+'" aria-label="采用方法 '+(i+1)+'" '+(m.selected?'checked':'')+'>'+
  '<textarea aria-label="编辑方法 '+(i+1)+'" data-rvedit="'+i+'" rows="2" maxlength="1200" placeholder="写下想保留的创作方法">'+esc(m.text)+'</textarea>'+
  button('delete',I('close',15),'rv-delete','data-idx="'+i+'" aria-label="删除方法 '+(i+1)+'"')+'</div>';
}
function results(s){
 const d=s.draft;
 const list=(items,cls='')=>'<ul class="rv-list '+cls+'">'+items.map(a=>'<li>'+esc(a)+'</li>').join('')+'</ul>';
 const palette=s.kind==='image'?'<div class="rv-palette">'+s.photo.features.palette.map(hex=>button('color','<i style="background:'+hex+'"></i>'+hex,'','data-color="'+hex+'" aria-label="复制颜色 '+hex+'"')).join('')+'</div>':'';
 return '<div class="rv-heading"><h2 tabindex="-1">拆解结果</h2>'+
 (d.ai?'<span class="rv-label aiInk">'+I('spark',15)+'AI 解析</span>':'<span class="rv-label">本地解析</span>')+
 button('reset','查看示例','rv-link')+'</div>'+
 '<div class="rv-block"><h3>直接观察</h3>'+list(d.observations)+palette+
 (d.aiObservations.length?'<h3 class="aiInk">AI 观察 <small>请对照原作核实</small></h3>'+list(d.aiObservations,'rv-from-ai'):'')+
 (s.kind==='image'&&!d.ai?'<p class="rv-foot">本地只读取画幅与像素，不识别图中人物、物体或文字。</p>':'')+'</div>'+
 (d.inferences.length?'<div class="rv-block"><h3>可能的意图 <small>推测，勾选后才会写入</small></h3>'+
 d.inferences.map((a,i)=>'<label class="rv-infer"><input type="checkbox" data-rvinfer="'+i+'" '+(a.selected?'checked':'')+'><span>'+esc(a.text)+'</span></label>').join('')+'</div>':'')+
 '<div class="rv-block"><div class="rv-heading"><h3>可复用的方法</h3><small data-rvtotal></small>'+button('all','全选','rv-link')+'</div>'+
 '<div class="rv-methods">'+d.methods.map(methodRow).join('')+'</div>'+
 button('add',I('plus',15)+'添加方法','rv-link')+'</div>'+
 '<div class="rv-out"><details'+(s.expanded?' open':'')+'><summary>重组后的提示词 <small data-rvmodel></small>'+I('down',16)+'</summary><div class="rv-preview"></div></details>'+
 '<div class="rv-buttons">'+button('use','送到工作台','primary','data-rvgo')+button('copy',I('copy',16)+'复制','ghost','data-rvgo')+'</div>'+
 '<div class="rv-next">'+button('fusion',I('library',15)+'参与融合','rv-link','data-rvgo')+button('lab',I('tune',15)+'去实验室','rv-link','data-rvgo')+'</div></div>';
}

export function mountReverse(host,ctx){
 const s=ctx.state;
 if(!s.kind)Object.assign(s,{kind:'text',text:'',note:'',goal:clean(ctx.idea),keep:'',change:''});
 // This instance owns only its subtree. Switching modes invalidates late answers.
 const root=document.createElement('div');
 root.className='rv';
 root.innerHTML='<section class="rv-card rv-source" aria-label="输入参考作品"></section><section class="rv-card rv-results" aria-label="解析与重组"></section>';
 host.replaceChildren(root);
 const q=selector=>root.querySelector(selector),all=selector=>root.querySelectorAll(selector);
 const source=q('.rv-source'),result=q('.rv-results');
 let busy=false;
 const active=()=>ctx.active()&&host.contains(root);
 const format=sections=>ctx.format?ctx.format(sections):sectionsText(sections);
 function updatePreview(){
  if(!s.draft)return;
  const data=composeReverse(s,ctx.prefs);
  const selected=s.draft.methods.filter(m=>m.selected&&m.text.trim()).length;
  q('[data-rvtotal]').textContent='已选 '+selected+' 项';
  q('[data-rv="all"]').textContent=selected&&selected===s.draft.methods.length?'取消全选':'全选';
  q('[data-rvmodel]').textContent=ctx.target||'';
  q('.rv-preview').textContent=data.valid?format(data.sections):'请至少选择一条非空方法。';
  for(const b of all('[data-rvgo]'))b.disabled=!data.valid;
 }
 function renderResult(focus=false){
  result.innerHTML=s.draft?results(s):examples();
  const preview=result.querySelector('details');
  if(preview)preview.ontoggle=()=>{if(active()&&root.contains(preview))s.expanded=preview.open};
  updatePreview();
  if(focus){
   result.querySelector('h2')?.focus({preventScroll:true});
   if(matchMedia('(max-width: 880px)').matches)result.scrollIntoView({block:'start'});
   if(s.draft)ctx.guide?.();
  }
 }
 function render(focus=false){
  source.innerHTML=sourceCard(s,ctx)+
  (s.backup?button('restore',I('history',15)+'返回我的草稿','rv-link rv-back'):'');
  renderResult(focus);
 }
 function status(message,error=false){
  const el=q('.rv-status');
  el.textContent=message;
  el.classList.toggle('rv-error',error);
 }
 function resetResult(){
  if(s.draft){s.draft=null;renderResult()}
  status('');
 }
 function pending(on,message=''){
  busy=on;
  for(const e of all('button,textarea,input')){
   if(on){
    e.dataset.rvDisabled=e.disabled?'1':'0';e.disabled=true;
   }else if(e.dataset.rvDisabled!==undefined){
    e.disabled=e.dataset.rvDisabled==='1';delete e.dataset.rvDisabled;
   }
  }
  root.setAttribute('aria-busy',String(on));
  status(message);
 }
 function fail(error){
  if(!active())return;
  pending(false);
  status(error?.message||'处理失败，请重试。',true);
 }
 async function loadPhoto(file,demo=false){
  pending(true,'正在本地压缩图片，提取配色…');
  try{
   const photo=await prepareImage(file);
   if(!active())return;
   pending(false);
   if(demo)loadSample('poster',photo);
   else{
    Object.assign(s,{kind:'image',photo,note:'',draft:null});
    render();
    q('[data-rv="browse"]')?.focus({preventScroll:true});
   }
  }catch(error){fail(error)}
 }
 async function analyze(remote){
  try{
   const request=reverseRequest(s);
   if(remote&&request.image&&ctx.vision===false)throw new Error('当前 API 入口只支持文字。');
   if(remote&&(!ctx.smart||!ctx.advanced))throw new Error('请重新连接模型，以启用 AI 解析。');
   if(remote)pending(true,'AI 正在梳理原作与创作方法…');
   const response=remote?await ctx.ask('reverse',request):null;
   if(!active())return;
   if(remote&&!response)throw new Error('AI 暂未返回结果，请重试或使用本地解析。');
   s.draft=reverseDraft(s,response);
   pending(false);
   renderResult(true);
  }catch(error){fail(error)}
 }
 function loadSample(id,photo=null){
  const sample=samples[id];
  if(!s.backup)s.backup={kind:s.kind,photo:s.photo,note:s.note,text:s.text,goal:s.goal,keep:s.keep,change:s.change,draft:s.draft};
  Object.assign(s,{kind:photo?'image':'text',note:'',photo,text:sample.text||'',goal:sample.goal,keep:sample.keep,change:sample.change});
  s.draft=reverseDraft(s);
  render(true);
 }
 root.onclick=e=>{
  const b=e.target.closest('button[data-rv]');
  if(!b||busy||b.disabled)return;
  const action=b.dataset.rv;
  if(action==='browse')return q('[data-rvfile]').click();
  if(action==='text'||action==='image'){
   if(s.kind===action)return;
   s.kind=action;s.draft=null;render();
   q(action==='text'?'[data-rvfield="text"]':'[data-rv="browse"]').focus();
   return;
  }
  if(action==='remove'){
   s.photo=null;s.note='';s.draft=null;render();
   q('[data-rv="browse"]').focus();return;
  }
  if(action==='restore'&&s.backup){
   Object.assign(s,s.backup);s.backup=null;render();return;
  }
  if(action==='poster')return loadPhoto(null,true);
  if(action==='coffee'||action==='tutor')return loadSample(action);
  if(action==='local'||action==='ask')return analyze(action==='ask');
  if(action==='color')return ctx.copy(b.dataset.color);
  if(!s.draft)return;
  const methods=s.draft.methods;
  if(action==='reset'){
   // Keep custom selections intact when the visitor previews another example.
   if(!s.backup)s.backup={kind:s.kind,photo:s.photo,note:s.note,text:s.text,goal:s.goal,keep:s.keep,change:s.change,draft:s.draft};
   s.draft=null;render();q('[data-rv="coffee"]').focus();return;
  }
  if(action==='all'){
   const select=!methods.length||!methods.every(m=>m.selected&&m.text.trim());
   methods.forEach(m=>{m.selected=select});
   all('[data-rvmethod]').forEach(el=>{el.checked=select});
   updatePreview();return;
  }
  if(action==='add'||action==='delete'){
   const idx=Number(b.dataset.idx);
   if(action==='add'){
    if(methods.length>=18)return ctx.toast('最多保留 18 条方法。');
    methods.push({text:'',selected:true,origin:'manual'});
   }else methods.splice(idx,1);
   q('.rv-methods').innerHTML=methods.map(methodRow).join('');
   updatePreview();
   const next=action==='add'?methods.length-1:Math.min(idx,methods.length-1);
   (q('[data-rvedit="'+next+'"]')||q('[data-rv="add"]')).focus();return;
  }
  const {valid,...data}=composeReverse(s,ctx.prefs);
  if(!valid)return ctx.toast('请至少选一条创作方法。');
  if(action==='use')return ctx.use(data);
  const prompt=format(data.sections);
  if(action==='copy')return ctx.copy(prompt);
  if(action==='fusion'||action==='lab')return ctx.open(action,{prompt,idea:data.idea});
 };
 root.oninput=e=>{
  const el=e.target,k=el.dataset.rvfield;
  if(k){
   s[k]=el.value;
   if(k==='text'||k==='note'){
    resetResult();
    if(k==='text'){
     q('[data-rvcount]').textContent=s.text.length+' / 10000';
     for(const b of all('[data-rvstart]'))b.disabled=!s.text.trim();
    }
   }else{
    updatePreview();
    if(s.draft?.ai)status('已按新要求重组。重新 AI 解析可更新方法建议。');
   }
   return;
  }
  if(!s.draft)return;
  if(el.hasAttribute('data-rvedit')){
   const m=s.draft.methods[el.dataset.rvedit];
   m.text=el.value;m.origin='manual';
  }else if(el.hasAttribute('data-rvmethod'))s.draft.methods[el.dataset.rvmethod].selected=el.checked;
  else if(el.hasAttribute('data-rvinfer'))s.draft.inferences[el.dataset.rvinfer].selected=el.checked;
  updatePreview();
 };
 root.onchange=e=>{
  if(!e.target.hasAttribute('data-rvfile'))return;
  const f=e.target.files?.[0];e.target.value='';
  if(f&&!busy)loadPhoto(f);
 };
 source.onpaste=e=>{
  const file=Array.from(e.clipboardData?.files||[]).find(f=>f.type.startsWith('image/'));
  if(!busy&&file){e.preventDefault();loadPhoto(file)}
 };
 source.ondragover=e=>{
  if(e.dataTransfer?.types.includes('Files')){e.preventDefault();source.classList.add('rv-over')}
 };
 source.ondragleave=e=>{if(!source.contains(e.relatedTarget))source.classList.remove('rv-over')};
 source.ondrop=e=>{
  source.classList.remove('rv-over');
  if(!e.dataTransfer?.files.length)return;
  e.preventDefault();
  if(!busy)loadPhoto(e.dataTransfer.files[0]);
 };
 render();
}
