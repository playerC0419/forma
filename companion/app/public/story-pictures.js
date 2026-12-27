// Small editorial scenes. All the geometry and glyphs come from this module.
const ink='#22294e',paper='#fff8e7',gold='#ffbd44',poppy='#eb593d',teal='#087e78',leaf='#529647',rose='#f59192',blue='#3858b4',violet='#955295',skin='#ef9864',cream='#ffe1ae';
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const r=(x,y,w,h,c,k=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${k}" fill="${c}"/>`;
const e=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
const d=(x,y,s,c)=>e(x,y,s,s,c);
const p=(a,c)=>`<path d="${a}" fill="${c}"/>`;
const l=(a,c=ink,w=1)=>`<path d="${a}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const at=(x,y,body,s=1,a=0,flip=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s*flip} ${s})">${body}</g>`;
const turn=(x,y,a,body)=>`<g transform="rotate(${a} ${x} ${y})">${body}</g>`;
const numeral=(x,y,v,s,c)=>`<text text-anchor="middle" x="${x}" y="${y}" fill="${c}" font-family="Georgia,serif" font-weight="bold" font-size="${s}">${v}</text>`;
const star=(x,y,s=1,c=paper)=>at(x,y,p('M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8',c),s);
const lines=(x,y,n,step,w,c)=>times(n,i=>r(x,y+i*step,i===n-1?w*.62:w,step*.34,c,1));
const desk=(c,shadow)=>r(0,87,180,25,c)+e(89,98,68,6,shadow);
const light=(c=paper)=>p('M0 0H41L9 90H0M49 0H64L32 90H17',c+'39');
const plant=(x,y,s=1,c=leaf,b=poppy)=>at(x,y,
 p('M-2-7Q-23-13-22-31Q-5-30-2-7M1-9Q5-34 23-32Q22-17 1-9M0-13Q-8-31 1-47Q11-28 0-13',c)+
 l('M-14-23L0-9L15-25M0-9V-34',paper+'77',1.1)+
 p('M-13-15H13L10 1H-10Z',b)+r(-15,-17,30,5,b,1.8)+p('M-13-12H13V-10H-13M-13-12H-4L-1 1H-10',ink+'44'),s);
const cup=(x,y,s=1,c=paper)=>at(x,y,l('M9-14C25-20 22-1 11-4',c,3)+p('M-12-16H13Q14-1 7 0H-5Q-13-1-12-16',c)+e(.5,-16,12.5,3,c)+e(.5,-16,10.5,2.1,'#753931')+l('M-4-21C2-26-8-30-2-34M3-21C8-26 1-27 5-31',paper,1.3),s);
const pencil=(x,y,s,a)=>at(x,y,r(-3,-47,6,41,gold,1)+r(0,-47,3,41,poppy)+r(-3,-43,6,4,ink)+p('M-3-6H3L0 1',cream)+p('M-1-2H1L0 1',ink),s,a);
const laptop=(x,y,s=1,c=ink)=>at(x,y,p('M-25-28H21Q24-28 24-25L19-2H-29L-28-26Q-28-28-25-28',c)+d(-3,-15,3,paper)+r(-35,-3,65,4,c,1)+r(-31,-3,43,2,'#ffffff62'),s);
const clouds=(y=32)=>p(`M-5 ${y}q9-9 19-8q7-16 22-3q11-2 18 4H-5M124 ${y+4}q10-10 20-8q20-18 42-4v12z`,paper+'91');
const hills=(a,b,c)=>p('M0 66L23 44L39 49L54 27L87 61L103 42L111 48L138 23L180 59V112H0',a)+p('M0 58Q37 45 78 75Q113 39 180 53V112H0',b)+p('M0 79Q40 66 92 89Q132 55 180 59V112H0',c);
const openBook=(x,y,s=1,c=blue)=>at(x,y,
 p('M-43-30L0-22L43-30L36 2H-35Z',c)+p('M-37-32Q-14-34 0-24Q23-35 37-32L31-1Q7-3 0 1Q-9-3-32-1Z',paper)+
 p('M0-24L0 1Q-6-5-11-25M0-24L0 1L5-25',ink+'22')+
 times(4,i=>l(`M-30 ${-25+i*4}l21 4M9 ${-21+i*4}l21-4`,'#97949d',1.3))+p('M20-30L17-14L22-17L25-14L27-32',poppy),s);
const person=(x,y,s,c,hair=0,flip=1,g=false)=>at(x,y,
 (hair===1?p('M-18-53Q-21-82 2-78Q23-76 19-54L28-20H-26Z',ink):'')+
 p('M-33 2Q-35-26-22-33L0-43L23-34Q37-26 34 2Z',c)+
 p('M-12-39L0-22L13-38L6-42L-7-43Z',paper)+r(-6,-55,14,20,skin,4)+
 p('M-11-54L4-42L8-40L10-58Z','#ca6546')+e(2,-59,15,18,'#ffb782')+
 p('M15-60L21-54L15-53','#ffb782')+d(10,-61,1.7,ink)+l('M15-50Q10-48 8-52','#ab3b32',1.3)+
 (hair===0?p('M-13-53Q-28-80-8-77Q4-85 19-75Q26-67 11-68Q-7-71-8-58L-10-51Z',ink):hair===1?p('M-14-45Q-24-80 0-79Q17-80 18-64L6-72Q6-62-10-57L-11-47',ink):p('M-16-51Q-24-77-10-76Q11-88 19-74L23-70Q3-69-7-66L-11-54Z','#76443d'))+
 d(-10,-55,4,'#ffb782')+(hair===1?d(-10,-51,2.2,gold):'')+
 (g?l('M-8-60H5M15-60L20-61M4-62Q5-52 13-57L15-63Z',ink,1.8):'')+
 l('M-23-17L-19-3M18-3L21-15',ink+'68',2.1),s,0,flip);
const talking=(x,y,c=paper)=>at(x,y,r(-18,-10,36,20,c,10)+p('M-10 6L-11 15L0 8',c)+times(3,i=>d(-8+i*8,0,2,ink)));
const cat=(x,y,s=1)=>at(x,y,l('M-14 2C-40 4-29-20-41-17',ink,7)+p('M-18 4Q-20-9-14-17L-17-32L-6-25Q0-28 6-25L16-32L14-15Q22-9 18 5Z',ink)+e(-6,-15,3,4,gold)+e(6,-15,3,4,gold)+d(-5,-15,1,ink)+d(7,-15,1,ink)+p('M-2-11H2L0-8',rose),s);
const bloom=(x,y,s,c)=>at(x,y,times(6,j=>turn(0,0,j*60,e(0,-6,4,6,c)))+d(0,0,3,gold),s);

const gallery={
 '读者':{
  '普通读者':()=>['#f5ba74','#f8dfab',light()+d(89,46,41,'#fee9b6')+plant(26,91,1.1,teal)+person(88,99,1.06,poppy,1)+desk('#b77759','#895044')+openBook(90,100,1,teal)+d(56,86,5,skin)+d(124,86,5,skin)+cup(154,98,.75)],
  '同龄朋友':()=>['#63b7ba','#f0e5be',clouds(42)+d(93,51,34,'#ffd76b')+person(48,102,.95,blue,2)+person(133,106,1.03,poppy,1,-1)+talking(89,31)+desk('#f6a074','#c4705d')+cup(66,97,.85)+cup(111,97,.85,teal)],
  '专业同行':()=>['#c7dafa','#9dade3',r(16,8,149,75,paper,5)+lines(72,17,4,5,41,'#a8b2db')+person(45,97,.97,teal,1,1,true)+person(134,99,1,blue,0,-1,true)+desk('#636599','#373b69')+turn(85,75,-7,r(64,49,48,49,'#6683da',2)+l('M70 73L79 64L88 69L104 58',paper,2)+lines(70,79,3,4,35,paper))+d(65,78,5,skin)+d(110,73,5,skin)],
  '决策者':()=>['#283365','#767bb3',times(6,i=>r(i*33,81-i*6,26,60,'#b9b9e966'))+l('M10 54L35 38L49 43L80 17M67 17H80V30',gold,3.5)+r(95,43,61,56,'#1a2041',16)+person(118,98,1.03,ink,1,-1,true)+desk('#ae6b45','#764734')+laptop(65,97,1.2,'#a5b2dd')+cup(148,98,.72,gold)]
 },
 '语气':{
  '自然真诚':()=>['#9bd6c4','#d8ead1',light()+turn(89,61,-8,p('M40 46L88 9L140 46V96H40Z','#c27648')+r(51,27,77,58,paper,3)+lines(62,37,3,6,53,'#cf956b')+p('M40 46L90 76L140 46V96H40Z','#f8b967')+p('M40 96L90 63L140 96','#ffda8c')+p('M90 78C55 54 87 48 90 59C93 48 125 54 90 78',poppy))+bloom(28,66,1,paper)+bloom(140,30,.78,paper)+bloom(156,82,.62,gold)],
  '温柔克制':()=>['#d8aac1','#ffe1bf',d(109,38,22,'#fff6d7')+p('M0 57Q50 23 85 66Q136 32 180 57V83H0','#bb83a1')+r(0,67,180,45,'#946f9c')+times(6,i=>r(86+i%2*12,70+i*6,38-i*4,2,'#ffe1ae91',1))+l('M0 112Q30 42 73 31M22 68L17 36M34 62L65 59M47 45L46 26',ink,3)+times(6,i=>bloom([18,71,45,67,35,15][i],[36,31,26,60,48,78][i],i%2?.94:.76,i%2?paper:rose))+bloom(154,84,.35,paper)],
  '轻松幽默':()=>['#ffbb2e','#ffe690',times(14,i=>turn(86,61,360*i/14,p('M76-27L96-27L86 54',paper+'66')))+at(92,67,p('M-48-2L-53-44L-23-31Q2-39 23-31L48-45L45-1C53 53-47 58-48-2',poppy)+p('M-14-36L-7-19L0-36L8-20L15-35',ink+'99')+l('M-54-10H52',ink,5)+times(2,i=>at(i?20:-22,-9,p('M-18-4H18V4C18 26-15 23-17 5Z',ink)+l('M4-1L-4 9M11-1L5 6',paper,2)))+p('M-5 11H6L0 16',ink)+l('M-13 17Q-8 25 0 17Q8 25 14 16',ink,2),1,-10)+star(28,25,1.1)+star(154,72,1.6)+star(61,10,.64)],
  '客观专业':()=>['#7491ce','#accced',r(34,15,95,85,paper,3)+r(43,24,40,7,ink,1)+lines(43,38,3,6,72,'#97aed7')+lines(43,61,5,5,39,'#97aed7')+l('M129 77L150 97',ink,10)+d(111,63,30,ink)+d(111,63,25,'#d5ebeb')+times(4,i=>r(93+i*10,[67,57,61,50][i],7,[10,20,16,27][i],i===3?poppy:teal))+l('M95 62L106 51L116 55L126 44',blue,2.3)]
 },
 '篇幅':{
  '150 字以内':()=>['#ffbd8a','#fbe0a2',light()+turn(90,56,-8,r(36,27,106,65,'#c68468',4)+r(35,22,106,65,paper,4)+d(123,40,10,rose)+r(46,35,30,7,poppy)+lines(46,51,3,7,65,'#c69885'))+pencil(120,84,1.4,30)],
  '约 500 字':()=>['#7cccc4','#bbdfc0',turn(90,56,6,r(53,11,75,95,teal,5)+r(54,12,72,89,'#eac892',3)+r(55,10,72,86,paper,3)+times(7,i=>r(50,17+11*i,12,3,ink,1))+r(68,22,28,6,teal)+lines(68,36,5,6,48,'#7e9995')+lines(68,69,3,6,47,'#7e9995'))+pencil(139,90,1.52,9)],
  '约 1000 字':()=>['#8ba5d3','#bcc5ed',turn(90,56,-6,r(20,19,140,83,blue,4)+r(24,15,132,83,cream,3)+p('M25 92V16Q61 8 90 18Q115 8 155 16V92Q120 85 90 94Q55 85 25 92',paper)+r(86,18,8,74,'#ece1d6')+r(34,25,33,7,blue)+lines(34,41,8,5,43,'#8f9ebd')+lines(103,24,12,5,43,'#8f9ebd')+p('M134 12H142V44L138 40L134 44',poppy))],
  '长文详述':()=>['#a984ae','#ffb495',light()+desk('#624f6e','#3a3251')+times(4,i=>at(62+i%2*8,89-i*19, r(-42,-12,86,17,[teal,ink,poppy,gold][i],4)+r(-37,-9,80,11,paper,2)+lines(-32,-6,2,3,70,'#ceb99b')+r(-20+i*7,-8,7,15,[poppy,gold,blue,ink][i]),1,0,i%2?-1:1))+turn(136,94,-16,r(126,10,23,86,ink,3)+r(130,16,15,22,gold,2)+lines(130,72,3,5,15,cream))]
 },
 '方向':{
  '个人生活':()=>['#f8ca89','#ffe9b3',r(18,0,75,73,paper)+r(22,0,67,68,'#7dcac1')+d(69,28,13,cream)+p('M22 37Q38 29 58 50L89 26V68H22',teal)+r(51,0,4,70,paper)+r(20,40,71,3,paper)+light()+desk('#ad7052','#915141')+plant(30,100,1.16,leaf,paper)+p('M68 103L63 47Q64 29 81 29H122Q143 29 140 52L130 103',poppy)+r(62,75,76,18,'#f89967',7)+cat(101,72,1.18)+r(51,62,17,34,poppy,8)+r(131,62,17,34,poppy,8)],
  '艺术创作':()=>['#8e97df','#edbbcd',light()+p('M53 106L83 7H90L64 106M103 106L83 7H90L114 106','#a86444')+r(32,15,104,69,paper)+d(67,45,22,gold)+p('M33 59L66 29V82H33',poppy)+p('M111 18Q52 65 98 80H133V49L117 61Z',teal)+r(26,82,113,6,'#b6754d',2)+turn(132,80,-27,e(132,80,35,22,cream)+d(123,79,6,'#9d6773')+times(4,i=>d(115+i*13,[69,65,67,75][i],5,[poppy,gold,blue,teal][i])))+l('M125 94L150 44',ink,5)+p('M146 44Q144 39 159 24Q161 48 146 44',poppy)],
  '数字产品':()=>['#2d376b','#666bd3',d(96,62,45,'#98c2ff50')+turn(89,56,9,r(56,8,63,96,ink,9)+r(60,12,55,88,paper,7)+r(76,14,22,4,ink,3)+r(66,24,43,36,'#a689eb',4)+d(95,34,6,gold)+p('M66 54L78 35L94 51L101 44L109 57H66',blue)+lines(66,67,3,5,41,'#afafd2')+r(67,86,39,8,blue,4))+at(124,70,talking(0,0,gold),1.16,-8)+star(138,29,1.35)+star(40,87,.87)],
  '有趣的实验':()=>['#295575','#179087',l('M56 21V44L31 85Q28 98 44 98H92Q105 98 103 85L76 44V21M52 21H81',paper,4)+p('M35 88L50 62Q67 54 85 63L99 87Q102 94 92 94H44Q33 94 35 88',gold)+at(119,70,l('M-10-39V16Q0 38 10 16V-39M-14-39H14',paper,4)+p('M-7-8H7V16Q0 30-7 16',rose),1,18)+times(6,i=>d([65,58,72,92,106,125][i],[72,82,47,30,17,46][i],3+i%3,[paper,cream,'#a6efd5'][i%3]))+star(35,42,1)+star(146,71,1.3)]
 },
 '限制':{
  '独立完成':()=>['#b2b3df','#f9d4be',d(121,42,31,paper+'b5')+light()+person(81,94,1,blue,1,1,true)+desk('#915859','#6c3b45')+laptop(101,95,1.15,ink)+plant(27,94,.88,teal,paper)+cup(149,94,.8,gold)],
  '一个周末':()=>['#87d3cd','#ffe3a6',clouds(34)+hills('#559da4',teal,'#175673')+turn(91,59,-5,r(36,23,108,78,'#b7785b',8)+r(36,18,108,78,paper,7)+r(36,18,108,26,poppy,6)+r(36,32,108,12,poppy)+r(55,12,6,18,ink,3)+r(117,12,6,18,ink,3)+r(89,48,2,41,'#ebd3b8')+numeral(62,79,6,32,ink)+numeral(116,79,7,32,poppy))],
  '零预算':()=>['#e6bb92','#fad896',light()+desk('#bd825b','#8b5441')+at(76,46,e(0,8,46,29,rose)+p('M-23-10L-15-28L0-14',poppy)+d(-29,2,3,ink)+r(-49,4,15,13,poppy,4)+l('M44 9C63 14 55-7 51 3Q50 10 62 1',poppy,3)+r(-23,27,11,15,rose,3)+r(14,27,11,15,rose,3)+r(-1,-15,19,4,ink,2),1.16)+d(120,72,30,'#e09027')+d(120,70,28,gold)+d(120,70,22,'#fff0af')+numeral(120,83,0,36,'#aa5428')+star(141,48,1.3)],
  '尽量大胆':()=>['#5046a3','#ef8b8c',clouds(87)+times(5,i=>star([18,35,129,156,32][i],[30,57,35,63,19][i],.5+i%2*.4))+at(89,38,p('M0-31C46-31 47 3 12 34H-12C-47 3-46-31 0-31',poppy)+p('M0-31C26-31 26 2 7 34H-7C-26 2-26-31 0-31',gold)+p('M0-31Q12-26 2 34H-2Q-12-26 0-31',paper)+l('M-11 34L-7 46M11 34L7 46',ink,1.7)+r(-9,45,18,12,ink,3)+r(-10,45,20,4,gold),1.05,9)+p('M0 76L35 94L71 112H0M105 112L180 77V112',ink)]
 },
 '输出':{
  '三个原型':()=>['#9ecdcf','#f3e8be',desk('#b0bbb2','#7f9a95')+r(21,51,43,43,poppy)+p('M21 51L33 42H78L64 51',rose)+p('M64 51L78 42V85L64 94','#a43d39')+p('M68 84L96 14L125 84Q96 100 68 84',blue)+p('M68 84L96 14L91 91Q79 91 68 84','#6981d1')+d(132,73,25,'#df8f25')+d(128,69,22,gold)+e(121,59,7,5,'#ffdb83')+star(48,24)],
  '十个点子':()=>['#1b275b','#634a87',d(89,51,51,'#ffdd8855')+times(10,i=>at(24+i%5*33,31+44*(i>4),d(0,0,12,i===2?paper:[gold,rose,'#abede3'][i%3])+r(-6,8,12,8,cream,3)+r(-5,14,10,5,ink,2)+l('M-2 12L-5-2L0 2L5-2L2 12','#b65c3d',1.2),i===2?1.25:.89,i%2?8:-8))+star(73,7,.6)+star(110,13,.52)+star(41,50,.65)],
  '一个详细方案':()=>['#b8d6ed','#9aacea',turn(88,56,-7,r(31,14,114,87,paper,3)+r(35,18,106,79,blue,2)+times(10,i=>r(41+i*10,22,1,72,'#ffffff33'))+times(7,i=>r(38,25+i*10,100,1,'#ffffff33'))+l('M46 69V31H89V69ZM46 54H65V31M74 69V50H89M98 31H129V51H98Z',paper,2)+lines(98,59,4,5,31,paper)+lines(46,78,3,4,44,cream))+pencil(120,98,1.8,28)]
 },
 '基础':{
  '从零开始':()=>['#84cad8','#ffefb9',d(58,32,19,cream)+hills('#639c99','#427d6e','#146158')+p('M0 100Q79 65 180 87V112H0','#73a34a')+l('M88 96Q99 69 83 52',ink,3)+p('M91 77Q57 73 56 46Q85 46 91 77',leaf)+p('M90 72Q91 34 132 37Q127 65 90 72','#a9ce4b')+e(88,97,24,4,'#315939')],
  '有些基础':()=>['#86cce4','#f7e7c2',clouds(32)+d(124,30,16,gold)+hills('#89b3c0','#638ca2','#396779')+p('M0 76Q90 36 180 91V112H0','#87b158')+p('M49 112Q49 91 101 81Q129 75 89 62Q157 77 108 90Q82 94 88 112','#f7ce84')+p('M39 25L58 64H44L62 82H16L30 64H21',teal)+p('M134 59L148 95H121','#195d57')],
  '进阶学习':()=>['#6362ad','#f49b79',d(60,39,24,gold)+clouds(70)+p('M0 101L38 57L51 68L96 30L113 50L134 43L180 83V112H0',blue)+p('M0 112L96 30L80 70L104 73L54 112',ink)+p('M47 74L96 30L114 51L104 49L91 60L86 52L75 67L71 61',paper)+l('M96 30V8',ink,2)+p('M97 8L123 12L97 21',poppy)+p('M103 112L180 70V112H103',ink)]
 },
 '学习方法':{
  '项目实践':()=>['#89c9b7','#e4dfae',light()+desk('#c8895a','#926049')+p('M45 53L80 18L115 53V94H45',paper)+p('M115 53L80 18L112 24L143 55V88L115 94','#d9a265')+p('M35 54L80 12L117 18L150 54L112 55L80 23L45 54',poppy)+r(55,57,15,21,teal)+r(80,56,20,38,ink)+d(95,78,2,gold)+plant(140,95,.75,teal,poppy)+pencil(28,92,1.43,10)],
  '系统阅读':()=>['#de976b','#f6dcb6',r(0,9,180,57,'#855346')+times(10,i=>{const h=38+i%4*5;return r(9+16*i,66-h,14,h,[teal,blue,gold,poppy,cream][i%5],2)+r(11+16*i,72-h,10,4,paper+'b4')})+r(0,66,180,46,'#cf875b')+light()+e(93,98,74,7,'#955548')+openBook(91,101,1.58,ink)],
  '习题训练':()=>['#a79bd4','#e1cfdb',turn(87,55,-6,r(40,13,95,90,ink,6)+r(45,18,85,80,paper,3)+r(68,8,39,16,blue,4)+times(3,i=>at(55,34+i*20,l('M0 0H11V11H0Z','#98a1c3',1.6)+(i<2?l('M2 4L6 9L16-3',teal,3):'')+lines(22,1,2,6,42,'#808bb6'))))+pencil(118,91,1.6,27)],
  '边学边讲':()=>['#fbe3b5','#e6b789',r(13,13,154,80,'#ac6a45',2)+r(18,18,144,70,'#195d58')+l('M82 66L105 32L130 66ZM89 67Q93 60 87 58M95 47L100 50M113 50L119 47',paper,2)+d(105,32,4,gold)+lines(119,27,3,5,27,cream)+person(47,113,1,poppy,1)+l('M66 91L98 51',gold,2)+d(71,84,6,skin)]
 }
};
gallery['每天投入']=Object.fromEntries(['15 分钟','30 分钟','1 小时','2 小时'].map((name,i)=>[name,()=>{
 const [top,bottom,face,hand]=[
 ['#a0d7e8','#ffe7be',teal,poppy],['#ffda70','#ffc198',poppy,blue],['#fa9167','#a092c0',violet,teal],['#262e61','#7c68a3',ink,poppy]
 ][i];
 const dial=(i===0?'M0 0V-32A32 32 0 0 1 32 0Z':i===1?'M0 0V-32A32 32 0 0 1 0 32Z':'');
 return [top,bottom,(i===3?d(38,28,14,cream)+d(45,23,14,top)+star(136,45)+star(15,18,.6):d(35,40-i*9,17,cream)+clouds(47))+
 desk(face+'77',face+'99')+at(87,56,l('M-26 29L-33 41M26 29L33 41',face,7)+d(0,0,42,face)+d(0,0,36,paper)+
 (dial?p(dial,hand+'77'):d(0,0,32,i===2?'#a0e1ca':'#fbb897'))+times(12,j=>turn(0,0,30*j,r(-1,-34,2,5,face,1)))+
 l('M0 0V-25',ink,3)+turn(0,0,[90,180,30,60][i],l('M0 0V-19',ink,4))+d(0,0,4,hand))+plant(24,96,.84,face,paper)+cup(151,98,.78,paper)];
}]));

export function storyPicture(key,value,uid){
 if(!Object.hasOwn(gallery,key)||!Object.hasOwn(gallery[key],value))return '';
 const [top,bottom,scene]=gallery[key][value]();
 const id='story-'+String(uid).replace(/[^a-zA-Z0-9_-]/g,'');
 return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 180 112" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>${r(0,0,180,112,`url(#${id})`)}${scene}</svg>`;
}
