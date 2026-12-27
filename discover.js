import {findCatalog} from './discovery-client.js';
import {icon as I} from './icons.js';
import {templates} from './templates.js';
import {detect} from './engine.js';

const guides={
  cove:['Chain-of-Verification','https://arxiv.org/abs/2309.11495'],
  refine:['Self-Refine','https://arxiv.org/abs/2303.17651'],
  least:['Least-to-Most','https://arxiv.org/abs/2205.10625'],
  openai:['OpenAI 提示词指南','https://developers.openai.com/api/docs/guides/prompt-engineering'],
  google:['Google 提示词指南','https://ai.google.dev/gemini-api/docs/prompting-strategies'],
  community:['prompts.chat · CC0','https://github.com/f/prompts.chat/blob/main/prompts.csv']
};
const curated=[
  {
    title:'把论文里的事实和推断分开',cat:'write',guide:'cove',tag:'逐项核验',
    tags:'研究实测 论文 简报 事实 核查 幻觉 文献 研究 科研 写作 资料 cove verification',
    evidence:'原论文在事实问答和长文生成等任务上评估了分开核验的效果。模型自查仍可能出错，关键结论需要回到原始资料。',
    seed:'帮我检查这句话能否写进论文。「调查了 42 位顾客，31 人喜欢柠檬味，因此所有年轻人都喜欢柠檬味。」',
    text:'先根据材料写出结论草稿，再把其中的人名、数据、因果关系和适用范围改写成独立的核验问题。\n逐题查找原文依据，不把草稿当证据。缺少资料时写「待核实」。给我一张简短的核验表，包含主张、出处与支持程度。最后给出修订稿，明确区分实测结果和推测。'
  },
  {
    title:'让初稿经过一轮具体的反馈',cat:'write',guide:'refine',tag:'反馈与修订',
    tags:'研究实测 润色 文案 写作 汇报 反馈 评估 优化 修改 refine',
    evidence:'原论文在对话、数学等七项任务上比较了直接作答与多轮反馈修订。这里将方法缩为一轮，可在实验室与直接作答对照。',
    seed:'为新生写一段 80 字以内的读书会邀请，周三晚七点在三楼，欢迎没读完书的人来旁听。',
    text:'先写一份满足任务的初稿。分别按读者能否看懂、硬性要求是否全部满足、有没有空泛的表达来审核。只保留有证据的修改建议。\n针对最影响质量的两点改写，保留有效细节。先给成稿，再列出修改前后的短语和改动目的。如果我只要求成稿，就省略修改记录。'
  },
  {
    title:'从最小的问题开始做计划',cat:'other',guide:'least',tag:'分步求解',
    tags:'研究实测 规划 任务拆解 推理 计划 数学 拆分 学习 least to most',
    evidence:'原论文测试了符号、组合与数学推理任务。这里借用分步求解的结构来做计划，计划质量需要另行检验。',
    seed:'给 18 人的读书会排分享顺序，共 60 分钟，每组 3 人，开场与总结各 6 分钟，每组该如何安排？',
    text:'把任务拆成几个可以独立检查的小问题，先解决依赖最少的一项。依次使用已确认的结果，遇到缺失条件先标出，不假定未知数值。\n交付一张简短的表，列出各子任务、所需输入和结果。最后合并成方案，逐项核对时间、资源和总量限制。'
  },
  {
    title:'把一个念头写成论文提纲',cat:'write',guide:'openai',tag:'论证设计',
    tags:'论文 写作 提纲 文献 学术 研究 research thesis paper essay writing academic',
    seed:'我想写一篇本科论文，研究校园共享单车停放点的布局会不会影响早八到课率。',
    text:'请作为论文写作导师，帮我从选题走到可写的提纲。\n先列出我已经给出的研究对象、范围与材料。将题目改写成可检验的问题，并指出一个可能的反例。\n按章节给出小标题、核心主张、所需证据和证据缺口。区分观察与推断，缺少来源时写「待核实」，不要虚构文献或数据。'
  },
  {
    title:'用两句样例定下文案语气',cat:'write',guide:'google',tag:'示例引导',
    tags:'文案 小红书 营销 广告 风格 润色 改写 品牌 写作 copywriting social media style marketing rewrite',
    seed:'给社区书店的雨天延时营业写一则朋友圈文案，今天开到晚上十点。',
    text:'请写一则短文案。参考以下两句的节奏，把具体场景放在邀请之前。\n「厨房的灯还亮着。散步回来，顺路喝碗汤吧。」\n「风把银杏叶铺满了门口。进来坐会儿，等它小一点。」\n换回我的主题，保留真实信息，不沿用示例中的事物。给出两个开头不同的版本，每版不超过 60 字。'
  },
  {
    title:'把海报拆成可替换的画面',cat:'image',guide:'openai',tag:'分层描述',
    tags:'配色 视觉 设计 生图 画图 绘画 海报 插画 摄影 图像 图片 反向提示词 design illustration art image poster photography',
    seed:'想给一场海边的独立音乐节做竖版海报，日落的颜色，留出放日期的位置。',
    text:'请把我的描述写成图像生成提示词。先写主体与动作，再交代前后景关系、构图和文字留白，最后指定光线方向、主辅色与材质。\n给出一版完整提示词，再给一版仅改变光影的变体。把额外补充的画面元素另列为可删选项。'
  },
  {
    title:'同一趟旅行，晴雨两套路线',cat:'other',guide:'google',tag:'条件分支',
    tags:'旅游 行程 旅行 攻略 规划 路线 travel trip itinerary tourism plan',
    seed:'和朋友去厦门玩两天，住在沙坡尾，想少走路，多吃当地小吃。',
    text:'请为我的旅行排一条适合同行人和预算的主路线，保持每日起点和终点清楚。先按片区归组，再按时间和交通排顺序。\n用「时段｜停留点｜转场耗时｜下雨时替换」逐段呈现。遇到时间不够时优先保留我点名的体验，并标注还需确认的票价、预约和开放时间。'
  },
  {
    title:'从零散需求到可试用的网站',cat:'web',guide:'openai',tag:'界面与验收',
    tags:'产品 设计 页面 交互 网站 网页 原型 开发 编程 前端 代码 app web website design developer code product ui ux',
    seed:'我想做一个供独立插画师接单的作品集网站，客户从手机看完就能发来需求。',
    text:'以用户第一次打开页面时最想完成的事情为起点，列出最短操作路径。只实现这条路径需要的界面和交互。\n给出首屏层级、主要按钮文案和一个可运行的页面。处理空白、加载、失败与成功状态，确保手机和键盘都能完成操作。\n附上三条可复现的验收步骤，注明哪些数据是示例。'
  },
  {
    title:'会议记录整理成行动清单',cat:'other',guide:'google',tag:'格式示范',
    tags:'会议 总结 纪要 摘要 汇报 行动 待办 整理 任务 meeting summary action notes',
    seed:'周会上小周说周五前发预算，宣传图还没定负责人，展会日期听说会变。',
    text:'请把会议记录分成已决定、待跟进和待核实三组。示例格式如下。\n「小林周一确认场地」→ 待跟进｜确认场地｜小林｜周一\n「也许要换教室」→ 待核实｜是否换教室｜待定｜待定\n只提取实际记录中的内容。没有负责人或期限时用「待定」，最后给出一条最值得追问的问题。'
  }
];
function asMethod(t){
  return {id:t.id,title:t.title,cat:t.cat,tag:t.role,tags:t.tags.join(' '),seed:t.seed,saved:!!t.groups,
    text:`请以${t.role}的视角处理这项任务。\n${t.method}\n${t.deliver}\n${t.checks}`};
}
const localItems=[...curated,...templates.map(asMethod)];
const categoryTitles={write:'文字创作',web:'产品设计',image:'图像设计',other:'任务规划'};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,cls='',props='')=>`<button type="button" data-discover="${action}" class="${cls}" ${props}>${label}</button>`;
function sourceLink(key){
  const [label,url]=guides[key];
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
}
export function matchesLocal(query,idea='',saved=[],category='all'){
  const tokens=query.normalize('NFKC').toLowerCase().trim().split(/[\s,，、]+/).filter(Boolean);
  const found=[...localItems,...saved.map(asMethod)].filter(item=>{
    if(category==='saved'?!item.saved:category==='tested'?!item.evidence:category!=='all'&&item.cat!==category)return false;
    if(tokens.includes('研究实测')&&!item.evidence)return false;
    const text=[item.saved?'AI 选图':'',item.title,item.tag,categoryTitles[item.cat],item.tags,item.seed,item.text].join(' ').toLowerCase();
    return tokens.every(term=>text.includes(term)||(term.length>2&&item.tags.split(' ').some(tag=>tag.length>=2&&/[\u3400-\u9fff]/.test(tag)&&term.includes(tag))));
  });
  if(!idea.trim())return found;
  const detected=detect(idea);
  if(detected.id==='general')return found;
  const score=item=>item.id===detected.id?2:Number(item.cat===detected.cat);
  return found.sort((a,b)=>score(b)-score(a));
}
export function prepareTemplate(idea,prompt,ctx){
  const method=prompt.trim(),goal=idea.trim();
  const reference='请参考以下模板的创作方法，以我的目标和限制为准。模板里的样例不代表我的需求。\n'+method;
  const sections={goal,method,checks:ctx.prefs?'结合以下要求与偏好，若有冲突以本次目标为准。\n'+ctx.prefs:''};
  const adapted=ctx.format?.(sections)||Object.values(sections).filter(Boolean).join('\n\n');
  return {method,goal,reference,adapted};
}

export function mountDiscover(host,ctx){
  const s=ctx.state;
  s.query??='';
  if(s.goal==null||s.goal===s.original)s.goal=ctx.idea||'';
  s.original=ctx.idea||'';
  s.edits??=Object.create(null);
  s.page??=1;
  s.index??=0;
  s.filter??='';
  s.category??='all';
  let waiting=false, pending=null;
  const alive=()=>ctx.active()&&root.parentElement===host;
  host.innerHTML=`<section class="fd" aria-label="模板发现">
    <div class="fdSearch">
      <div class="fdSources" role="group" aria-label="模板来源">
        ${button('local',I('library',16)+'精选模板')}
        ${button('online',I('web',16)+'联网发现')}
      </div>
      <form class="fdForm" role="search">
        <label>${I('search',18)}<input type="search" maxlength="80" placeholder="搜索主题或方法，支持中文和英文" aria-label="搜索模板" autocomplete="off" value="${esc(s.query)}"></label>
        <button type="submit" class="fdGo">搜索</button>
      </form>
      <div class="fdTags" role="group" aria-label="筛选模板"></div>
    </div>
    <div class="fdInfo" role="status"></div>
    <div class="fdCols">
      <div class="fdPane"><div class="fdList" aria-label="可用模板"></div><div class="fdPager"></div></div>
      <div class="fdPanel"></div>
    </div>
  </section>`;
  const root=host.firstElementChild;
  const $=selector=>root.querySelector(selector);
  const input=$('input'), panel=$('.fdPanel'), list=$('.fdList');
  let items=[],pages=1,current;
  const key=item=>(s.online?'web/':'local/')+(item.id||item.title);
  const prepared=()=>prepareTemplate($('#fdGoal').value,$('#fdMethod').value,ctx);
  function preview(){
    const {reference,adapted}=prepared();
    $('.fdFormat pre').textContent=adapted;
    $('.fdLimit').textContent=reference.length>2000?'用于创作时还需精简 '+(reference.length-2000)+' 个字。':'';
  }
  function select(index,move=false,keepPanel=false){
    current=items[index];
    s.index=index;
    [...list.querySelectorAll('[data-index]')].forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.index)===index)));
    if(keepPanel)return;
    if(!current){
      panel.innerHTML='';
      return;
    }
    const {title,guide,tag,seed,text}=current;
    const method=s.edits[key(current)]??text;
    const source=s.online?sourceLink('community'):current.saved?'已保存的 AI 选图':(current.evidence?'Forma 改编':'Forma 原创')+(guide?` · 方法参考 ${sourceLink(guide)}`:'');
    panel.innerHTML=`<div class="fdHeading">
        <div><span class="fdTag">${esc(tag||'社区模板')}</span><h3 tabindex="-1">${esc(title)}</h3></div>
        ${button('copy',I('copy',15)+'复制模板','fdButton')}
      </div>
      <div class="fdOrigin"><p class="fdSource">${source}</p>
        ${current.saved?`<button type="button" data-action="remove-card" class="fdRemove" data-id="${current.id}" title="移除选图模板">${I('trash',15)}移除选图</button>`:''}
      </div>
      ${current.evidence?'<p class="fdEvidence"><b>方法的实测范围</b>　'+esc(current.evidence)+'</p>':''}
      <div class="fdLabel"><label for="fdMethod">模板内容</label>${button('reset','还原原文','fdLink',method===text?'hidden':'')}</div>
      <textarea id="fdMethod" maxlength="3600" rows="7" spellcheck="false">${esc(method)}</textarea>
      <p class="fdLimit"></p>
      ${s.online?'<p class="fdNote">社区投稿未经 Forma 验证。请先审阅内容，删除无关指令后再使用。</p>':''}
      <div class="fdLabel"><label for="fdGoal">你的想法</label><div>${ctx.idea?button('idea','带入当前想法','fdLink'):''}${seed?button('sample','填入示例','fdLink'):''}</div></div>
      <textarea id="fdGoal" maxlength="4800" rows="2" placeholder="${esc(seed||'想用这个方法完成什么？可用中文描述。')}">${esc(s.goal)}</textarea>
      <details class="fdFormat"><summary>预览 ${esc(ctx.target||'通用')} 格式${ctx.prefs?' · 含沿用的选择和要求':''}</summary>
        <pre></pre>${button('adapted',I('copy',14)+'复制适配版','fdLink')}
      </details>
      <div class="fdActions">
        ${button('compose',I('spark',16)+(current.id?'选图创作':'用这个方法创作'),'fdGo')}
        ${button('fusion',I('plus',16)+'加入融合','fdButton')}
        ${button('lab',I('tune',16)+'送入实验室','fdButton')}
      </div>
      <p class="fdNote">${current.id?'直接使用这套选图，未填写想法时会带入示例。':'创作时先确认你的想法，模板单独作为参考。'}融合使用模板原文，实验室使用适配版。</p>
      ${button('top','返回模板列表 ↑','fdLink fdReturn')}`;
    preview();
    if(move&&getComputedStyle($('.fdCols')).gridTemplateColumns?.split(' ').length===1){
      $('h3').focus({preventScroll:true});
      panel.scrollIntoView({block:'start'});
    }
  }
  function render(preserve=false){
    const on=s.online, result=s.result;
    const local=on?[]:matchesLocal(s.filter,ctx.idea,ctx.savedTemplates,s.category);
    const total=on?result.total:local.length;
    pages=on?result.pages:Math.ceil(total/10);
    if(!on&&s.page>pages)s.page=1;
    items=on?result.items:local.slice((s.page-1)*10,s.page*10);
    const status=waiting?'正在获取 prompts.chat 社区模板…':
      s.error?'社区库连接失败，已切回本地精选。'+button('online','重试','fdLink'):
      on?`${result.stale?'更新失败，显示缓存':'联网 · '+(result.partial?'部分收录':'社区库')} · ${esc(new Date(result.updatedAt).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}))} 更新 · ${result.indexed} 条中找到 ${total} 条 · ${sourceLink('community')}`:
      ctx.shelfFailed&&s.category==='saved'?'读取选图失败，请刷新后重试。':
      ctx.shelfLoading&&s.category==='saved'?'正在读取已保存的选图…':
      `共 ${total} 条 · ${s.category==='saved'?'复用选图无需再次调用 AI。':'联网时读取公开模板，在本机搜索。关键词和草稿不会发送给社区。'}`;
    $('.fdInfo').innerHTML=status;
    root.querySelectorAll('.fdSources button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.discover===(on||waiting?'online':'local'))));
    const tags=$('.fdTags'),network=on||waiting;
    if(tags.dataset.source!==(network?'online':'local')){
      tags.dataset.source=network?'online':'local';
      tags.innerHTML=network?['全部','论文','文案','海报','旅行','网站','会议'].map(word=>button(word==='全部'?'all':'tag',word)).join(''):
        [['all','全部'],['saved','AI 选图'],...Object.entries(categoryTitles),['tested','研究实测']].map(([id,label])=>button('group',label,'',`data-group="${id}"`)).join('');
    }
    tags.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(network?el.textContent===(s.filter||'全部'):el.dataset.group===s.category)));
    $('.fdForm button').textContent=network?'联网搜索':'搜索';
    $('.fdCols').hidden=waiting;
    if(waiting)return;
    $('.fdCols').classList.toggle('fdEmpty',!items.length);
    panel.hidden=!items.length;
    list.innerHTML=items.map((item,index)=>{
      const brief=on?item.text:item.tag;
      const art=item.id&&ctx.thumbnail?.(item.id);
      return button('select',`<span class="${art?'fdThumb':'fdMark fdMark-'+(item.cat||'online')}" aria-hidden="true">${art||I(item.cat||'web',18)}</span><span><strong>${esc(item.title)}</strong><small>${item.saved?'AI 选图 · ':''}${esc(brief.slice(0,100))}</small></span>`,'fdHit',`data-index="${index}"`);
    }).join('')||(!on&&s.category==='saved'&&!s.filter?
      `<div class="fdNone">${I('image',23)}<h3>${ctx.shelfFailed?'暂时无法显示选图':ctx.shelfLoading?'正在读取选图':'还没有保存的选图'}</h3><p>在「灵感探索」中保存 AI 设计的选图，下次可以在这里直接使用。</p>${button('all','查看全部模板','fdButton')}</div>`:
      `<div class="fdNone">${I('search',23)}<h3>没有找到匹配的模板</h3><p>换一个关键词，或试试其他来源。</p>
        ${button('all','查看全部','fdButton')} ${button(on?'local':'online',on?'查找本地精选':'联网搜索','fdGo')}</div>`);
    $('.fdPager').innerHTML=pages>1?`${button('prev','上一页','fdLink',s.page===1?'disabled':'')}<span>${s.page} / ${pages}</span>${button('next','下一页','fdLink',s.page>=pages?'disabled':'')}`:'';
    const retained=preserve&&current?items.findIndex(item=>key(item)===key(current)):-1;
    select(retained>=0?retained:items[s.index]?s.index:0,false,retained>=0);
  }
  async function refresh(online,page=1){
    pending?.abort();
    const query=input.value.trim();
    s.query=input.value;
    waiting=online;
    s.error=false;
    if(online){
      const controller=new AbortController();
      pending=controller;
      render();
      const timeout=setTimeout(()=>controller.abort(),11000);
      try{
        const result=await findCatalog(query,page,controller.signal);
        if(!alive()||pending!==controller)return;
        if(result.source!=='prompts.chat'||!Array.isArray(result.items)||result.items.length>10||
           ![result.total,result.pages,result.indexed,result.updatedAt].every(Number.isSafeInteger)||
           result.items.some(x=>typeof x?.title!=='string'||typeof x.text!=='string'))throw Error();
        // Only accept plain text from the network. All links and icon names are local.
        s.result={...result,items:result.items.map(({title,text})=>({title,text}))};
      }catch{
        if(!alive()||pending!==controller)return;
        s.error=true;
        online=false;
        page=1;
      }finally{clearTimeout(timeout)}
    }
    pending=null;
    waiting=false;
    s.online=online;
    s.filter=query;
    s.page=page;
    s.index=0;
    render();
  }
  $('.fdForm').onsubmit=event=>{event.preventDefault();refresh(Boolean(s.online||waiting))};
  root.oninput=event=>{
    const t=event.target;
    if(t===input)s.query=input.value;
    if(t.id==='fdGoal'){s.goal=t.value;preview()}
    if(t.id==='fdMethod'){
      s.edits[key(current)]=t.value;
      $('[data-discover=reset]').hidden=t.value===current.text;
      preview();
    }
  };
  root.onclick=event=>{
    const el=event.target.closest('[data-discover]');
    if(!el)return;
    const action=el.dataset.discover;
    if(action==='online'||action==='local')return refresh(action==='online');
    if(action==='group'){
      s.category=el.dataset.group;
      list.scrollTop=0;
      return refresh(false);
    }
    if(action==='all'||action==='tag'){
      if(action==='all')s.category='all';
      input.value=action==='all'?'':el.textContent;
      return refresh(Boolean(s.online||waiting));
    }
    if(action==='prev'||action==='next'){
      list.scrollTop=0;
      return refresh(Boolean(s.online),s.page+(action==='next'?1:-1));
    }
    if(action==='select')return select(Number(el.dataset.index),true);
    if(!current||waiting)return;
    if(action==='top'){
      list.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
      list.scrollIntoView({block:'nearest'});
      return;
    }
    if(action==='sample'||action==='idea'){
      $('#fdGoal').value=s.goal=action==='sample'?current.seed:ctx.idea;
      preview();
      return $('#fdGoal').focus();
    }
    if(action==='reset'){
      delete s.edits[key(current)];
      $('#fdMethod').value=current.text;
      el.hidden=true;
      preview();
      return $('#fdMethod').focus();
    }
    const {method:prompt,goal:idea,reference,adapted}=prepared();
    if(!prompt){$('#fdMethod').focus();return ctx.toast('请先填写模板内容，或还原原文。')}
    if(action==='copy')return ctx.copy(prompt);
    if(action==='adapted')return ctx.copy(adapted);
    if(action==='fusion')return ctx.open('fusion',{prompt,idea});
    if(action==='lab'){
      if(adapted.length>8000)return ctx.toast('适配版超过实验室的 8000 字上限，请精简后再试。');
      return ctx.open('lab',{prompt:adapted,idea});
    }
    if(action==='compose'){
      if(!idea&&current.id)$('#fdGoal').value=s.goal=current.seed;
      if(!idea&&!current.id){$('#fdGoal').focus();return ctx.toast('先写下想做的事。'+(current.seed?'也可以填入示例。':''))}
      if(reference.length>2000){
        $('#fdMethod').focus();
        return ctx.toast('参考方法含说明最多 2000 字，请精简至少 '+(reference.length-2000)+' 个字。');
      }
      ctx.compose(idea||current.seed,current.id&&prompt===current.text?'':reference,current.id);
    }
  };
  render();
  return ()=>{if(alive()&&!s.online&&!waiting)render(true)};
}
