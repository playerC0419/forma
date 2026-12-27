// Local travel sketches. Place names, dates and money come only from the brief.
// Scenes are examples; plan details are deliberately left to a verified itinerary.
import {values} from './preferences.js';

const themes = {
  街巷美食:{
    match:/美食|吃遍|好吃|小吃|吃当地|风味|餐馆|吃喝|当地菜|特色菜|吃到|吃货|探店/,
    title:'同一道菜的两种做法', subject:'一道当地风味', detail:'做法', point:'最想尝的那一口',
    scene:'拿同一种食材做线索。一家做得家常，另一家做法新鲜，你会想把哪种味道带回家？',
    nearby:'留意附近的一样招牌小吃', question:'同一种食材在这里还有什么做法？',
    instruction:'围绕饮食偏好与忌口筛选当地风味，标明等位太久时的替换项'
  },
  自然风光:{
    match:/自然|风光|风景|观景|看海|山水|日落|日出|公园|森林|风光摄影|户外|徒步|登山/,
    title:'等一束光', subject:'一处好风景', detail:'光影', point:'最想看的景色',
    scene:'选一处视野开阔的地方，先看远处的轮廓，再看光落在近处的纹理。给这幅画面多留一会儿。',
    nearby:'找个能看远景的角落', question:'光线换个方向，这里会变成什么颜色？',
    instruction:'按季节、光照与可达性选择观景点，天气不合适时给出可行替代'
  },
  人文艺术:{
    match:/人文|艺术|文化|建筑|古迹|历史|博物馆|美术馆|看展|文物|手艺|手作|非遗/,
    title:'跟着一个图案走', subject:'一处人文细节', detail:'来历', point:'最想亲眼看的细节',
    scene:'从一扇窗、一块招牌上的图案入手，再去找它今天的用法。街景里能找到几处呼应？',
    nearby:'留意沿途有趣的建筑细节', question:'这个图案从什么时候开始出现在这里？',
    instruction:'用可核实的历史线索串联人文看点，说明到现场具体看什么'
  },
  当地生活:{
    match:/当地生活|本地生活|当地人|居民|市井|早市|菜市场|烟火气|社区|街坊|街区|在地/,
    title:'借一天当地人的日常', subject:'一个日常生活片段', detail:'日常', point:'最想体验的当地日常',
    scene:'选一处公共空间坐一坐。有人带着刚买的东西经过，有人放慢脚步，看看这里的生活怎样展开。',
    nearby:'在公共空间感受当地的生活节奏', question:'住在这里的人平时在哪里度过空闲时间？',
    instruction:'围绕当地人的日常节奏选择对访客开放的公共空间，尊重居民生活'
  }
};
const neutral={
  title:'把地图缩小一圈',subject:'一片值得停留的街区',detail:'细节',point:'这次最期待的一站',
  scene:'把地图缩小到一片街区，挑出一处最想停留的地方。沿着它周围的小路，看看转角还藏着什么。',
  nearby:'就近选一处感兴趣的地方',question:'如果只能留下一个旅行片段，你会留下什么？',
  instruction:'按兴趣筛选最值得保留的体验，说明取舍依据'
};
const parties={
 独自出发:['一个人出发','想多待一会儿，计划就跟着改。','独自出发时，给出随时结束行程的返程选项。','自己做主的一天','「今天不用等谁，我想在这里多待一会儿。」'],
 两个人:['两个人一起','一人选一站，把彼此的心愿放进同一条线。','两个人各留一个可选项，按共同兴趣串联。','一人选一站','「你选第一站，接下来换我带路。」两个人各留一个小惊喜。'],
 朋友同行:['和朋友出发','有人想继续，有人想歇脚，约好一处再碰头。','朋友同行时，标明集合点及可自由活动的时段。','朋友轮流带路','「这段我来带路！」每人挑一个心愿，再把相邻的心愿连起来。'],
 全家同行:['一家人一起','谁想歇一歇，就在附近找个舒服的位置。','全家同行时，按体力较弱者调整距离，预留就近休息点。','全家的心愿清单','「这次你最想做什么？」把一家人的心愿放在一起，先挑大家都期待的一项。']
};
const paces={
 轻松闲逛:['日程留一块空白，喜欢就多待会儿。','轻松闲逛以少转场为先，给每段留出休息和临时停留的时间。','留白慢游'],
 高效游览:['把顺路的几站连起来，少绕一趟。','高效游览按开放时段和转场距离排序，标出最迟离开时间与可删站点。','顺路多看一站'],
 深度体验:['围绕同一条线索，往下多看一层。','深度体验以一个主题串联各站，给出能在现场观察或尝试的具体任务。','沿线索深挖']
};
const amount='[半零一二两三四五六七八九十百0-9]+';
const duration=new RegExp('('+amount+'\\s*(?:天|日(?=游|行程|旅行|自由行|度假|'+amount+'[晚夜]))(?:\\s*'+amount+'\\s*[晚夜])?)');
const negation=/(?:不想要|不要|不想|不去|不需要|不喜欢|不考虑|不含|不看|不逛|不吃|不安排|不用|不选|排除|避免|谢绝|拒绝|别去|去掉|取消|禁止|没有兴趣)(?:(?!只想|喜欢|更想|但是|主要|推荐|想要)[^，。；！？\n,;]){1,24}/g;
const compact=(v,max=40)=>String(v??'').replace(/\s+/g,' ').trim().slice(0,max);
const pick=(s,list,fallback)=>list.find(([re])=>re.test(s))?.[1]||fallback;

function readTrip(idea,selected,trip,manual={}){
 const text=String(idea??''), negative=(text.match(negation)||[]).join(' '), positive=text.replace(negation,' ');
 const explicit=String(selected?.['偏好']||'').split(/[、，,|/＋+\s]+/);
 const allowed=Object.entries(themes).filter(([,t])=>!t.match.test(negative));
 const interests=allowed.filter(([k])=>explicit.includes(k)).sort(([a],[b])=>explicit.indexOf(a)-explicit.indexOf(b));
 if(!interests.length&&!manual.偏好) interests.push(...allowed.filter(([,t])=>t.match.test(positive)));
 const partyKey=selected?.['同行人']||!manual.同行人&&pick(positive,[
   [/全家|爸妈|家人|一家|父母|带娃|亲子|带孩子|带老人|带小孩/,'全家同行'],
   [/朋友同行|和朋友|跟朋友|闺蜜|同学|和好友|和室友/,'朋友同行'],
   [/两个人|我们俩|两人|情侣|伴侣|对象|夫妻|男朋友|女朋友/,'两个人'],
   [/独自|一个人|单人|独行|独旅/,'独自出发']
 ]);
 const lowWalk=/少走路|少步行|不.{0,3}(?:多走|步行|爬坡|爬山|走太多|走太远|徒步)|轮椅|无障碍|行动不便/.test(text);
 const paceKey=selected?.['节奏']||!manual.节奏&&pick(positive,[
   [/慢游|轻松|慢慢|悠闲|休闲|松弛|闲逛/,'轻松闲逛'],
   [/高效|多玩几|多打卡|特种兵/,'高效游览'],
   [/深度|深入|沉浸/,'深度体验']
 ],lowWalk||/不赶|不要太累|别太累|不要特种兵/.test(text)?'轻松闲逛':'');
 const dest=compact(trip?.destination)||positive.match(/(?:前往|去|到|在)([\u4e00-\u9fff]{2,8}?)(?=玩|游玩|旅行|旅游|自助游|自由行|度假|出游|和朋友|和家人|带爸妈|带孩子|[半一二两三四五六七八九十0-9]|[，。,.]|$)/)?.[1]||'';
 const destination=/^(?:待定|未定|还没想好|随便|目的地|不知道|哪里|哪儿|当地|这里|那里|旅行|旅游|特色|周边|景点|一起|海边|山里|博物馆|公园|一个地方|还在考虑|体验|特色的小吃)$/.test(dest)?'':dest;
 const raw=compact(trip?.days,20)||positive.match(duration)?.[1]||'';
 const days=/^[半零一二两三四五六七八九十百0-9]+$/.test(raw)?raw+'天':raw;
 const budget=compact(trip?.budget)||positive.match(/(?:预算|花费|人均|总计)(?:约|是|为|控制在|不超过|在)?\s*[\d,.]+(?:\s*[万千kK])?(?:\s*(?:元|块|人民币|港币|港元|美元))?(?:左右|以内|以下)?/)?.[0]||'';
 const groups=values(partyKey).filter(k=>Object.hasOwn(parties,k));
 const speeds=values(paceKey).filter(k=>Object.hasOwn(paces,k));
 const party=groups.length>1?[
   '换个同行组合','保留共同的心愿，再看看哪些停留点需要调整。',
   '将'+groups.join('、')+'作为不同出行情景，共用一条基础路线，分别标出需要调整的站点和可能变化的费用项。'+groups.map(k=>parties[k][2]).join(''),
   '同一条路，换种走法','同一处风景，'+groups.join('、')+'时各有什么不同的玩法？'
 ]:parties[groups[0]];
 const pace=speeds.length>1?[
   '同一段路，随时可以多留一会儿，也可以继续往前。',
   '为'+speeds.join('、')+'分别标注可替换的时段安排，不把所有活动挤进同一天。'+speeds.map(k=>paces[k][1]).join(''),
   '随时切换节奏'
 ]:paces[speeds[0]];
 return {destination,days,budget,lowWalk,interests,party,pace};
}

export function tripDirections(idea,selected={},trip={},round=0,manual={}){
 const {destination,days,budget,lowWalk,interests,party,pace}=readTrip(idea,selected,trip,manual);
 const [main,second,third]=interests.map(([,t])=>t);
 const a=main||neutral,b=second||a,c=third||a;
 const place=destination&&Array.from(destination).length<=12?destination:'';
 const prefix=[place,days].filter(Boolean).join(' · ');
 const intro=prefix?prefix+'。':'';
 const pacing=pace?.[0]||'给计划留一点可以临时改变的余地。';
 const who=party?.[0]||'出发之前';
 const choices=party?.[1]||'临时改变主意，也能在原来的时间收尾。';
 const local=lowWalk?'选一处少走路就能抵达的地方。':'';
 const loop=lowWalk?'尽量缩短步行距离':'减少折返';
 const cap=budget?'把「'+budget+'」写在行程最上方，优先给最喜欢的体验留份额。':'把时间留给最想体验的一刻，其他项目留到现场再定。';
 const splice=second?'还可以'+second.nearby+'。':'';
 const stems=[
  [a.title,intro+a.scene+splice,'把'+a.subject+'作为主线。'+a.instruction+'。'+(second?'顺路搭配'+b.subject+'，避免为此大幅绕行。':'')],
  [pace?.[2]||'只订一个约会',local+(!main&&!pace?'先在日历上留一个不能错过的时刻，之前和之后都不排满。到了现场，想停就停，想换就换。':'从'+b.subject+'开始，'+(second?a.nearby:'把下一站放在附近')+'。'+pacing),
    '以'+b.point+'为基准，在同区选点，'+loop+'。给出顺序、转场和删减依据。'],
  [party?.[3]||'晴雨两种玩法',party?party[4]+'先从'+c.subject+'开始。':'晴天把'+c.point+'排在前面，下雨就换成就近、有遮蔽的体验，结束地点照旧。',
    (party?'照顾同行需求，优先安排'+c.point+'。'+party[2]:'围绕'+c.point+'设计晴雨两条可互换路线，标明切换条件和共同终点。')],
  ['带着一个问题出发','「'+b.question+'」让这个问题决定你在'+(place||'目的地')+'会在哪儿停下来。','用“'+b.question+'”组织路线。各站给出一个观察任务，最后将线索连起来。'],
  ['随时能收尾',who+'，先完成'+a.point+'。'+choices,'以'+a.subject+'为必选项。为每段设置自然的结束位置，注明从那里如何前往终点。'],
  [budget?'每一笔都花得值':'留给最爱的一刻',cap+'比如，专门留出一段时间，'+c.nearby+'。','按'+(budget?'预算「'+budget+'」':'可用时间')+'衡量每项体验的代价，把'+c.point+'放在前面，说明哪些花费能省下。'],
  ['倒着排行程','先定好最晚回程的时刻，往前留足转场时间，再把最好的时段留给'+a.subject+'。','按结束时间倒排关键节点。先排'+a.point+'，再给出可选项的最晚出发时间。'],
  ['同一站，两种距离','先看全貌，再靠近一点，看看'+b.detail+'。'+pacing,'围绕'+b.subject+'安排从整体到局部的两个观察角度，尽量在同一地点完成。'],
  ['给意外留个位置',intro+'有一段行程不写死。到了现场，再决定是继续探索，还是'+c.nearby+'。','每天留出一段机动时间。围绕'+c.subject+'准备就近选项，说明何时适合临时加入。'],
  ['一张旅行明信片','「今天最想分享的，是'+a.subject+'。」从这句话出发，去找旅行里最有记忆点的那个瞬间。','以'+a.subject+'为核心，挑出最能代表目的地的片段。每站留一句写给朋友的观察提示。'],
  ['只做一次选择','「现在想继续，还是歇一歇？」体验完'+b.subject+'再问自己，后半段只需在两个选项里选一个。','把'+b.subject+'放在前半段。随后提供精力充足和想放松两种分支，交代衔接方式。'],
  ['把惊喜留到最后',who+'，先从附近一个小细节开始，在最合适的时间遇见'+c.point+'。','从容易参与的体验开始，为'+c.point+'逐步铺垫。结尾预留离场时间，并给出无法成行时的备选。']
 ];
 const start=(Math.max(0,Math.floor(Number(round)||0))%4)*3;
 return stems.slice(start,start+3).map(([title,preview,guide])=>({title,preview,guide}));
}

export function tripInstructions(idea,selected={},trip={},manual={}){
 const {destination,days,budget,lowWalk,interests,party,pace}=readTrip(idea,selected,trip,manual);
 const scope=[destination,days].filter(Boolean).join(' · ');
 const missing=[!destination&&'目的地',!days&&'可用天数'].filter(Boolean);
 const start=(scope?'根据「'+scope+'」安排行程。':'')+(missing.length?'先从原始要求核对'+missing.join('和')+'，若仍不明确，只追问最影响路线的一项。':'');
 const focus=interests.length?(interests.length>1?'按位置串联'+interests.map(([k])=>k).join('、')+'，时间不足的项目列为可替换项。':'')+interests.map(([,t])=>t.instruction+'。').join(''):neutral.instruction+'。';
 const method=start+focus+(party?.[2]||'')+(pace?.[1]||'按地理位置串联站点，给转场留出余量。')+(lowWalk?'优先减少步行，列出步行距离、休息点和省力替代方案。':'');
 const cost=budget?'按「'+budget+'」列分项估算和合计，注明币种、人均或总额及费用范围，口径不明时先核对。':'列出主要花费，预算未给时不假设消费档次。';
 const deliver=(days?'为「'+days+'」的行程制作分时路线表':'按可用时段给出路线表')+'，写明各站亮点、停留时长、交通耗时、可删项和替代方案。'+cost;
 const checks='核对到离时间、绕行和硬性限制'+(budget?'，确认开销在预算内':'')+'。开放时段、票价、交通和预约要求注明来源与核实日期，不能核实的标为待查。';
 return {method,deliver,checks};
}
