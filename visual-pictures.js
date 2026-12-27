// Original art for image and website intent choices. Only preset keys are drawn.
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const rect=(x,y,w,h,f,r=0,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" opacity="${o}"/>`;
const dot=(x,y,rx,ry,f,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${o}"/>`;
const path=(d,f,o=1)=>`<path d="${d}" fill="${f}" opacity="${o}"/>`;
const ink=(d,c,w=1,o=1,opts='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" opacity="${o}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${opts}/>`;
const group=(transform,s,o=1)=>`<g transform="${transform}" opacity="${o}">${s}</g>`;
const place=(x,y,s,a,art,o=1)=>group(`translate(${x} ${y}) rotate(${a}) scale(${s})`,art,o);
const headline=(x,y,value,size,color,font='Arial,sans-serif',style='')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-family="${font}" ${style}>${value}</text>`;
const white='#fff',navy='#132841',serif='Georgia,serif',bold='font-weight="700"';
const fill=f=>rect(-1,-1,182,114,f);
const spark=(x,y,s,c)=>place(x,y,s,0,path('M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9',c));
const birds=(x,y,s,c)=>place(x,y,s,0,ink('M0 0q4 0 6 3q2 -4 6 -5M16 -8q3 0 4 2q2 -3 5 -4M21 5q3 0 4 2q1 -3 4 -4',c,1.5));
const ray=(x,y,s,a,c)=>place(x,y,s,a,ink('M0 -19V-25M-13 -13L-18 -18M13 -13L18 -18',c,2.4));
function brush(prefix) {
 let data='',id=0;
 const add=fn=>{const key=prefix+'-'+id++;data+=fn(key);return `url(#${key})`};
 const gradient=(colors,style='vertical')=>{
  const kind=style==='radial'?'radialGradient':'linearGradient';
  const attr={vertical:'x2="0" y2="1"',horizontal:'x2="1" y2="0"',slant:'x2="1" y2="1"',radial:'cx=".5" cy=".5" r=".5"'}[style];
  return add(k=>`<${kind} id="${k}" ${attr}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}" stop-opacity="${i===colors.length-1&&style==='radial'?0:1}"/>`).join('')}</${kind}>`);
 };
 const crop=(shape,art)=>`<g clip-path="${add(k=>`<clipPath id="${k}">${shape}</clipPath>`)}">${art}</g>`;
 const finish=art=>`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 180 112" preserveAspectRatio="xMidYMid slice"><defs>${data}</defs>${art}</svg>`;
 return {gradient,crop,finish};
}
// Four interpretations of one balloon, with a common silhouette for comparison.
function floating(g,mode){
 const [sky,balloon,second,back,middle,front,sun]=[
  [['#184761','#7bbfc2','#f9d5a3','#ec9167'],['#652d36','#b14129','#ef682f','#ffb653','#ffdd8e'],'#ffeab2','#698d90','#38646d','#143f51','#ffffe1'],
  [['#93c5d2','#cae3db','#ffefd3','#ffcda9'],['#b84b45','#e15c58','#fc9373','#ffb986','#fd9276'],'#fff6d8','#bc9eb7','#8bafab','#3d8389','#fff7d8'],
  [['#ffdf9b','#ffdf9b'],['#fe4523','#fe4523'],'#fff9dc','#fa9146','#285ca4','#0f2c67','#fff6cf'],
  [['#0c1551','#3a3a9d','#984ba4','#ffaea0'],['#533ac7','#aa75fa','#3ae6ff','#5262f7','#c266ff','#fbeeff'],'#91f9ff','#7250ba','#3a2891','#161852','#fddcff']
 ][mode];
 const inked=mode===1,flat=mode===2,tech=mode===3;
 let art=fill(g.gradient(sky));
 if(tech)art+=seq(46,i=>dot(i*47%180,i*53%66,i%4===0?.85:.4,.6,white,.72));
 const sx=flat?88:137,sy=flat?60:45;
 if(!flat)art+=dot(sx,sy,66,66,g.gradient([sun,sun,sun],'radial'),.37);
 art+=dot(sx,sy,flat?48:15,flat?48:15,sun,tech?.28:.85);
 if(!flat&&!tech)art+=seq(16,i=>dot((i*71)%210-12,13+(i*39%42),9+i%7*4,inked?4+i%4:1.1+i%2*1.4,white,inked?.16:.19));
 const m1='M0 56L18 51L44 65L76 56L103 73L117 68L131 67L146 55L166 47L181 41V112H0Z',
 m2='M0 51Q18 56 43 76T92 89L145 69L181 64V112H0Z',
 m3='M0 80L18 77L44 88L89 103L121 93L154 86L181 70V112H0Z';
 [m1,m2,m3].forEach((d,i)=>{
  const c=[back,middle,front][i];
  if(inked)art+=group('translate(-4 -4)',path(d,c,.26))+group('translate(4 2)',path(d,c,.4));
  art+=path(d,c,inked?.68:.95);
 });
 if(!flat)art+=path('M105 82Q50 86 92 94Q111 101 64 112H80Q114 98 94 93Q60 87 105 82Z',sun,.64);
 if(inked)art+=seq(300,i=>dot(i*37.31%180,i*71.33%112,.3+i%5*.42,.5+i%4*.37,i%2?white:'#836489',.10))+
   seq(15,i=>dot(14+i*9.71%84,82+i*13.4%36,4+i%5,4,'#286165',.20));
 if(!flat&&!inked){
  const tree=path('M0 0L-5 18L-3 17L-8 27L-2 25V29H2V25L8 27L4 17L6 19Z',front);
  art+=seq(18,i=>place(i%2?177-i*2:2+i*1.8,70+Math.sin(i)*5+i*1.6,1.35-i*.045,0,tree));
 }
 if(!tech) art+=birds(108,31,.57,front);
 const body='M0 -32C-23 -32 -35 -13 -29 6C-25 20 -14 27 -6 34H6C15 27 25 20 29 6C35 -13 23 -32 0 -32Z';
 const bg=g.gradient(balloon,'horizontal');
 let sphere=path(body,bg)+ink('M-6 34L-4 42H4L6 34M0 34V42',front,1.4)+rect(-5,41,10,7,tech?'#a7faff':'#713735',1)+rect(-5,41,10,2,tech?white:'#ffb74f',.5);
 sphere+=path('M-4 -32C-21 -28 -22 10 -4 34H-6C-33 9 -34 -26 -4 -32Z',second,tech?.35:.89)+
  path('M4 -32C21 -28 22 10 4 34H6C33 9 34 -26 4 -32Z',second,tech?.35:.86)+
  path('M-1 -32C-9 -19 -6 18 0 34C6 18 9 -19 1 -32Z',second,.93);
 if(!flat)sphere+=g.crop(path(body,white),seq(7,i=>ink(`M-35 ${-21+i*8}Q0 ${-16+i*9} 35 ${-21+i*8}`,tech?white:'#673334',.6,tech?.62:.24))+
  dot(16,-15,15,15,g.gradient([white,white],'radial'),.44));
 if(tech)sphere+=ink(body,second,1.2)+ink('M-34 -8C-59 -1 -21 9 0 7S56 -3 30 -10',second,2)+dot(39,-4,3,3,white);
 if(!flat)art+=place(124,63,.27,4,sphere,.84)+place(32,40,.4,-7,sphere,.86);
 art+=place(flat?90:76,flat?44:43,flat?1.12:1,-5,sphere);
 return art;
}
// Same passage, time and direction of light changed.
function portal(g,i){
 const [wall,edge,deck,sky,tide,light,rock,shade]=[
  [['#ddcbad','#fff4db','#e5c9ad'],['#c8ad8f','#f5dfbc'],['#f7e8ce','#f3cfaa'],['#75c6e8','#edf6f4'],['#72ccc6','#0f8799'],'#fffde6','#5f9caa','#998672'],
  [['#864250','#4f2a46','#3d243f'],['#ad4e3d','#ff9d48'],['#ffbd73','#753348'],['#da5366','#ffb262','#ffda8c'],['#ed8570','#9c4762'],'#ffffbc','#78435c','#4a223e'],
  [['#090b34','#20155f','#070d39'],['#965ff5','#3742af'],['#2b488d','#0c173e'],['#15148a','#4051ea','#ff81ff'],['#fb63f2','#1957c6'],'#8afaff','#261c6a','#100a50'],
  [['#202734','#0d1018','#222633'],['#fffcea','#adb9c3'],['#fffdee','#b9c2cc'],['#63768a','#fffff3'],['#8999a5','#f8f9ee'],'#fffff6','#364456','#0c1423']
 ][i];
 const arch='M52 88V47A38 38 0 0 1 128 47V88Z';
 const night=i===2, noon=i===0, s=[105,92,91,73][i], sy=[34,53,45,31][i];
 let scene=fill(g.gradient(sky))+dot(s,sy,44,44,g.gradient([light,light],'radial'),.72)+dot(s,sy,noon?8:12,noon?8:12,light)+
  path('M37 42L66 57L77 56L97 64H30ZM145 41L124 57L110 54L92 64H135Z',rock)+rect(36,62,100,33,g.gradient(tide))+
  seq(12,n=>rect(s-6-n*.36+n*17%6,62+n*2,6+n*5%9,.7+n%2*.7,light,.55,.9-n*.05))+
  seq(28,n=>rect(42+n*31%89,62+n*13%29,n%9+4,.5,light,0,.35));
 if(night)scene+=seq(18,n=>dot(53+n*13.8%72,12+n*33%37,.65,.65,white));
 else scene+=birds(noon?65:102,noon?40:33,.49,rock);
 let art=fill(g.gradient(wall,'slant'))+rect(0,83,180,29,g.gradient(deck))+
  path('M38 88V49A45 45 0 0 1 128 49V88Z',g.gradient(edge,'slant'))+
  g.crop(path(arch,white),scene)+path('M37 83H0V112H13L52 83Z M127 83H180V112H85Z',shade,noon?.36:.9)+
  path('M52 83H127L85 112H13Z',light,i===1?.46:night?.13:.33)+
  ink('M-5 110H185M2 97H180M0 89H180',shade,.75,.4);
 if(night)art+=ink('M52 83V47A38 38 0 0 1 128 47V83',light,2)+ink('M52 84L14 112M128 84L89 112','#45d8ff',2)+ink('M38 83V49A45 45 0 0 1 128 49','#ff85f2',2);
 else art+=path('M0 0H39L0 31ZM180 14L138 80L180 69Z',shade,i===3?1:.32);
 const plant=ink('M0 0Q9 -19 0 -43M0 0Q-10 -20 -25 -25M0 0Q5 -16 16 -26',rock,1.1)+
  seq(9,n=>place(0,0,n%3===0?1.2:.88,n*15-65,path('M0 0Q-15 -24 -3 -34Q5 -29 0 0Z',n%2?rock:shade)))+
  path('M-7 0H7C5 8 16 10 8 19H-8C-16 10 -5 8 -7 0Z',g.gradient([shade,edge[0],shade],'horizontal'));
 art+=dot(153,94,21,3,shade,.42)+place(154,73,1.1,0,plant);
 return art
}
function framing(g,i){
 const [w,h]=[[144,81],[54,96],[94,94],[72,96]][i];
 const x=90-w/2,y=56-h/2;
 const scene=fill(g.gradient(['#275676','#ef9573','#ffd893']))+dot(105,36,13,13,'#fffbc8')+
 path('M0 53L12 43L22 44L37 31L56 42L68 34L80 48L92 44L116 54L147 33L180 51V73H0Z','#ca735e')+
 path('M0 38L30 49L46 42L85 62L108 57L120 51L137 54L180 33V73H0Z','#5d5069')+
 path('M0 48L46 53L63 59L78 63H114L143 53L180 43V71H0Z','#273a59')+
 rect(0,64,180,48,g.gradient(['#ffc483','#6595a9','#243757']))+
 seq(38,n=>rect(n*13.31%180,65+n*7%45,7+n%10,.78,'#e8d2a8',0,.6))+
 seq(12,n=>rect(91+n*14.31%16,65+n*2.3,9.6,1.25,'#fff2b8',.6,.9-n*.06))+
 path('M0 77L33 88L53 94L78 112H0Z M180 67L131 86L127 93L97 112H180Z','#162c40')+
 ink('M90 39V76','#32283c',1.2)+path('M89 41L72 70H89Z M92 47V70H102Z','#fff9dc')+
 path('M71 73L106 72L101 78H79Z',navy)+path('M79 80H100L89 101Z','#f8cc96',.51)+birds(70,33,.63,navy);
 return scene+path('M0 0H180V112H0Z M'+x+' '+y+'v'+h+'h'+w+'v-'+h+'Z','#0a1b2e',.67)+
  ink(`M${x} ${y}h${w}v${h}h-${w}Z`,white,1.4)+
  seq(4,n=>group(`translate(${x+(n%2?w:0)} ${y+(n>1?h:0)}) scale(${n%2?-1:1} ${n>1?-1:1})`,ink('M0 9V0H9',white,3)));
}
const lines=(x,y,w,c,n=3,step=5)=>seq(n,j=>rect(x,y+j*step,j===n-1?w*.62:w,1.75,c,.875,.68));
const nav=(title,c)=>headline(12,16,title,9,c,'Arial',bold)+[95,117,139].map(x=>rect(x,12,15,2,c,1,.75)).join('');
const mouse=path('M-2 -2L6 28L11 18L22 14Z',navy)+ink('M-2 -2L6 28L11 18L22 14Z',white,1.8);
const grid=(c,step=12)=>seq(1+Math.ceil(180/step),j=>ink(`M${j*step} 0v112M0 ${j*step}h180`,c,.65,.24));
function website(g,i){
 const dark='#20282b',red='#d84625',navy='#0f1033',milk='#ffefc8';
 if(i===0){
  const b=g.gradient(['#ced9d7','#92a19c','#5c6870'],'slant');
  return fill('#f4f3ee')+nav('Nuo.',dark)+headline(11,58,'Quiet',22,dark,serif)+headline(11,77,'form.',22,dark,serif,'font-style="italic"')+
   rect(12,89,36,8,dark,4)+ink('M20 93h20',white,.8)+dot(129,94,51,9,g.gradient(['#475758','#475758'],'radial'),.63)+
   group('translate(85 18)',
    ink('M24 39L16 76M60 38L69 74M42 49L44 79M81 40L80 67','#584b3e',3.3)+
    path('M38 30Q30 6 48 7H68Q84 7 80 27L78 44L53 59L32 48Z',b)+
    path('M20 33L61 29Q73 31 73 43L45 55H13Q2 48 20 33Z',g.gradient(['#cad2cf','#86928a']))+
    path('M6 37Q6 25 19 27Q28 27 30 40L50 44L65 28Q75 20 82 27Q87 34 82 45L65 58L15 55Q5 54 6 37Z',b)+
    ink('M13 29Q27 25 28 42M66 29Q74 20 81 29','#fffce5',1.25,.76));
 }
 if(i===1){
  const flower=seq(12,j=>place(0,0,.91+j%3*.07,j*30,path('M0 0Q-28 -36 -13 -43Q-1 -52 13 -43Q31 -29 0 0Z',j%2?'#f46a2c':'#df431e',.91)+ink('M1 -3Q9 -28 2 -43M-2 -4Q-11 -30 -3 -42','#ffc173',.7,.82)));
  return fill('#efe3d0')+headline(8,38,'Folio',44,'#252428',serif,'font-weight="bold" letter-spacing="-3"')+
   headline(128,16,'Vol. 8',10,red,serif,'font-style="italic"')+ink('M8 45H170',dark,1)+
   rect(9,51,49,3,red)+lines(9,60,49,dark,4)+lines(9,87,33,dark,3,4)+
   ink('M111 114Q132 80 129 66','#50774d',5)+path('M117 100Q69 90 66 61Q98 56 117 100Z','#405c3f')+
   place(127,65,1,12,flower+dot(0,0,10,10,'#352719')+seq(11,j=>dot(Math.cos(j*2.4)*6,Math.sin(j*2.4)*6,1,1.2,'#ffc550')));
 }
 if(i===2){
  return fill(g.gradient(['#111127','#161440','#060c1e'],'slant'))+nav('AURA',white)+
   dot(126,59,65,60,g.gradient(['#65a2ff','#5930ef','#5423ec'],'radial'))+
   seq(34,n=>group(`translate(${119+n*.51} 60) rotate(${n*3})`,ink('M-25 0a25 39 0 1 0 50 0a25 39 0 1 0 -50 0',n>20?'#87eeff':'#c792ff',1,.7)))+
   dot(131,59,15,15,navy)+spark(141,35,.65,white)+spark(93,74,.5,white)+
   headline(10,56,'Orbit.',25,white,'Arial','font-weight="bold" letter-spacing="-1"')+
   lines(12,64,49,'#97b2ee',2)+rect(11,82,35,9,'#97f7ff',6)+rect(20,86,17,1.3,navy);
 }
 const brown='#763320';
 return fill(milk)+nav('Daybreak',brown)+ink('M12 22H166',brown,.7)+
  headline(11,56,'Sunday',24,brown,serif,'font-style="italic" letter-spacing="-1"')+
  lines(12,65,61,brown,3)+rect(12,85,40,11,red,6)+ink('M22 90H42',milk,1.5)+
  g.crop(path('M93 101V65A37 37 0 0 1 167 65V101Z',white),
    fill('#f6a642')+dot(139,57,16,16,milk)+seq(9,j=>ink(`M139 57l${Math.cos(j*.46)*57} ${Math.sin(-j*.46)*57}`,milk,1,.55))+
    path('M86 71Q117 55 160 77L178 109H87Z','#cc5a24')+
    path('M83 110Q118 67 179 69V110Z',brown)+dot(132,93,26,4,'#ef9a44')+
    ink('M148 74C164 64 162 91 142 86',milk,3)+
    path('M113 73H150Q148 94 132 94Q116 94 113 73Z',milk)+dot(131.5,73,18.5,4.3,milk)+dot(131.5,73,15.4,2.8,brown)+
    ink('M127 65Q119 59 128 54Q133 50 130 45M136 65Q132 61 137 56',milk,2));
}
function motion(g,i){
 if(i===0)return fill(g.gradient(['#d7caff','#ffe0e7'],'slant'))+dot(93,84,64,18,g.gradient(['#a8659b','#ef92aa'],'radial'),.44)+
   rect(39,35,101,47,white,24)+rect(44,40,91,37,'#f38fa9',19)+dot(113,58,21,21,'#d75687')+dot(113,56,20,20,white)+
   path('M113 67Q95 54 104 49Q110 46 113 52Q118 46 123 49Q131 55 113 67Z','#ef3864')+
   ink('M62 55H76M69 63H84','#ffeadd',3)+ray(112,50,1.45,13,'#e54060')+
   spark(47,27,1,white)+spark(26,40,.55,'#ee6491')+spark(151,68,.85,white)+place(117,66,1.12,10,mouse);
 if(i===1)return fill('#d2e7ec')+rect(25,9,120,94,'#1f4365',6)+
   g.crop(rect(28,12,114,88,white,4),fill(g.gradient(['#61aacf','#ffcf97']))+dot(104,40,17,17,'#ffebb0')+
   headline(35,42,'Field',21,white,serif)+path('M19 67L51 48L72 67L87 51L121 66L156 36V109H19Z','#4398a0')+
   path('M21 61L53 71L68 65L110 82L160 47V112H21Z','#194a62')+
   path('M18 88Q68 67 157 92V112H19Z','#f5f0de')+lines(37,87,63,navy,2)+rect(106,86,26,17,'#c57246',3))+
   rect(150,18,3,78,'#92b1c2',2)+rect(149,41,5,25,'#194a62',3)+
   rect(99,48,17,28,white,9)+ink('M107.5 53v9',navy,2.4);
 if(i===2)return fill('#c3ccbd')+group('translate(6 6)',rect(39,10,102,92,'#596550',1,.3))+
   rect(39,10,102,92,'#fff5df',1)+headline(46,30,'INDEX',15,'#34352a','Georgia',bold)+
   ink('M47 34H133','#34352a',.75)+rect(47,40,86,43,'#fac17e')+dot(73,60,17,17,'#ea532b')+
   path('M47 83V70L69 59L104 83Z','#455348')+path('M83 83L117 50V83Z','#152f55')+lines(47,89,54,'#424b37',2,4)+rect(113,89,20,5,'#34352a');
 const shine=g.gradient(['#5a38bc','#fff4ff','#82edfe','#6765ff','#9e85ef','#3b256b'],'slant');
 const ring=(x,y,a,c)=>group(`translate(${x} ${y}) rotate(${a})`,ink('M-22 0a22 36 0 1 0 44 0a22 36 0 1 0 -44 0',c,14)+ink('M-28 0q0 -38 28 -43','#f8faff',1,.85));
 return fill(g.gradient(['#16244a','#17184b','#45376d']))+seq(15,j=>ink(`M90 58L${-280+52*j} 113`,'#9284d9',.8,.45))+
  seq(4,j=>ink(`M0 ${74+j*j*3}h180`,'#9284d9',.65,.5))+
  dot(87,63,70,60,g.gradient(['#ba83ff','#6036ce','#3e2087'],'radial'))+ring(78,55,51,shine)+ring(101,55,122,shine)+
  ink('M23 46C-13 73 84 96 144 72Q168 60 160 46','#eafaff',1.2,.9,'stroke-dasharray="2.2 4"')+dot(142,73,4,4,'#ceffff')+spark(59,30,.85,white);
}
function deliver(g,i){
 if(i===0){
  const card=(x,y,c)=>place(x,y,1,0,rect(-17,-9,38,27,'#ab6232',4,.2)+rect(-19,-12,38,27,white,4)+rect(-16,-9,32,7,c,1.7)+lines(-15,2,24,navy,2,4));
  return fill('#fbe8c9')+grid('#bc7857',9)+ink('M90 40V73M34 73V55H146V73','#995732',2.2)+dot(90,55,4,4,'#995732')+
   card(90,26,'#df6433')+card(34,82,'#fa9f33')+card(90,82,'#3e9b8b')+card(146,82,'#566baf');
 }
 if(i===1)return fill('#224a48')+grid('#79b7a3')+
   rect(16,21,94,71,'#fff7df',4)+rect(23,29,80,56,'#83c6ac',2)+dot(78,52,19,19,'#ffc641')+
   path('M24 85V70Q59 18 103 75V85Z','#ea5e42')+ink('M24 70Q59 18 103 75M15 44H99','#19284d',1.1)+
   dot(15,44,3,3,white)+dot(99,44,3,3,white)+rect(53,40,8,8,'#143e6d')+rect(55,42,4,4,white)+
   rect(119,14,40,85,white,6)+lines(125,22,26,navy,2)+seq(4,j=>rect(125,35+j*15,28,11,['#f5b63f','#dd5439','#50a890','#1d3456'][j],3))+
   place(68,58,1.16,7,mouse);
 if(i===2)return fill(g.gradient(['#9ec9ff','#c6bfef'],'slant'))+rect(17,20,127,82,navy,6,.22)+
   rect(13,16,127,79,white,6)+rect(19,28,115,61,'#334bcc',4)+seq(3,j=>dot(22+j*6,22,1.8,1.8,'#6a7aa4'))+
   headline(27,53,'Play.',17,white,'Arial',bold)+lines(28,60,31,white,2)+rect(28,72,25,7,'#bcff97',4)+
   dot(93,56,23,23,'#ef897c')+path('M87 43L105 56L87 69Z',white)+
   rect(119,33,43,69,navy,7)+rect(122,36,37,63,'#caff9d',5)+rect(134,38,13,3,navy,2)+
   dot(140,61,13,13,'#314ad1')+path('M137 54L147 61L137 68Z',white)+lines(129,82,23,navy,2)+place(94,70,1.04,-9,mouse);
 return fill('#22233c')+rect(11,11,158,90,'#11172a',6)+rect(15,16,149,10,'#282e48',3)+
  seq(3,j=>dot(22+j*7,21,2,2,['#fc8468','#efcd87','#a9e595'][j]))+rect(18,33,31,60,'#252d46',2)+
  seq(6,j=>rect(23,38+j*9,12+(j*5)%12,2,'#9eaed1',1,.85))+
  seq(8,j=>{const x=58+((j*3)%4)*6,y=34+j*8;return rect(x,y,11+j%2*8,3,['#ff7589','#c4a1ff','#60d5f1'][j%3],1)+rect(x+24,y,12+j*7%19,3,'#ffd08e',1)+rect(x+56,y,8+j*4%9,3,'#77dec5',1)})+
  group('translate(133 71) rotate(-9)',rect(-26,-19,52,38,'#7965ec',8)+ink('M-11 -7L-18 0L-11 7M11 -7L18 0L11 7M4 -11L-4 11',white,3.3));
}
const collections=new Map([
 ['画面风格',[floating,'电影摄影','水彩插画','极简平面','未来三维']],
 ['光影',[portal,'柔和自然光','黄昏逆光','霓虹冷光','强烈明暗']],
 ['画幅',[framing,'横向 16:9','竖向 9:16','方形 1:1','竖向 3:4']],
 ['视觉风格',[website,'极简留白','杂志排版','科技暗色','温暖复古']],
 ['交互',[motion,'细腻微动效','滚动叙事','静态优先','沉浸式 3D']],
 ['交付范围',[deliver,'信息架构','视觉设计稿','可运行原型','完整源码']]
]);
export function visualPicture(key,value,uid){
 const row=collections.get(key),i=row?.indexOf(value,1)??-1;
 if(i<1)return '';
 const g=brush('vpic-'+String(uid).replace(/[^a-zA-Z0-9_-]/g,''));
 return g.finish(row[0](g,i-1));
}

// Palette, subject and layout are data, never model-supplied markup.
// Composition is in card coordinates. Each prop is drawn relative to its centre.
const scenePalettes=new Map([
 // sky, glow, tint, middle, dark, ink, highlight, contrast
 ['blue',  ['#84bcea','#fcf2d8','#c3e5f4','#468fd3','#2c5893','#172e54','#ffc955','#f07749']],
 ['green', ['#8bcfba','#fff3ce','#c1e5cc','#48a487','#216557','#113f42','#ffd16b','#ea733c']],
 ['amber', ['#ffbe73','#ffefd0','#ffd798','#e18244','#a74739','#59313d','#ffcb42','#29988f']],
 ['rose',  ['#f0a5a8','#ffeed7','#ffd3b9','#db697b','#9b425e','#50294c','#ffca5e','#249a94']],
 ['purple',['#aaa3eb','#ffe2d5','#d8d1f6','#8d78d9','#554699','#2b295b','#ffc951','#ed6e68']],
 ['teal',  ['#70c9d6','#fff3d1','#abe4e6','#259eac','#1b667b','#123754','#ffc35e','#ee6b4e']]
]);
const sceneSubjects=new Set('book chart speech screen canvas camera city nature people tools calendar target idea box food music study fitness'.split(' '));

function sceneProp(subject,col){
 const [sky,glow,tint,mid,deep,dark,gold,pop]=col, paper='#fffbec';
 const disc=(x,y,r,color)=>dot(x,y,r,r,color);
 switch(subject){
 case 'book':
  return path('M-44 -19L0 -15L44 -19V25L4 30Q0 34 -4 30L-44 25Z',dark)+
   path('M-40 -25Q-15 -28 0 -19Q16 -28 40 -25L41 20Q18 19 0 27Q-17 19 -41 20Z',paper)+
   path('M0 -19Q-8 -23 -12 -23V23L0 27Q8 24 13 23V-23Q4 -21 0 -19',deep,.13)+
   ink('M0 -18V25',deep,1.4,.6)+rect(-34,-18,15,9,mid,1.3)+disc(-23,-15,2,gold)+
   path('M-34 -9L-29 -15L-24 -9',deep)+
   seq(4,i=>ink('M-34 '+(-4+5*i)+'q13 0 25 4',deep,1.7,.68))+
   seq(6,i=>ink('M8 '+(-14+5*i)+'q12 -4 25 -4',deep,1.7,.68))+
   path('M23 -25L31 -26V0L27 -5L23 0Z',pop);
 case 'chart':
  return rect(-41,-29,82,60,dark,5)+rect(-41,-31,82,59,paper,5)+
   seq(4,i=>ink('M-34 '+(-17+i*11)+'h68',mid,1,.22))+
   [14,23,18,33].map((height,i)=>rect(-31+i*17,21-height,11,height,[mid,deep,gold,pop][i],1.5)).join('')+
   ink('M-27 -5L-9 -16L8 -9L25 -24',dark,2.5)+
   [[-27,-5],[-9,-16],[8,-9],[25,-24]].map(([x,y])=>disc(x,y,3.5,dark)+disc(x,y,1.6,paper)).join('');
 case 'speech':
  return rect(-44,-30,61,40,deep,14)+path('M-33 6L-36 22L-15 7',deep)+
   seq(3,i=>disc(-29+i*14,-11,3.5,paper))+
   rect(-11,-5,54,33,dark,12)+rect(-11,-8,54,33,paper,12)+path('M24 22L36 34L33 19',paper)+
   ink('M0 3H30M0 13H17',pop,3.5);
 case 'screen':
  return path('M-9 14L-12 29H12L9 14',deep)+rect(-22,27,44,5,dark,2.5)+
   rect(-44,-32,88,55,dark,5)+rect(-40,-28,80,44,sky,2)+rect(-40,-28,80,8,paper,1.5)+
   seq(3,i=>disc(-35+5*i,-24,1.4,[pop,gold,mid][i]))+
   rect(-36,-16,24,28,deep,2)+lines(-32,-12,17,paper,4,5)+
   rect(-8,-16,44,28,paper,2)+rect(-5,-13,38,14,mid,1)+
   disc(24,-7,4,gold)+path('M-5 1L6 -9L17 1H33L24 -5L18 1Z',deep)+rect(-5,5,25,3,deep,1.5);
 case 'canvas':
  return ink('M-31 33L-4 -30M0 18V33M31 33L4 -30',dark,5)+rect(-38,-29,76,48,deep,2)+
   rect(-37,-30,74,46,paper,2)+rect(-32,-25,64,36,tint)+disc(-13,-12,11,pop)+
   path('M-32 11V6L-20 -4L-10 4L10 -15L32 4V11Z',mid)+
   path('M-32 11Q-19 -2 0 5Q16 7 32 -5V11Z',deep)+rect(-42,16,84,5,dark,2)+
   place(34,7,1,24,rect(-2,-16,4,42,gold,2)+rect(-2.7,-17,5.4,9,dark,1)+
    path('M-2 -17Q-9 -24 1 -34Q0 -28 4 -24Q7 -19 2 -17Z',pop));
 case 'camera':
  return rect(-33,-25,14,8,pop,2)+path('M-19 -14L-12 -30H14L21 -14',dark)+
   rect(-43,-20,86,47,dark,7)+rect(-43,-20,86,15,paper,5)+rect(-43,-12,86,7,paper)+
   rect(-38,-2,14,24,deep,3)+rect(26,-16,12,7,gold,1.5)+
   disc(4,3,25,dark)+disc(4,3,21,tint)+disc(4,3,18,deep)+disc(4,3,12,dark)+
   disc(-3,-4,5,white)+disc(12,10,2.5,sky);
 case 'city':
  return disc(10,-11,22,gold)+[[-46,34],[-29,49],[-11,60],[10,40],[27,51]].map(([x,h],i)=>
   rect(x,29-h,19,h,i%2?mid:deep)+rect(x+13,29-h,6,h,dark,0,.35)+
   seq(Math.floor((h-3)/9),j=>rect(x+3,34-h+j*9,3,4,j%2?paper:gold)+rect(x+8,34-h+j*9,3,4,tint))).join('')+
   ink('M-3 -30V-37',deep,2)+path('M-48 30V22L-24 15L-17 22L8 18L13 23L39 15L48 20V30Z',dark);
 case 'nature':
  return disc(14,-10,20,gold)+path('M-46 21L-11 -26L9 1L24 -15L46 21Z',mid)+
   path('M-24 -8L-11 -26L0 -11L-11 -15L-16 -10Z M17 -7L24 -15L30 -5L24 -9Z',paper)+
   path('M-47 29V12Q-25 -1 -6 8Q20 16 47 0V29Z',deep)+
   path('M-12 29Q-11 20 12 19T6 12Q46 17 26 21T13 29Z',tint)+
   seq(3,i=>place(-37+i*11,20+i*3,1-i*.16,0,path('M0 -30L-8 -14H-5L-11 -3H-2V4H2V-3H11L5 -14H8Z',dark)))+
   birds(-37,-23,.58,deep);
 case 'people':{
  const person=(shirt,hair,skin,long)=>path('M-20 26V20Q-18 4 0 4Q18 4 20 20V26Z',shirt)+
   (long?rect(-14,-18,28,24,hair,6):'')+disc(0,-12,14,hair)+
   rect(-4,-4,8,15,skin,4)+dot(0,-9,10,12,skin)+
   path('M-11 -10Q-14 -24 1 -23Q14 -23 11 -10Q4 -11 0 -17Q-4 -11 -11 -10Z',hair)+
   disc(-4,-9,1,dark)+disc(4,-9,1,dark)+ink('M-2 -4Q0 -2 2 -4',deep,1);
  return place(-27,-1,.91,0,person(deep,dark,'#f1b783',true))+place(27,-1,.91,0,person(pop,deep,'#ffd9a2',false))+
   place(0,3,1.14,0,person(gold,dark,'#f9c191',false));
 }
 case 'tools':
  return place(0,0,1,-44,rect(-5,-29,10,68,deep,4)+rect(-7,9,14,31,dark,4)+
    path('M-21 -32H6Q17 -32 22 -19L6 -23H-21Z',dark)+rect(-21,-34,7,14,pop,1))+
   place(0,0,1,45,rect(-6,-22,12,57,paper,5)+disc(0,33,10,paper)+disc(0,33,4,mid)+
    path('M-6 -40A15 15 0 1 0 6 -40V-24H-6Z',paper)+rect(-3,-12,6,32,tint,3));
 case 'calendar':
  return rect(-36,-24,72,57,deep,6)+rect(-36,-26,72,56,paper,6)+rect(-36,-26,72,15,pop,5)+
   rect(-36,-18,72,7,pop)+ink('M-19 -32V-20M19 -32V-20',dark,5)+
   seq(15,i=>rect(-27+(i%5)*12,-6+Math.floor(i/5)*11,7,6,i===3?pop:i%5===4?gold:mid,1.5,.73))+
   disc(26,19,15,dark)+ink('M19 19L24 24L34 13',paper,3.3);
 case 'target':
  return [34,27,20,13,7].map((r,i)=>disc(-5,0,r,[deep,paper,pop,paper,pop][i])).join('')+
   ink('M-5 0L34 -30',dark,3.5)+path('M16 -15L18 -27L32 -36L31 -26L42 -25L28 -15Z',dark)+
   path('M-6 1L-1 -12L7 -2Z',dark);
 case 'idea':
  return seq(7,i=>place(0,-4,1,i*40-120,ink('M0 -27V-34',deep,2.7)))+
   path('M-11 19C-13 8 -23 9 -23 -7A23 23 0 1 1 23 -7C23 9 13 8 11 19Z',gold)+
   ink('M-5 20L-10 -3L-3 1L0 -6L4 1L10 -3L5 20',pop,2.5)+
   ink('M-15 -8Q-15 -17 -7 -20',paper,4)+rect(-11,18,22,13,dark,4)+
   ink('M-9 22H9M-9 27H9',tint,1.3)+rect(-5,30,10,4,dark,2);
 case 'box':
  return path('M-36 -15L0 -32L36 -15V17L0 34L-36 17Z',mid)+path('M0 2L36 -15V17L0 34Z',deep)+
   path('M-36 -15L0 -32L36 -15L0 2Z',glow)+
   path('M-23 -9L13 -26L23 -21L-13 -4V28L-23 23Z',pop)+
   path('M13 -4L-23 -21L-13 -26L23 -9V23L13 28Z',gold)+
   ink('M-36 -15L0 2L36 -15M0 2V34',dark,1.4,.55);
 case 'food':
  return ink('M-40 28V-29M-45 -29V-18Q-45 -10 -40 -10Q-35 -10 -35 -18V-29M41 29V-28Q35 -23 35 2H41',deep,3.4)+
   disc(0,1,33,paper)+disc(0,1,27,tint)+disc(0,1,24,paper)+
   seq(8,i=>place(0,1,1,i*45,path('M0 0Q-16 -7 -7 -23Q5 -23 0 0Z',i%2?'#448f62':'#7fb959')))+
   disc(12,-9,8,'#ed623c')+disc(-13,8,7,'#ed623c')+disc(2,9,8,gold)+
   dot(-4,-5,13,10,white)+disc(-5,-5,6,'#ffae26')+ink('M8 -11Q9 -14 13 -14',paper,1.4);
 case 'music':
  return ink('M-33 10V2A33 33 0 1 1 33 2V10',dark,7)+
   ink('M-20 -25Q0 -41 20 -25',pop,5)+
   [-1,1].map(sign=>rect(sign*33-8,-1,16,26,deep,7)+rect(sign*26-6,-5,12,35,paper,5)).join('')+
   path('M-6 -10L13 -14V11H9V-6L-2 -3V16H-6Z',pop)+dot(-9,16,7,5,pop)+dot(6,11,7,5,pop);
 case 'study':
  return rect(-32,13,63,14,deep,5)+rect(-27,16,59,8,paper,2)+rect(-28,1,65,13,pop,5)+rect(-28,4,59,7,glow,2)+
   path('M-25 -16H25V-3Q0 13 -25 -3Z',dark)+path('M-44 -19L0 -34L44 -19L0 -4Z',deep)+
   ink('M0 -19L32 -13V3',gold,2.3)+disc(0,-19,3,gold)+path('M32 -2L37 10H27Z',gold);
 case 'fitness':
  return place(0,0,1,-20,rect(-45,-4,90,8,deep,3)+rect(-21,-4,42,8,paper,1)+
   seq(7,i=>ink('M'+(-14+i*5)+' -3l-3 6',deep,1.3,.5))+
   [-1,1].map(sign=>rect(sign*26-6,-23,12,46,dark,4)+rect(sign*37-5,-16,10,32,mid,3)+rect(sign*32-2,-14,4,28,gold,1)).join(''))+
   path('M-17 -32L-8 -32L-16 -18H-8L-29 -1L-23 -14H-30Z',gold);
 }
}

export function generatedPicture(scene,id){
 const safeName=v=>typeof v==='string'&&sceneSubjects.has(v);
 const subject=safeName(scene?.subject)?scene.subject:'idea';
 const accent=safeName(scene?.accent)?scene.accent:null;
 const col=scenePalettes.get(scene?.palette)||scenePalettes.get('blue');
 const [sky,glow,tint,mid,deep,dark,gold]=col;
 const g=brush('gen-'+(typeof id==='string'||typeof id==='number'?String(id).replace(/[^A-Za-z0-9_-]/g,'').slice(0,80):'card'));
 const side=scene?.layout==='right'?-1:1,center=scene?.layout!=='left'&&scene?.layout!=='right';
 const x=center?90:90-side*25,far=90+side*53;
 const scenic=subject==='nature'||subject==='city';
 let art=fill(g.gradient([sky,tint,glow],'slant'));
 if(scenic){
  art+=dot(far,29,18,18,glow)+birds(61-side*39,27,.61,deep)+
   path('M-2 62L25 44L57 71L86 36L122 68L154 43L184 58V111H-2Z',mid,.45)+
   path('M-2 79Q27 58 74 77T184 63V112H-2Z',deep,.59)+rect(0,85,180,27,sky)+
   seq(16,i=>rect((31*i)%176,87+(13*i)%24,4+i*3%24,1,glow,.6,.8));
 }else{
  art+=dot(x,63,52,52,glow,.74)+dot(x,63,46,46,white,.33)+
   path('M0 77Q45 63 99 79Q142 91 180 69V112H0Z',mid,.27)+
   path('M0 96Q88 73 180 89V112H0Z',deep,.18)+
   seq(6,i=>dot(i%2?162-i*4:12+i*3,24+(i*33)%53,2+i%3,2+i%3,white,.52));
 }
 const shadow=g.gradient([dark,dark],'radial');
 art+=dot(x,89,57,9,shadow,.34)+place(x,56,scenic?1.09:1,0,sceneProp(subject,col));
 if(accent){
  const ax=center?144:far;
  art+=dot(ax,91,28,5,shadow,.42)+place(ax,72,.51,side*6,sceneProp(accent,col))
 }else if(!scenic){
  art+=spark(far,56,.96,white)+spark(far+side*10,41,.51,gold);
 }
 return g.finish(art+spark(x-side*49,43,.66,white)+spark(x+side*45,27,.84,white));
}
