// Editorial miniatures. Every scene is assembled from static paths, never prompt text.
const ink='#253455', paper='#fffcf1', white='#fff', coral='#f46d4c', berry='#a33455', jade='#0c877d', mint='#80dfbc', denim='#3565c7', sky='#8bbdef', gold='#ffc24c', violet='#8861cf', lilac='#baa1ef', soot='#273049', slate='#869ab2';
const palettes=[
 ['#ffecd2','#ffb398',berry],['#c9f8e1','#89d6ce',jade],['#e5f3ff','#93bdef',denim],
 ['#f1e9ff','#c8aaef',violet],['#fff4c0','#ffd174',coral],['#c5e5ff','#86add0','#22486c']
];
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const wrap=(x,y,angle,s,body)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`;
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const pen=(d,c=ink,w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const oval=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const dot=(x,y,r,c)=>oval(x,y,r,r,c);
const box=(x,y,w,h,c,r=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const label=(x,y,v,s,c)=>`<text text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="${s}" fill="${c}" x="${x}" y="${y}">${v}</text>`;
const tile=(x,y,w,h,c=paper,r=5)=>box(x+4,y+6,w,h,'#1b285722',r)+box(x,y+2,w,h,'#263d6640',r)+box(x,y,w,h,c,r)+box(x+3,y+1,w-6,1.5,'#ffffff63');
const glint=(x,y,s=1,c=white)=>wrap(x,y,0,s,path('M0-10 Q1-1 9 0 Q1 1 0 10 Q-1 1-9 0 Q-1-1 0-10',c));
const ticks=(x,y,c=jade,s=1)=>wrap(x,y,0,s,pen('M-5 0l4 4 7-9',c,3));
const seal=(x,y,c=jade,r=15)=>dot(x+2,y+3,r,'#14245125')+dot(x,y,r,c)+ticks(x,y,white,r/9);
const star=(x,y,s=1,c=gold)=>wrap(x,y,-12,s,path('M0-10L3-3 11-2 5 3 7 11 0 7-7 11-5 3-11-2-3-3Z',c));
const copy=(x,y,w,n,c=slate,gap=6)=>repeat(n,i=>box(x,y+i*gap,[1,.8,.94,.63][i%4]*w,2.8,c,1.4));
const grid=(x,y,w,h,n,m,c='#aabad2')=>repeat(n+1,i=>box(x,y+h*i/n,w,1,c))+repeat(m+1,i=>box(x+w*i/m,y,1,h,c));
const bars=(x,y,arr,colors=[jade,denim,gold,coral],w=9)=>arr.map((h,i)=>box(x+i*(w+4),y-h,w,h,colors[i%colors.length],2)).join('');
const ring=(x,y,r,c)=>dot(x,y,r,c)+dot(x,y,r*.63,paper);
const pie=(x,y,r)=>dot(x,y,r,denim)+path(`M${x} ${y}v${-r}a${r} ${r} 0 0 1 ${r} ${r}Z`,gold)+path(`M${x} ${y}h${r}a${r} ${r} 0 0 1 ${-r} ${r}Z`,coral);
const tracing=(x,y,s=1)=>wrap(x,y,0,s,grid(0,0,58,29,3,4,'#d4dfea')+path('M0 26L12 16 25 22 36 7 48 15 58 0V29H0Z','#81dbce89')+pen('M0 26L12 16 25 22 36 7 48 15 58 0',jade,3)+dot(36,7,4,gold)+dot(58,0,4,coral));
const sheet=(x,y,angle,s,c=jade,content='')=>wrap(x,y,angle,s,tile(0,0,65,81)+box(8,8,32,6,c,2)+box(8,18,48,2,'#b6c2cf')+(content||copy(8,28,48,7)));
const pencil=(x,y,angle=-20,s=1,c=gold)=>wrap(x,y,angle,s,box(-4,-35,9,65,'#24326430',2)+box(-6,-39,11,66,c,2)+box(-4,-34,3,61,'#ffffff6a')+box(-6,-40,11,9,coral,2)+box(-6,-33,11,5,slate)+path('M-6 27H5L0 41Z','#ffdbad')+path('M-2 35H2L0 41Z',ink));
const lens=(x,y,s=1,a=-32,c=ink)=>wrap(x,y,a,s,box(-4,20,10,33,c,4)+box(-1,25,3,21,'#ffffff46')+box(-5,24,12,6,gold)+dot(0,0,26,'#26264d39')+dot(0,-2,26,c)+dot(0,-2,21,'#dcfafb')+path('M-19-7Q-14-26 5-21L-14 11Z',white)+pen('M-15-10Q-10-18 1-18','#a0cdd8',2));
const pageStack=(x,y,a,s,c=jade)=>wrap(x,y,a,s,box(-1,4,71,21,'#273a6533',5)+box(-2,0,72,21,c,5)+box(5,3,63,15,paper,3)+copy(9,6,58,2,'#c4bcc2',5)+box(0,1,7,19,c,4)+box(1,2,2,15,'#ffffff50'));
const book=(x,y,a,s,c=denim)=>wrap(x,y,a,s,tile(0,0,61,77,c,4)+box(4,68,57,8,paper,3)+box(8,70,51,1.5,'#c9c0ad')+box(5,0,2,69,'#ffffff50')+box(13,12,35,5,paper)+copy(13,22,27,2,'#ffffffa8')+path('M40 62H50V84L45 79L40 84Z',gold));
const openBook=(x,y,a,s)=>wrap(x,y,a,s,
 path('M-58-29Q-31-38 0-25Q33-38 58-29V34Q29 27 0 40Q-30 27-58 34Z',ink)+
 path('M-54-33Q-26-43 0-28Q29-43 54-33V28Q27 18 0 34Q-28 18-54 28Z',paper)+
 path('M-8-32L0-28 7-32V30L0 34-8 30Z','#f4e6d8')+
 pen('M0-28V32','#ddbbac',1.5)+box(-46,-23,26,5,coral)+copy(-46,-12,33,6)+copy(10,-22,33,7)+path('M21-36H30V-10L25-15L21-10Z',jade));
const coffee=(x,y,s=1)=>wrap(x,y,0,s,dot(2,3,21,'#27364e22')+dot(0,0,21,white)+box(10,-4,13,9,paper,4)+dot(0,0,15,'#bfa489')+dot(0,-1,15,paper)+dot(0,-1,12,'#733728')+pen('M-7-5Q-3-11 4-8','#d69e69',2));
const landscape=(x,y,w,h)=>wrap(x,y,0,1,box(0,0,w,h,'#ffe3b3',3)+dot(w*.68,h*.33,h*.22,coral)+path(`M0 ${h*.8}L${w*.34} ${h*.23}L${w*.73} ${h}H0Z`,jade)+path(`M${w*.29} ${h}L${w*.8} ${h*.46}L${w} ${h*.7}V${h}Z`,denim));
const cursor=(x,y,s=1,c=gold)=>wrap(x,y,-14,s,path('M0 0V31L7 23L14 38L21 34L13 21H26Z',ink)+path('M2 4V26L8 20L15 35L18 33L11 19H21Z',c));
const browser=(x,y,a,s,body,bg=paper)=>wrap(x,y,a,s,tile(0,0,111,75,bg,6)+box(0,0,111,13,ink,5)+box(0,6,111,7,ink,0)+[coral,gold,mint].map((c,i)=>dot(8+i*8,7,2.2,c)).join('')+box(34,5,56,4,'#657492',2)+body);
const code=(x=9,y=21)=>wrap(x,y,0,1,repeat(6,i=>box(0,i*8,4,3,'#72809c')+box(9+[0,6,12,12,6,0][i],i*8,[23,15,12,21,11,7][i],i%2?3:4,[mint,lilac,gold][i%3])+box(39+(i%2)*6,i*8,[25,40,18,36,22,11][i],3,i===1?coral:sky)));
const rack=(x,y,s=1,n=3)=>wrap(x,y,0,s,repeat(n,i=>wrap(0,i*20,0,1,path('M0 0L18-11H98L80 0Z','#94b1cc')+path('M80 0L98-11V6L80 17Z','#344970')+box(0,0,80,18,i%2?'#374e74':ink,2)+dot(10,9,3,mint)+dot(19,9,3,i===0?gold:mint)+repeat(7,j=>box(40+j*5,5,2.4,8,'#97abc1')))));
const phone=(x,y,a,s)=>wrap(x,y,a,s,tile(0,0,35,63,ink,6)+box(3,3,29,57,paper,4)+box(12,3,11,3,ink)+landscape(5,10,25,19)+copy(6,34,23,3,slate,4)+box(6,49,22,6,coral,3));
const plant=(x,y,s=1)=>wrap(x,y,0,s,path('M0 0Q-33-8-22-25Q-6-24 0 0',jade)+path('M0 0Q-10-37 6-41Q20-25 0 0','#418e5f')+path('M0 0Q4-22 25-22Q27-5 0 0','#7cad60')+path('M-15-2H15L11 21H-10Z',coral)+box(-17,-3,34,6,'#ff9e68',2));
const tasks=(x,y,c=jade)=>wrap(x,y,0,1,repeat(4,i=>box(0,i*13,8,8,i<3?c:'#d4e2ed',2)+(i<3?ticks(4,i*13+4,white,.5):'')+copy(13,i*13+2,[34,26,30,23][i],1,slate)));
const compass=()=>wrap(92,57,-16,.9,dot(3,5,45,'#0b275849')+dot(0,0,46,ink)+dot(0,0,42,gold)+dot(0,0,38,paper)+repeat(24,i=>wrap(0,0,i*15,1,box(-1,-36,2,i%3?4:8,ink)))+path('M0-30L11 0H-11Z',coral)+path('M0 30L11 0H-11Z',denim)+path('M0-30V30L11 0Z','#251b4833')+dot(0,0,5,ink));
const bubble=(x,y,a,s,c,body)=>wrap(x,y,a,s,tile(0,0,77,46,c,13)+path('M15 44L13 58 31 44Z',c)+body);
const cap=(x,y,a,s)=>wrap(x,y,a,s,oval(0,10,24,12,ink)+box(-24,-4,48,16,ink)+path('M-44-8L0-28 44-8 0 13Z','#405581')+pen('M1-8L32 1V24',gold,3)+path('M32 18L27 34H37Z',gold)+dot(0,-8,4,gold));
const flask=(x,y,s)=>wrap(x,y,0,s,
  path('M-10-35H10V-11L32 24Q36 35 25 35H-25Q-36 35-32 24L-10-11Z',paper)+
  box(-14,-40,28,8,ink,3)+box(-6,-32,12,22,'#b6dcf3',2)+
  path('M-15 4Q-5-3 4 2T18 8L29 26Q30 31 24 31H-24Q-31 31-28 25Z',jade)+
  path('M-25 21Q-13 28 4 18T24 18L29 26Q30 31 24 31H-24Q-31 31-28 25Z','#165a74')+
  dot(-8,14,4,mint)+dot(2,7,2,white)+dot(12,23,3,mint)+pen('M-19 22l7-12',white,3));
const quoteMarks=(x,y,s,c)=>wrap(x,y,0,s,repeat(2,i=>wrap(i*18,0,0,1,
  path('M0 0H14V10Q14 22 1 24V18Q8 16 7 11H0Z',c))));
const nib=(x,y,a,s)=>wrap(x,y,a,s,
  box(-8,-45,16,45,ink,6)+box(-4,-41,3,37,'#647eaa')+box(-10,-8,20,7,gold,2)+
  path('M-8-1H8L13 13L0 36L-13 13Z',gold)+path('M0 0H8L13 13L0 36Z','#e59729')+
  dot(0,12,3,ink)+pen('M0 12V35',ink,2));

const scenes={
  目标:{
   梳理思路:[2,()=>wrap(87,55,-5,1,tile(-56,-38,112,76)+pen('M-41-13C-33 4-10-21-6-3S26-5 34-16M-41 19Q-15 31-5 4Q3 22 30 19',ink,2.5)+[[-41,-19,coral],[-39,18,gold],[32,-18,denim],[32,19,mint]].map(([x,y,c])=>tile(x-11,y-8,22,16,c,3)).join('')+dot(-3,0,13,jade)+glint(-3,0,1,white))+pencil(145,65,23,.88)],
   制定计划:[0,()=>wrap(43,18,-4,1,tile(0,0,91,77)+box(0,0,91,18,coral,4)+box(0,12,91,6,coral)+repeat(5,i=>box(11+i*17,-5,5,14,ink,3))+grid(8,25,75,43,3,5)+[0,3,7,11].map(i=>box(11+(i%5)*15,28+Math.floor(i/5)*14,10,9,i===7?gold:'#9ddbd2',2)).join('')+ring(61,46,10,berry))+seal(134,81,jade,18)],
   比较方案:[1,()=>sheet(21,22,-5,.87,denim,bars(8,65,[18,36,23],[sky,denim,jade]))+sheet(106,17,5,.87,coral,bars(8,65,[33,15,30],[gold,coral,berry]))+dot(91,55,16,ink)+label(91,60,'VS',13,white)],
   发现新方向:[4,()=>wrap(20,19,4,1,path('M0 2L49-8 90 3 135-8V68L90 78 49 68 0 78Z',paper)+path('M49-8L90 3V78L49 68Z','#ebd8af')+pen('M5 5Q13 47 52 24T133 57',sky,8)+pen('M10 53Q41 14 99 51T128 11',jade,3))+compass()+glint(140,31,1.2,white)]
  },
  详细程度:{
   一句话概括:[3,()=>bubble(35,23,-5,1.36,paper,label(14,26,'“',23,violet)+box(21,20,42,6,ink,3)+label(69,37,'”',23,violet))+star(137,73,1.3)],
   简短清晰:[1,()=>wrap(34,26,-4,1,tile(0,0,102,68)+box(12,12,31,7,jade)+copy(12,30,74,3,slate,9)+box(11,36,61,8,'#ffd25c88'))+pencil(139,51,28,.83,gold)],
   分步详述:[4,()=>repeat(3,i=>wrap(21+i*44,53-i*19,-4,1,tile(0,0,48,47,paper)+dot(13,13,9,[coral,jade,denim][i])+label(13,17,i+1,12,white)+copy(7,28,35,3,slate,5)))+pen('M77 92H103V75H130V60H157',ink,2.8)],
   深入分析:[2,()=>sheet(26,22,-8,1,coral,pie(32,46,18)+copy(7,70,45,1))+sheet(78,9,8,1.05,denim,tracing(7,26,.85)+copy(7,61,48,2))+lens(101,57,.94,-50)+tracing(88,48,.5)]
  },
  呈现方式:{
   要点清单:[4,()=>wrap(49,14,-5,1.12,tile(0,0,68,78,ink)+box(4,5,60,68,paper)+box(21,-4,26,12,jade,4)+tasks(11,16))+pencil(131,57,20,.94,coral)],
   对照表格:[2,()=>wrap(27,23,-4,1,tile(0,0,120,76)+box(8,7,104,13,denim)+box(8,20,35,47,'#d0e0f8')+grid(8,20,104,47,3,3)+repeat(3,i=>copy(13,26+i*16,21,1,denim)+ticks(60,27+i*16,jade,.85)+(i===1?ticks(95,27+i*16,jade,.85):box(90,26+i*16,9,3,coral))))+star(151,80,1)],
   时间线:[1,()=>pen('M0 58H180',ink,4)+[coral,denim,jade].map((c,i)=>wrap(38+i*52,58,0,1,pen(i===1?'M0 0V23':'M0 0V-23',ink,2)+dot(0,0,9,ink)+dot(0,0,6,c)+wrap(-21,i===1?15:-46,0,1,tile(0,0,42,29)+box(6,5,17,5,c)+copy(6,14,29,2)))).join('')],
   完整报告:[3,()=>sheet(51,8,10,1.08,denim)+sheet(37,19,-9,1.12,berry,landscape(8,25,48,27)+copy(8,60,47,3))+coffee(141,71,.93)],
   逐段解读:[1,()=>sheet(36,15,-4,1.12,jade,copy(8,25,49,4)+copy(8,56,46,3)+box(7,28,45,10,'#fcca6180')+box(7,54,40,8,'#64cabc70'))+bubble(96,24,6,.71,ink,copy(10,12,55,3,paper,9))+pencil(126,76,44,.65)],
   汇报大纲:[0,()=>pen('M89 58L53 105M89 58L125 105M89 72V103',ink,5)+tile(34,14,111,67)+box(30,10,119,7,ink,3)+box(30,78,119,6,ink,3)+pie(65,46,19)+box(92,29,37,6,berry)+copy(92,43,39,4)+plant(151,87,.62)],
   证据对照表:[5,()=>wrap(26,20,-4,1,tile(0,0,123,79)+box(8,8,107,12,jade)+grid(8,21,107,48,3,3)+repeat(3,i=>copy(13,25+i*16,22,2,slate,4)+box(46,24+i*16,[21,13,25][i],8,[gold,coral,denim][i])+ticks(94,28+i*16,jade,.8)))+lens(123,64,.84,-43)+ticks(123,63,jade,1.6)]
  },
  论文类型:{
   研究论文:[2,()=>sheet(34,15,-4,1.07,denim,bars(9,57,[13,26,18,32],[sky,denim,coral,gold],8)+copy(9,65,44,2))+flask(123,65,.94)+dot(131,18,5,white)+dot(115,12,3,mint)],
   综述论文:[3,()=>sheet(28,28,-15,.68,coral)+sheet(67,9,0,.73,jade)+sheet(110,15,14,.69,denim)+openBook(90,71,0,.83)+box(99,55,32,22,paper)+quoteMarks(104,57,.73,violet)],
   学位论文:[1,()=>pageStack(38,78,-4,1.04,berry)+wrap(89,11,9,1,tile(0,0,62,80,ink)+box(5,0,3,80,'#576b90')+box(15,11,38,4,gold)+copy(16,21,33,2,paper)+path('M28 49H44V73L36 67L28 73Z',coral)+dot(36,48,13,gold)+star(36,48,.81,paper))+cap(61,48,-9,.95)],
   课程论文:[4,()=>wrap(42,14,-4,1,tile(0,0,83,84)+grid(12,11,63,66,7,6,'#d4e5ec')+pen('M19 6V78','#f6b5af',1.7)+repeat(6,i=>box(-4,9+i*12,12,5,ink,2.5))+copy(25,23,44,5,slate,9)+box(24,50,32,7,'#f9b93677'))+pencil(132,63,21,.98,jade)+wrap(111,31,9,1,dot(0,0,20,coral)+label(0,7,'A+',19,paper))]
  },
  现有材料:{
   初步想法:[3,()=>wrap(89,51,7,1,
     repeat(7,i=>wrap(0,0,-120+i*40,1,pen('M0-39V-45',paper,4)))+
     path('M-15 26Q-15 20-24 10A29 29 0 1 1 24 10Q15 20 15 26Z',gold)+
     pen('M-18-9Q-14-20-3-21',paper,5)+pen('M-5 26L-10 1L-3 6L2 0L9 6L5 26',coral,3)+
     box(-14,24,28,15,ink,4)+box(-8,36,16,7,ink,3)+box(-14,29,28,3,slate))+glint(135,64,1.25)+star(45,30,.72)],
   参考文献:[0,()=>pageStack(36,75,-2,1.07,denim)+pageStack(26,47,2,1.23,berry)+pageStack(38,24,-2,1.12,jade)+path('M54 35H65V62L59 56L54 62Z',gold)+bubble(88,19,7,.92,ink,quoteMarks(22,12,1,paper))],
   研究数据:[1,()=>wrap(28,18,-3,1,tile(0,0,118,79)+box(0,0,118,14,jade,4)+box(0,9,118,5,jade)+repeat(3,i=>dot(i*8+8,7,2.3,[paper,mint,gold][i]))+
     grid(7,21,104,51,4,6,'#c9dce1')+bars(14,70,[13,25,19,31,25,40],[sky,denim,jade],11)+
     pen('M19 49L34 36L49 43L64 29L79 36L94 21',ink,2.7)+dot(94,21,5,coral))+pie(133,76,21)],
   已有初稿:[5,()=>sheet(44,16,-7,.95,coral)+sheet(72,12,8,1.06,denim,copy(8,26,48,3)+copy(8,47,43,4)+box(7,37,30,5,'#ffd04c8f'))+wrap(124,16,8,1,pen('M-8 10V0a8 8 0 0 1 16 0V18a5 5 0 0 1-10 0V5',jade,3))+pencil(46,66,-24,.91)]
  },
  写作任务:{
   确定选题:[0,()=>sheet(27,20,-7,.9,violet)+dot(94,58,42,berry)+dot(94,58,34,paper)+dot(94,58,26,coral)+dot(94,58,17,paper)+dot(94,58,9,berry)+pen('M94 58L140 20',ink,5)+path('M124 33L128 18L147 7L145 19L159 20L140 34Z',jade)+path('M124 33L145 19L159 20L140 34Z','#155a68')],
   搭建提纲:[2,()=>pen('M90 35V50M39 64V50H141V64M90 50V64',ink,3)+
     tile(58,12,64,26,ink)+box(71,22,38,5,paper,2)+
     [jade,denim,coral].map((c,i)=>wrap(18+51*i,61,0,1,tile(0,0,42,35)+box(0,0,42,9,c,3)+copy(6,15,31,3,slate,5))).join('')],
   起草正文:[4,()=>wrap(38,16,-4,1,tile(0,0,94,84)+box(12,11,33,7,jade)+copy(12,28,68,3)+copy(12,51,59,2)+
     pen('M12 70Q30 59 26 69T44 65Q52 62 50 67T65 67',denim,2.5))+nib(128,51,36,1.04)+glint(78,36,.86)],
   修改润色:[1,()=>sheet(35,15,-4,1.09,jade,copy(8,26,48,3)+copy(8,49,47,4)+pen('M7 36H43M24 61L35 60L40 65',coral,2.7))+pencil(122,40,49,1,coral)+seal(128,79,jade,19)+glint(148,53,.82)]
  },
  阅读目的:{
   快速理解:[4,()=>openBook(87,58,2,.95)+wrap(103,43,11,1,path('M-10-30H16L1-8H16L-16 34-8 7H-21Z',ink)+path('M-8-27H10L-5-5H10L-10 20-4 4H-17Z',gold))+glint(136,32,.9)],
   文献综述:[3,()=>pageStack(37,75,-4,1.18,denim)+pageStack(29,43,3,1.21,coral)+pageStack(43,23,0,1.08,jade)+book(106,14,12,1,berry)+star(139,54,1.2)],
   方法复核:[1,()=>sheet(36,13,1,1.1,jade,tasks(8,24))+lens(110,55,1.07,-45)+ticks(110,52,jade,1.8)],
   寻找研究空白:[2,()=>wrap(33,24,-6,1,tile(0,0,104,76)+repeat(3,j=>repeat(4,i=>box(8+i*23,8+j*21,19,17,i===2&&j===1?'#eff2fa':[denim,sky,mint][(i+j*2)%3],4))))+lens(95,53,.89,-47)+label(95,59,'?',25,ink)]
  },
  阅读深度:{
   入门解释:[0,()=>openBook(91,65,-5,.9)+bubble(32,15,-7,.67,jade,label(38,31,'Aa',27,paper))+star(135,33,1.36)],
   研究生水平:[2,()=>pageStack(41,75,0,1.28,jade)+pageStack(55,50,2,1.2,coral)+cap(91,35,-4,1.12)],
   同行评审:[3,()=>sheet(43,15,-5,1.1,violet,copy(8,25,48,6)+pen('M7 35L50 34M7 47H39',coral,2))+pencil(129,42,35,.92,coral)+seal(125,80,jade,18)]
  },

  技术偏好:{
   Python:[2,()=>browser(20,20,-4,.91,code(),soot)+wrap(100,22,8,1,tile(0,0,61,63,paper,13)+path('M16 21V13Q16 6 29 6Q43 6 43 14V24Q43 30 37 30H22Q15 30 15 38V42H11Q4 42 4 31Q4 21 12 21Z','#366b9f')+path('M45 41V49Q45 56 32 56Q18 56 18 48V38Q18 33 24 33H39Q46 33 46 25V21H50Q57 21 57 32Q57 41 49 41Z',gold)+dot(24,12,2,white)+dot(37,50,2,white))],
   JavaScript:[4,()=>browser(34,17,2,1,code(),soot)+wrap(19,40,-9,1,tile(0,0,58,58,'#fbd737')+label(32,48,'JS',32,ink))+cursor(123,55,.91,white)],
   TypeScript:[5,()=>repeat(3,i=>wrap(38+i*24,22-i*2,-8+i*7,1,tile(0,0,67,69,[paper,ink,denim][i])+label(33,46,['{ }','&lt;/&gt;','TS'][i],32,white)))+seal(127,85,jade,14)],
   原生实现:[1,()=>wrap(87,54,-8,1,repeat(9,i=>box(-58,5*i-20,116,2.5,gold)+box(6*i-24,-45,2.5,90,gold))+tile(-45,-36,90,72,ink,7)+box(-37,-29,74,58,'#354e6b',4)+label(0,10,'&lt;/&gt;',29,mint))+glint(135,62)]
  },
  使用环境:{
   浏览器:[3,()=>browser(29,21,-4,1.04,landscape(8,22,52,44)+box(66,23,32,6,violet)+copy(66,35,35,3)+box(66,56,20,8,coral,4))+cursor(109,64,.84)],
   Windows:[2,()=>wrap(32,12,0,1,tile(0,0,116,76,ink)+box(5,5,106,65,denim)+path('M5 56Q75 72 111 7V70H5Z','#568fee')+repeat(4,i=>box(37+(i%2)*22,16+Math.floor(i/2)*22,20,20,white,0))+path('M50 76H66L70 87H46Z',ink)+box(33,87,50,4,ink))],
   跨平台:[1,()=>browser(21,15,-3,1,landscape(6,18,99,51))+phone(121,27,5,1.16)+phone(28,52,-9,.8)],
   服务器:[5,()=>rack(29,30,1.13)+wrap(123,73,0,1,oval(0,4,30,13,white)+dot(-9,-5,14,white)+dot(8,0,12,white)+dot(-22,4,10,white)+dot(22,4,10,white)+repeat(3,i=>dot(i*10-10,5,2.5,jade)))]
  },
  交付范围:{
   实现思路:[4,()=>wrap(27,22,-4,1,tile(0,0,113,74)+grid(5,5,103,63,7,11,'#eee8df')+pen('M23 18V52H90V18H23M56 18V52',denim,2.5)+box(11,10,27,16,jade,4)+box(76,9,26,18,denim,3)+dot(56,52,11,coral))+pencil(142,62,25,.87)],
   可运行原型:[1,()=>browser(28,20,-3,1,landscape(6,18,99,50))+dot(84,60,23,ink)+path('M77 47V73L98 60Z',white)+cursor(118,62,.86)],
   源码和测试:[3,()=>browser(20,20,-5,1,code(),soot)+wrap(108,25,7,.84,tile(0,0,65,75)+tasks(11,12))+seal(129,84,jade,14)],
   排查清单:[2,()=>sheet(33,12,4,1.12,denim,tasks(9,24))+lens(112,48,1.04,-39)+label(112,54,'?',24,denim)],
   最小修复:[0,()=>browser(32,16,3,1,code(),soot)+wrap(92,58,-31,1,tile(-46,-14,92,28,'#ffbd7f',14)+box(-15,-12,30,24,'#fce2af',5)+repeat(6,i=>dot(22+7*(i%3),i<3?-4:4,1.5,'#c9754c')+dot(-22-7*(i%3),i<3?-4:4,1.5,'#c9754c')))+glint(49,44,1.3)],
   修复与回归测试:[1,()=>browser(26,17,-3,1.04,tracing(8,29,1.17)+copy(83,26,20,6,slate))+wrap(129,71,-10,1,dot(0,0,26,jade)+pen('M9-14A17 17 0 1 0 17 1',paper,3)+path('M11-20L14-9 2-10Z',paper)+ticks(0,0,white,1.2))]
  },
  排查范围:{
   前端:[0,()=>browser(31,15,2,1.04,landscape(7,18,55,32)+copy(7,55,48,2)+box(68,19,37,48,ink)+wrap(70,22,0,.36,code()))+lens(65,64,.94,-45,berry)+landscape(50,52,30,21)],
   服务端:[3,()=>rack(15,30,.94)+browser(77,43,-4,.74,code(),soot)+dot(144,87,10,gold)+label(144,93,'!',17,ink)],
   本地环境:[4,()=>wrap(27,25,0,.97,tile(0,0,104,65,ink)+box(6,5,92,54,soot)+label(24,25,'&gt;_',17,mint)+copy(14,35,62,3,sky)+path('M0 65H104L115 75H-10Z','#687998')+box(-10,75,125,4,ink))+plant(145,81,.85)],
   数据层:[2,()=>repeat(3,i=>wrap(81,26+23*i,0,1,box(-39,0,78,15,[denim,jade,violet][i],0)+oval(0,15,39,12,[denim,jade,violet][i])+oval(0,0,39,12,[sky,mint,lilac][i])+dot(24,15,3,gold)))+lens(122,68,.72,-50)+grid(113,61,18,12,2,2,denim)]
  },
  优先级:{
   先复现:[3,()=>browser(21,23,-8,.79,code(),soot)+browser(74,34,5,.8,code(),soot)+dot(91,56,23,paper)+pen('M102 50A13 13 0 1 0 103 61',denim,4)+path('M105 42L106 56 93 53Z',denim)],
   优先止损:[0,()=>browser(23,16,-3,.99,path('M6 31L32 25 56 39 70 34 100 66H6Z','#ffc9af')+pen('M6 31L32 25 56 39 70 34 100 66',coral,4))+wrap(120,63,8,1,path('M0-35L29-23V-3Q29 20 0 37Q-29 20-29-3V-23Z',berry)+box(-11,-13,8,25,paper,3)+box(3,-13,8,25,paper,3))],
   定位根因:[1,()=>browser(23,21,-5,1.03,code(),soot)+lens(98,51,1.17,-47)+dot(98,49,15,coral)+dot(98,49,10,white)+dot(98,49,6,berry)]
  }
};
export function workPicture(key,value,uid){
 const scene=Object.hasOwn(scenes,key)&&scenes[key][value];
 if(!Array.isArray(scene))return '';
 const [palette,draw]=scene, [a,b,c]=palettes[palette];
 const id='wp'+String(uid??'').replace(/[^a-z0-9_-]/gi,'');
 const bg=`<defs><linearGradient id="${id}" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
 const backdrop=bg+box(0,0,180,112,'url(#'+id+')',0)+path('M-8 100L190 46V112H-8Z',c+'15')+oval(94,94,69,7,c+'21')+glint(21,28,.75)+glint(156,68,.7)+dot(14,42,2,c+'64')+dot(159,80,2.5,white);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${backdrop}${draw()}</svg>`;
}
