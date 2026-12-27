// Picture postcards for the trip planner. All artwork uses fixed, local shapes.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const path=(d,c)=>`<path fill="${c}" d="${d}"/>`;
const line=(d,c,w=1)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
const el=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
const dot=(x,y,r,c)=>el(x,y,r,r,c);
const at=(x,y,z,a,s)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${z})">${s}</g>`;
const ink='#172f44',milk='#fff5d9',gold='#ffc549',peach='#f69362';
const cloud=(x,y,s)=>at(x,y,s,0,path('M-28 1Q-26-3-17-3Q-15-10-6-8Q3-21 13-8Q20-8 22-3Q28-3 31 1Z','#fff9e2ad'));
const birds=(x,y,s=1)=>at(x,y,s,-10,line('M0 0Q4 0 6 4Q7 1 11 0M16-5Q18-5 20-2Q21-4 24-5',ink,1.5));
const pine=(x,y,s,c)=>at(x,y,s,0,path('M0 0L-5 13L-2 11L-8 23L-4 21L-11 35L-6 32L-13 46H13L6 32L11 35L4 21L8 23L2 11L5 13Z',c)+box(-1,41,2,11,c));
const waves=(x,y,w,c,n=14)=>repeat(n,i=>box(x+i*43%w,y+i*11%17,3+i*7%16,i%3===0?1.6:.8,c,1));
const hat=(x,y,s,a,c)=>at(x,y,s,a,el(0,0,19,4,c)+path('M-11-1Q-11-13-1-13Q10-14 11-1Z',c)+path('M-11-6Q0-3 11-6V-3Q0 0-11-3Z','#904234')+line('M-17 0Q-2 4 17 0','#fff0ac',1.1));
const frond=(x,y,s,a,c)=>at(x,y,s,a,path('M0 0Q-23-28 12-55Q12-24 0 0',c)+line('M0 0Q-1-27 8-45','#ffffff38'));
function solo(){
 return dot(130,27,15,milk)+cloud(39,27,.84)+cloud(154,36,.48)+birds(94,14,.64)+
 path('M0 38L29 18L56 47L92 25L104 38L117 30L139 46L180 24V68H0Z','#71a2b5')+
 path('M0 38L29 18L49 41L32 30L29 34L25 28L18 33L17 30ZM73 37L92 25L104 38L95 33L92 35L91 30ZM139 46L180 24L167 39L162 37L151 43L151 40Z','#edf9ee')+
 path('M0 21L24 40L56 51L102 59H0ZM101 60L149 42L158 48L180 36V60Z','#35657c')+
 box(0,59,180,47,'#42bdbb')+path('M0 60L55 71L83 62L161 64L180 60Z','#9febe1')+
 waves(45,64,128,'#c6f7df')+path('M180 48L147 59L121 63L161 61L180 62Z','#216066')+
 repeat(9,i=>pine(i*7-5,48-i*9%14,.78-i*.029,'#124654'))+pine(174,55,1.2,'#154958')+pine(161,75,.65,'#206363')+
 path('M0 70L43 82L55 90L98 84L132 99L180 84V112H0Z','#38705b')+
 path('M0 97L36 89L67 99L105 94L133 100L161 95L180 101V112H0Z','#133b46')+
 path('M43 112L39 80Q39 58 55 55L80 54Q98 56 99 81L94 112Z','#ee6336')+
 path('M75 55Q86 53 93 61L98 75L92 72L84 59L74 58Z',gold)+
 path('M52 53Q45 25 65 25Q84 25 78 51L74 57L58 56Z',ink)+
 path('M48 40Q47 20 64 20Q82 20 81 37Z','#ffb746')+box(46,34,37,9,'#f79d37',3)+
 repeat(8,i=>line(`M${49+i*4} 36l1 5`,'#d77c2f',1.3))+
 path('M45 63Q63 55 85 61L79 48Q61 45 49 51Z','#bc3724')+
 path('M45 69Q54 57 80 64L86 75L94 112H39Z','#152e42')+
 box(47,68,34,49,'#244d61',8)+box(45,67,38,18,'#396376',7)+box(51,83,27,19,'#2e596b',4)+
 line('M53 72V89M74 72V89','#c88447',3)+box(59,73,10,5,'#ffb658',1)+
 path('M94 112L106 87L98 80L89 92Z','#f98938')+line('M99 116L106 77',ink,2.4)+el(105,84,4,5,'#a73d28');
}
function pair(){
 return dot(119,44,23,'#ffefae')+cloud(22,32,.58)+birds(133,23,.81)+
 path('M0 37L27 45L43 57L65 65H0ZM180 43L166 45L146 57L111 65H180Z','#9e6580')+
 box(0,63,180,49,'#cf7282')+path('M102 63H138L127 68L140 70L123 73L147 77L124 78L130 81L96 88L111 80L102 78L113 72L99 69L114 67Z','#ffce77')+
 waves(7,67,169,'#ffaf7e',21)+waves(101,65,30,'#ffedab',8)+
 path('M0 46L32 61L60 73L10 72L0 70ZM180 53L164 60L171 63L136 68L180 68Z','#604469')+
 path('M0 88Q43 76 83 87L107 85L139 100L180 93V112H0Z','#513856')+
 path('M0 99L29 92L59 96L100 88L133 102L180 97V112H0Z','#2f2d48')+
 path('M31 94L38 62Q38 49 54 48H62Q74 51 77 62L86 87L76 95Z','#285270')+
 path('M43 64L41 89L69 87L66 74Q54 77 43 64','#233c5a')+
 path('M48 49L43 34Q44 22 55 23Q68 22 67 35L62 48Z','#302841')+
 path('M43 34Q42 23 50 23Q60 16 68 27L65 38L56 35L53 39Z','#2d263d')+
 line('M65 27Q69 36 64 42M64 49Q72 50 74 56','#ffbb6f',1.6)+
 path('M72 56Q83 49 93 56Q101 63 103 90L111 96H71Z','#fa7742')+
 path('M73 57Q63 52 64 40Q63 28 75 28Q87 27 90 42Q88 53 98 60Q91 71 78 67Q69 65 69 61Z','#452638')+
 line('M76 28Q87 27 90 39Q89 53 97 59M96 60L102 78','#ffb666',2)+
 path('M42 82Q57 84 70 84L84 83Q93 90 74 90L41 90Z','#d7543a')+
 path('M87 64Q68 61 65 53L73 56Q80 59 87 64Z','#392235')+
 frond(160,120,.85,-44,'#42314a')+frond(167,117,1,17,'#352942');
}
function friends(){
 return cloud(36,30,1.3)+dot(128,23,13,milk)+birds(58,16)+
 path('M0 57L30 37L48 44L72 31L111 44L135 36L180 49V90H0Z','#499889')+
 path('M0 69L37 57L69 65L151 42L180 52V91H0Z','#217875')+box(0,83,180,30,'#eca951')+
 el(82,99,72,6,'#bb7138')+box(-16,36,92,54,'#fff3d6',12)+
 box(-20,58,100,32,'#e96837',7)+box(4,42,26,14,'#296070',2)+
 path('M35 42H65L73 56H35Z','#2a5467')+box(-10,62,90,3,'#f5ae43')+box(70,71,10,7,milk,2)+
 dot(18,87,12,ink)+dot(18,87,5,milk)+dot(65,87,12,ink)+dot(65,87,5,milk)+
 box(5,30,48,5,ink,2)+box(9,22,38,9,'#db8747',3)+
 at(95,13,1,-5,line('M0 61Q24 44 32 8',ink,2)+path('M32 9Q12-2 5 17Q20 9 32 9Q19-15 1-2Q25-8 32 9Q37-12 52-6Q39-4 32 9Q60 0 65 20Q50 12 32 9Q52 18 45 31Q40 16 32 9',ink))+
 line('M62 66L41 49L34 29M115 64L142 51L153 32','#b56337',6)+
 line('M34 30L29 24M34 30L35 22M153 32L153 24M153 32L159 26','#b56337',2.8)+
 [0,1,2].map(i=>at(53+i*34,[50,40,49][i],1,[5,-1,-8][i],
 path('M-17 64L-15 26Q-14 13-4 10H5Q17 12 19 31L20 66Z',[gold,'#17516a','#f15c3e'][i])+
 box(-6,3,12,12,'#b4693c',3)+el(0,0,10,12,ink)+
 (i===0?hat(-1,-3,.9,5,milk):i===1?path('M-11 0Q-12-12-1-13Q10-15 12-4L19-1L10 1Z','#eb5033'):path('M-11 0Q-10-11-1-11Q10-10 10 0L14 21Q-1 29-14 19Z','#5b322d')+dot(2,-11,6,'#5b322d'))+
 box(-13,44,29,28,'#273f51',2))).join('')+
 line('M91 58Q69 55 49 64M89 58Q117 56 135 65','#205770',8)+
 line('M49 64L45 62M135 65L142 62','#c6794b',5)+line('M62 82Q70 87 83 85M112 80Q100 86 93 85','#b16338',5);
}
function family(){
 return cloud(137,30,1.07)+cloud(31,22,.67)+birds(90,18,.8)+
 path('M0 39L29 46L34 50L61 54H0ZM180 35L135 52L180 54Z','#368d8b')+
 box(0,53,180,30,'#1fafbf')+waves(0,54,163,'#b1f1df')+
 path('M0 69Q40 65 69 72T180 66V112H0Z','#fff8da')+
 path('M0 72Q37 67 73 75T180 69V112H0Z','#ffd891')+
 path('M0 83Q66 95 180 78V112H0Z','#ffba69')+
 line('M14 51L14 25',ink,1.5)+path('M16 26L28 47H16Z',milk)+path('M13 32L13 47H4Z','#fb8650')+path('M3 49H29L24 53H8Z',ink)+
 [[40,33,1.05],[77,57,.68],[105,59,.64],[140,28,1.13]].map(([x,y,s],i)=>at(x,y,s,0,
 el(5,66,18,2.2,'#e5884e')+
 line('M-6 39L-6 64M6 39L7 64','#b95f33',5)+
 line(i===0?'M-9 17L-17 43M11 18L25 37':i===3?'M-11 17L-24 36M11 16L17-1L15-12':'M-9 17L-24 14M9 17L21 19','#bf6532',4.8)+
 box(-5,4,10,12,'#b96739')+
 (i===3||i===1?box(-12,32,24,15,ink,2)+box(-14,12,28,23,i===3?'#1b6978':'#f86b3c',5):path('M-10 12H10L17 47H-17Z',i===0?'#f25c40':'#f5ab20'))+
 el(0,1,9,11,'#462d2a')+(i===3?'':hat(0,-1,.86,-5,i===1?'#fa813a':milk)))).join('')+
 frond(6,115,.7,36,'#348877')+frond(179,119,.78,-30,'#22746b');
}
function stroll(){
 return cloud(78,22,.77)+birds(30,14,.76)+
 repeat(5,i=>at(i*40-10,[57,41,46,24,36][i],1,0,
 box(0,0,46,85,[milk,'#e49759','#f7c268','#fcb484','#d16d46'][i])+
 path('M-4 2L4-7H43L48 2Z','#a34627')+
 repeat(2,j=>box(7+j*18,10,10,15,'#285962',1)+line(`M${12+j*18} 10v15`,'#e0af73'))))+
 box(102,49,53,44,'#875337')+box(110,54,36,37,'#19546a')+
 repeat(8,i=>path(`M${102+7*i} 45h7l3 12q-5 6-8 0Z`,i%2?'#e85c35':milk))+
 path('M0 87L180 80V112H0Z','#ffdc95')+path('M0 91L180 85L180 90L0 105Z','#f3b169')+
 repeat(4,i=>dot(130+i*18,84-i%2*8,11,'#6f9647'))+
 box(18,9,6,83,'#74442a')+line('M20 60L44 19M20 38L2 19','#74442a',4)+
 repeat(11,i=>dot(i*23%52-4,i*17%43,16,i%2?'#398159':'#73a544'))+
 el(73,104,52,3,'#be8147')+
 [47,103].map(x=>dot(x,83,20,ink)+dot(x,83,17.5,milk)+dot(x,83,15.5,'#d6bb81')+repeat(5,j=>at(x,83,1,36*j,line('M-16 0H16',milk,.6)))+dot(x,83,3,ink)).join('')+
 line('M47 83L61 58L71 83H47M71 83L94 61L63 64M103 83L91 48H83','#ce412e',3.4)+line('M61 59L59 53M53 53H66M85 48H91',ink,3)+
 path('M96 49H117L113 63H99Z','#b67339')+line('M97 54H115M98 59H114',gold,2)+
 repeat(10,i=>dot(95+i*11%24,48-i*7%12,4,[milk,'#f45653','#ed8140','#46855a'][i%4]));
}
function express(){
 return dot(66,31,18,'#fff2ce')+cloud(135,20,.8)+
 path('M0 56L38 43L73 56L113 17L130 35L143 32L180 48V79H0Z','#637ba0')+
 path('M90 40L113 17L128 34L118 32L115 37L110 30L104 37L103 34Z',milk)+
 path('M0 39L39 58L78 54L101 48L128 51L180 36V73H0Z','#326e82')+
 box(0,66,180,50,'#6acbc6')+waves(0,68,165,'#abeae1')+
 path('M0 81L180 64V112H0Z','#819d59')+
 path('M0 76L180 69V90L0 83Z',ink)+
 repeat(4,i=>path(`M${19+i*47} 82h9l6 30h-6Z`,'#215267'))+
 path('M0 74L180 68V77L0 78Z','#f6dbc0')+
 path('M180 23L77 43Q63 46 47 57L20 68Q10 76 34 75L180 69Z','#fffbec')+
 path('M180 33L86 48L87 56L180 44Z','#becfcc')+
 path('M80 47Q67 47 48 59L69 56Z','#174969')+
 repeat(7,i=>box(87+i*14,49-i*2,9,6+i*.3,'#203d5c',2))+
 path('M19 72L180 56V61L27 75Z','#0684ae')+path('M26 70L180 53L180 54L26 71Z','#f87140')+
 line('M71 72L180 67','#abc2bf',2)+line('M0 26H43M5 31H54M0 38H33','#fff4cf',1.7)+
 path('M0 100L180 85V112H0Z','#f7b337')+
 repeat(12,i=>line(`M${i*19%180} ${96+i*3%17}l-23 3`,i%2?milk:'#e16827',2));
}
function craft(){
 return dot(88,49,56,'#ffcc76')+
 repeat(2,i=>at(28+i*117,47,1,0,path('M-11-32H11V-16C24-10 25-1 13 14H-13Q-27-7-11-16Z','#b45d3e')+box(-14,-34,28,5,'#854340',2)))+
 box(0,60,180,52,'#a05239')+box(0,65,180,47,'#c87a4d')+
 el(90,101,78,14,'#843f31')+el(90,97,65,14,'#613736')+el(90,93,65,14,'#fff1cf')+el(90,93,53,10,'#deac80')+
 path('M58 42C68 60 46 62 67 91Q90 99 113 91C134 62 112 60 122 42Z','#b64928')+
 path('M59 43C70 60 46 69 73 91Q98 95 105 89C126 68 103 59 115 43Z','#ee7942')+
 el(90,42,32,9,'#ffb260')+el(90,42,27,5.5,'#903a28')+
 repeat(6,i=>line(`M63 ${52+i*6}q25 11 54 0`,'#ffae5e',1.7))+
 path('M0 15L37 32Q48 33 60 45L74 56Q80 64 72 64L57 54L68 72Q77 80 69 82Q52 78 45 65L31 57L0 46Z','#793b32')+
 path('M0 13L37 30Q52 32 60 43L74 55Q77 63 70 61L54 51Q57 62 66 69L71 77Q50 71 46 58L0 43Z','#f9bd87')+
 path('M180 23L132 40Q120 41 107 57Q102 67 110 63L123 55L115 70L100 82Q105 89 116 85Q129 81 142 65L180 55Z','#863d30')+
 path('M180 20L132 38Q120 38 107 55Q103 64 112 59L124 53L116 68L100 80Q113 86 127 73L143 62L180 50Z','#f9bd87')+
 path('M0 6L35 25L23 59L0 50ZM180 13L146 27L155 62L180 54Z','#21586a')+
 line('M25 21L13 52M156 25L164 55','#72b5b0',4);
}
function food(){
 return repeat(6,i=>box(i*36-5,0,28,73,i%2?'#883530':'#622836'))+
 repeat(4,i=>at(i*53+8,11+(i%2)*6,.9,0,el(0,0,15,20,'#f0562c')+el(0,-2,9,16,'#ff9932')+box(-8,17,16,4,ink)+box(-1,20,2,8,gold)))+
 box(0,72,180,40,'#c56937')+el(91,103,70,7,'#792d29')+
 path('M27 57Q32 109 89 106Q147 109 153 57Z','#fff2d6')+
 path('M28 60L51 66Q61 104 109 105Q42 118 28 60Z','#9bc7c5')+
 line('M36 80Q89 103 144 80M44 89Q90 108 136 89','#227185',3)+
 el(90,58,64,23,'#fffadf')+el(90,58,58,19,'#b63c1d')+el(90,60,55,16,'#f57618')+
 repeat(6,i=>line(`M${55+i*6} 66q-24 -12 13-19t21 18q-10 10-20-3t16-7`,'#ffd66a',2.4))+
 repeat(5,i=>line(`M${82+i*4} 63q10 -6 4-20t4-16`,'#ffdd73',3))+
 line('M80 27L164 0M82 30L179 6','#351920',3.8)+line('M85 26L164 0M83 29L180 5','#eca045',1.2)+
 at(121,60,1,-25,el(0,0,18,12,'#fff3ca')+el(-2,1,9,7,'#e75314')+el(-5,-1,4,2,'#ffb620'))+
 repeat(12,i=>at(48+i*7%28,49+i*4%15,1,i*43,el(0,0,8,4,i%2?'#78ab37':'#1f6a40')))+
 repeat(12,i=>box(63+i*13%55,45+i*11%27,4,3,i%2?'#398437':'#fff1c9',1))+
 line('M62 34C47 21 70 16 57 3M76 20Q66 16 76 6','#fff6e9b3',2.5);
}
function wild(){
 return dot(99,26,16,'#fff3ba')+birds(55,14,.77)+path('M0 26Q27 15 65 39Q99 57 131 24L180 20V112H0Z','#709e72')+
 path('M0 20L37 30L59 49L136 39L180 20V112H0Z','#418567')+
 path('M0 29L79 46L125 36L180 46V112H0Z','#165e59')+
 path('M63 42L118 37Q103 59 128 88L72 89Q85 76 76 48Z','#a6f0d4')+
 path('M66 42L104 39L95 72L91 58L90 83H78L82 57Z','#f7ffdc')+
 line('M106 42L106 62M101 60L99 73M88 43L86 67',milk,2)+
 repeat(12,i=>pine(i<6?i*13:53+i*11,16+i*17%35,.92,'#0b4b48'))+
 box(0,86,180,26,'#3fb5a4')+
 repeat(9,i=>el(62+i*8,86-i*5%9,14,9,i%2?'#88dfcd':'#dfefd0'))+
 waves(24,91,117,'#a4f5ce')+
 repeat(6,i=>el(i*49%202,94+i*31%18,13+i,8,'#154e46'))+
 repeat(9,i=>frond(i<5?i*9:106+i*8,120,1.2-i%3*.4,i*39%110-53,i%2?'#85bb4b':'#307849'));
}
function culture(){
 const roof=(x,y,s)=>at(x,y,s,0,path('M-5-16Q-23-2-60-6L-47 4H47L60-6Q25-2 5-16Z','#173a4a')+path('M-41 4H41L36 8H-36Z','#cb4823')+line('M-57-3Q0 5 57-3',gold,1.8));
 return dot(44,29,22,'#ff8955')+cloud(44,41,.72)+birds(72,12,.8)+
 path('M0 31L20 38L52 65L100 60L145 33L180 45V112H0Z','#a68891')+
 path('M0 54L37 75L111 68L180 42V112H0Z','#526f71')+
 line('M99 8V33','#572b27',2)+dot(99,16,3,gold)+
 repeat(3,i=>at(99,32+22*i,.54+.22*i,0,
 box(-34,0,68,35,'#97322a')+box(-29,4,58,22,'#4b3031')+
 repeat(5,k=>box(-31+14*k,7,4,23,'#ec5525')+box(-31+14*k,16,4,3,gold))+
 roof(0,0,1)))+box(61,101,77,6,ink)+box(47,106,107,6,'#344753')+
 path('M0 48L21 56L54 74L61 112H0ZM180 65L149 87L125 112H180Z','#862834')+
 repeat(14,i=>dot(i<8?i*21%43-6:146+i*17%42,65+i*19%45,12+i%4,[peach,'#ce3c24','#fa662a','#e24522'][i%4]))+
 repeat(7,i=>dot(i*8,103+i*7%10,13,i%2?'#c12722':'#902430'));
}
function market(){
 const stall=(x,y,s,a,b)=>at(x,y,s,0,
 box(3,9,77,56,'#714132')+box(8,20,66,37,'#342d2d')+
 repeat(3,i=>box(16+21*i,20,2,16,milk)+el(17+21*i,29,5,7,gold))+
 repeat(8,i=>path(`M${7+8*i} 0h8l${2*i-6} 23q-4 10-10 0Z`,i%2?milk:a))+
 box(5,46,72,13,'#ba6333')+box(1,59,80,19,b)+
 repeat(32,i=>dot(7+i*17%69,55-(i*11%13),4.5,[gold,'#f77a2d','#80b534'][i%3]))+
 line('M3 60H80M3 67H80','#f9bd71',2));
 return cloud(90,15,.67)+
 repeat(7,i=>at(i*30-5,10+i*61%31,1,0,box(0,0,35,73,i%2?'#ffb86b':milk)+box(-1,0,38,4,'#ba5d3e')+box(8,10,9,14,'#275768')+box(21,10,9,14,'#275768')))+
 path('M0 63H180V112H0Z','#f4ca82')+
 line('M0 4Q87 44 180 0','#714132',1.5)+
 repeat(9,i=>at(10+i*18,5+17*Math.sin(i*.37),1,0,path('M0 0H12L5 10Z',[peach,'#048883','#e1422b'][i%3])))+
 stall(105,36,1,'#168780','#98422c')+stall(-14,21,1.2,'#dc482a','#ba532a')+
 el(90,107,27,4,'#ca8c53')+line('M85 91L86 105M98 88L97 105','#794338',4)+
 path('M76 86L80 59L91 53L104 61L107 94L74 94Z','#174d66')+
 el(91,51,9,11,ink)+hat(92,45,.95,-7,'#ffbc53')+
 line('M81 64L69 78M101 64L112 78','#92482d',5)+
 line('M102 79Q112 66 119 79',ink,2)+path('M99 78H122L118 92H100Z','#ff862c');
}
const topics=new Map([
 ['同行人',new Map([['独自出发',[solo,'#43abc8','#bde8e6']],['两个人',[pair,'#ec777d','#ffb765']],['朋友同行',[friends,'#65bfcc','#f7e6a3']],['全家同行',[family,'#62c7e1','#f0fcd9']]])],
 ['节奏',new Map([['轻松闲逛',[stroll,'#80d4d8','#fff8d7']],['高效游览',[express,'#328ac9','#bde9ee']],['深度体验',[craft,'#963c25','#ffb061']]])],
 ['偏好',new Map([['街巷美食',[food,'#65272f','#952b1d']],['自然风光',[wild,'#85caad','#ffefad']],['人文艺术',[culture,'#f9b483','#ffe1a2']],['当地生活',[market,'#81ceeb','#fee9ca']]])]
]);
export function tripPicture(key,value,uid){
 const spec=topics.get(key)?.get(value);
 if(!spec)return '';
 const [scene,a,b]=spec;
 const id='trip'+String(uid).replace(/[^A-Za-z0-9_-]/g,'');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}s" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/></linearGradient><filter id="${id}f" x="0%" y="0%" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".52" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs><rect width="180" height="112" fill="url(#${id}s)"/>${scene()}<rect width="180" height="112" filter="url(#${id}f)" opacity=".16" style="mix-blend-mode:multiply"/></svg>`;
}
