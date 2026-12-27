// Original editorial covers. Text from the request is used for routing only.
const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
const path=(d,c,opts='')=>`<path d="${d}" fill="${c}" ${opts}/>`;
const line=(d,c,w=1,opts='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${opts}`);
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const bg=c=>rect(0,0,360,154,c);
const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
const dot=(x,y,w,c)=>oval(x,y,w,w,c);
const group=(trans,art,alpha=1)=>`<g transform="${trans}" opacity="${alpha}">${art}</g>`;
const at=(x,y,a,s,art)=>group(`translate(${x} ${y}) rotate(${a}) scale(${s})`,art);
const type=(x,y,v,s,c,font='Georgia,serif',opt='')=>`<text x="${x}" y="${y}" fill="${c}" font-family="${font}" font-size="${s}" ${opt}>${v}</text>`;
const sans='Helvetica,Arial,sans-serif';
const cream='#fff7dd',ink='#252827',orange='#fa5324',blue='#2847d7';
const star=(x,y,s,c)=>at(x,y,0,s,path('M0-12Q1 0 10 0Q1 0 0 12Q-1 0-10 0Q-1 0 0-12',c));
const grain=id=>`<defs><filter id="${id}g" x="0%" y="0%" width="100%" height="100%"><feTurbulence baseFrequency=".69" type="fractalNoise" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs><rect width="360" height="154" filter="url(#${id}g)" opacity=".16" style="mix-blend-mode:multiply"/>`;
const grad=(id,a,b,c)=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="65%" stop-color="${b}"/><stop offset="100%" stop-color="${c}"/></linearGradient></defs>`;
const bean=(x,y,a,s,c='#432317',edge='#e4a274')=>at(x,y,a,s,oval(0,0,6,9,c)+line('M-1-8C5-3-5 3 1 8',edge,1.1));
const leaf=(x,y,a,s,c)=>at(x,y,a,s,path('M0 0Q-16-23 11-51Q28-20 0 0',c)+line('M0 0L8-37','#fff6bd',.7));
const bars=(x,y,w,c)=>group(`translate(${x} ${y})`,rect(0,0,w,2,c)+rect(0,5,w*.74,2,c));
function coffee(n,id){
 const brown='#532c1f',milk='#fff3cd',red='#c64625';
 if(n===0) return bg('#f8dfab')+
  dot(255,79,104,'#f9bb4f')+dot(256,78,95,'#fbd372')+
  leaf(317,114,51,1.3,'#717935')+leaf(318,114,9,1,'#345844')+leaf(212,48,-51,1.1,'#425943')+
  oval(272,99,75,47,'#b34f22')+oval(257,85,72,54,red)+oval(255,81,72,54,'#fff4d2')+oval(254,83,60,43,'#ebbc77')+
  line('M296 74Q331 64 315 87Q309 95 292 96',brown,12)+line('M296 70Q331 60 315 83Q309 91 292 92',cream,11)+
  oval(250,83,49,39,'#e28539')+oval(248,72,51,40,cream)+oval(248,72,45,35,brown)+oval(248,73,43,31,'#ba6328')+
  group('translate(249 71) rotate(-22)',repeat(5,j=>group(`translate(0 ${j*4-5}) scale(${1-j*.14})`,path('M0 24C-52-1-21-25 0-4C19-24 50-3 0 24',j%2? '#d38c42':milk)))+line('M0-15V29',milk,2))+
  bean(175,123,70,1.1)+bean(190,136,36,1.3)+bean(331,131,-20,.8)+star(177,49,.8,brown)+star(312,49,.6,brown)+
  type(23,23,'MOKA',10,brown,sans,'font-weight="900" letter-spacing="2"')+
  type(21,63,'Find your',30,brown)+type(21,93,'flavour.',34,brown,'Georgia,serif','font-style="italic"')+
  repeat(3,j=>rect(23+j*41,112,36,14,[brown,red,'#73843b'][j],8)+rect(32+j*41,118,18,2,milk,1));
 if(n===1) return bg('#f2c698')+rect(145,0,215,128,'#9f5835')+rect(152,0,208,106,'#fbd9a9')+
  rect(178,0,165,99,'#fff0c2')+rect(251,0,7,96,'#be8053')+rect(174,30,172,6,'#c4895b')+
  path('M0 0H132L0 88M152 32L171 0H254L69 134H13','#fff6ce','opacity=".37"')+
  path('M0 93H360V154H0','#b35c32')+path('M0 96H360L248 154H0','#e99957')+
  path('M63 149L174 97H285L172 149M216 149L311 97H348L244 149','#ffd38c')+
  repeat(4,j=>line(`M0 ${104+j*14}H360`,'#934427',.6))+
  oval(201,119,76,9,'#94492f')+oval(231,114,55,8,'#f9e7c7')+oval(229,114,40,5,'#ca8661')+
  line('M249 84Q285 78 268 97Q264 102 249 102','#fff4dd',6)+path('M203 81Q206 114 225 114H237Q254 110 256 81','#faf0da')+
  path('M203 81Q206 114 225 114H235Q222 106 220 84','#e8a269')+oval(229.5,81,26.5,6,'#fff9e7')+oval(229,82,23,4,brown)+
  line('M223 70C234 62 210 54 226 43M235 72C247 62 227 59 239 50','#fff',1.6)+
  path('M187 0H190V35H187M173 41Q175 30 189 30Q203 30 205 41Z',brown)+
  leaf(317,99,-53,1.4,'#4e5f3d')+leaf(312,81,31,1.5,'#547448')+leaf(316,85,-10,1,'#788537')+leaf(316,99,66,1.5,'#314a34')+
  path('M296 79H335L330 121H302','#703d32')+path('M296 79H312L315 121H302','#b04c29')+
  type(22,34,'THE CORNER',9,brown,sans,'letter-spacing="2" font-weight="700"')+type(20,72,'Café Sol',33,brown)+line('M23 81H130',brown)+
  rect(24,110,65,20,'#411f15',11)+type(38,123,'MENU',8,milk,sans,'letter-spacing="2"');
 return bg('#163e34')+
  repeat(8,j=>line(`M140 ${152+j*9}Q186 ${34+j*7} 271 ${41+j*9}T396 ${-28+j*8}`,'#557861',.75))+
  dot(253,79,63,'#f3bc56')+dot(275,56,25,'#f78843')+
  path('M186 105L219 64L238 79L274 55L322 95V155H186','#759156')+
  path('M176 88Q237 53 339 121L360 159H143','#2c6045')+
  repeat(8,j=>line(`M186 ${94+j*6}Q281 ${62+j*11} 341 ${138+j*4}`,'#b9bb62',.8))+
  leaf(235,129,68,1.74,'#416832')+leaf(221,128,-34,1.4,'#234635')+
  bean(248,84,35,4.1,'#462016','#f8b353')+bean(306,122,-47,2.3,'#a34e29','#f2c26b')+bean(182,47,15,1.2,'#e58539','#54261e')+
  star(306,34,.85,milk)+star(163,94,.55,milk)+
  type(22,26,'ORIGIN',10,milk,sans,'letter-spacing="3"')+type(21,67,'From seed',28,milk)+type(21,96,'to cup.',31,milk,'Georgia,serif','font-style="italic"')+
  line('M24 122H143','#d2b475')+repeat(4,j=>dot(24+39*j,122,3,j===0?milk:'#d9a54e'));
}
function portfolio(n,id){
 if(n===0)return bg('#eeeeea')+rect(169,0,191,154,'#d1d3cf')+
  path('M169 0H335L208 154H169','#dedfdc')+path('M243 121L179 133L240 154H360L275 120','#999d9a')+
  grad(id+'h','#ffbd81','#f75117','#a62107')+
  group('translate(253 85) rotate(21)',repeat(24,j=>`<ellipse rx="43" ry="21" fill="none" stroke="url(#${id}h)" stroke-width="11" transform="rotate(${j*5}) translate(${j-12} ${j*1.65-26})"/>`))+
  type(18,24,'Forma Studio',10,ink,sans,'font-weight="bold"')+
  type(16,77,'Objects',37,ink,sans,'font-weight="700" letter-spacing="-2"')+
  type(16,107,'in flux.',37,ink,sans,'font-weight="700" letter-spacing="-2"')+line('M19 119H139',ink)+bars(19,127,66,'#747874');
 if(n===1)return bg('#ecdcbf')+
  repeat(17,j=>line(`M0 ${j*10}H360M${j*24} 0V154`,'#b5a388',.4))+
  at(86,80,8,1,rect(-61,-60,128,123,'#a08b6d')+rect(-65,-64,128,123,'#fffdf2')+
   type(-52,-27,'Studio',26,ink)+type(-52,1,'notes.',31,ink,'Georgia,serif','font-style="italic"')+bars(-50,17,66,ink)+line('M-50 31Q-6 24 8 36T43 25',orange,2))+
  at(184,79,-12,1,rect(-54,-55,121,118,'#ac9b81')+rect(-57,-58,121,118,blue)+
   repeat(10,j=>at(2,0,j*36,1,oval(0,-24,11,25,'#a9d9fa')))+dot(2,0,15,cream))+
  at(284,90,12,1,rect(-54,-51,99,106,'#fffcec')+rect(-47,-44,85,77,'#ffb99d')+
  path('M-47 33V-13L-4-44V33',orange)+path('M-4 33V-24L38-6V33',ink)+dot(13,-26,11,cream)+bars(-47,41,38,'#38352d'))+
  at(177,21,7,1,rect(-25,-8,50,16,'#efe6c8aa'))+at(253,135,-14,1,rect(-24,-7,48,14,'#ecebc2dd'));
 return bg('#161b38')+
  repeat(18,j=>`<ellipse cx="254" cy="80" rx="81" ry="${20+j*1.6}" transform="rotate(${j*9} 254 80)" fill="none" stroke="${['#c5c7ff','#8991fb','#b698fd'][j%3]}" stroke-width=".82"/>`)+
  star(251,82,2.6,'#f5ffbf')+star(189,46,.71,cream)+star(306,121,.86,'#def966')+
  type(22,28,'OPEN STUDIO',9,'#cfef70',sans,'letter-spacing="2"')+
  type(20,72,'Pick a path',26,cream)+
  repeat(3,j=>rect(22,84+j*18,128,14,j===0?'#d6fa74':'#383e62',7)+type(33,94+j*18,['Collaborate','View work','About me'][j],9,j===0?ink:cream,sans));
}
function city(n,id){
 const [a,b,c,haze,shadow,night,glow]=[
  ['#413075','#f69699','#eba998','#ad729b','#553f7f','#192243','#ffe085'],
  ['#48abc5','#c9f4dc','#fff5c9','#75bbb6','#427c85','#23525a','#fff4b8'],
  ['#152452','#ab75a6','#ffb58c','#73619b','#403e79','#0b1938','#ffd28f']
 ][n];
 const towers=(count,y,base,size,col,seed)=>repeat(count,j=>{
  const x=j*(360/count),h=base+Math.sin(j*42.22+seed)*size,w=360/count*.89;
  return rect(x,y-h,w,h,col)+rect(x,y-h,w*.24,h,'#f4ecca30')+rect(x+w*.34,y-h-3,w*.36,4,col)+
   (h>48?line(`M${x+w*.5} ${y-h}v-12`,col,.7)+dot(x+w*.5,y-h-12,1.1,glow):'')+
   (count<24?repeat(5,k=>rect(x+w*.37,y-h+k*4+4,w*.4,.9,k%2?'#ffffff4a':glow)):'');
 });
 const sky=grad(id,a,b,c)+bg('url(#'+id+')')+dot(n===2?232:219,51,27,glow)+
   repeat(11,j=>rect((j*143)%350,14+(j*31)%55,7+j*4,1.6,'#fff8df77',2))+
   towers(38,119,47,17,haze,1)+towers(23,126,52,22,shadow,8);
 if(n===0)return sky+
   path('M0 110V0H57V59H95V20H123V93L173 108M360 112V0H315V41H280V93L231 107',night)+
   repeat(9,j=>rect(9,5+j*9,42,1,'#98b6ef')+rect(102,29+j*6,13,2,'#eb856a')+rect(286,50+j*5,13,1,glow))+
   path('M0 40L172 97V102L0 70M360 51L215 97V102L360 75',night)+line('M0 40L172 97M360 51L215 97','#ffbb86',2)+
   path('M0 100H360V154H0',night)+path('M169 101H215L305 154H48',shadow)+
   repeat(39,j=>rect(112+(j*73)%137,103+j*1.3,3+(j*4)%38,1.2,[glow,haze,'#ff9289'][j%3]))+
   line('M139 104L0 147M254 104L356 142','#ff9d74',2)+
   path('M170 136L187 104H193L202 136Z',night)+dot(190,101,4,night);
 if(n===1)return sky+rect(0,113,360,43,'#e6f6d5')+
   repeat(3,j=>{const x=[55,302,164][j],y=[74,96,131][j],w=[70,77,59][j];
    return rect(x-w*.76,y,w*1.5,91,shadow)+repeat(7,k=>rect(x-w*.56+k*12,y,5,81,'#87c7bc'))+
    oval(x,y+7,w,18,night)+oval(x,y+3,w,17,'#fff6cd')+oval(x,y,w-1,15,'#5d914f')+
    repeat(16,k=>{const p=x-w*.82+(k*41)%(w*1.62),q=y-3-(k*15)%26;
      return line(`M${p} ${y}V${q}`,night,1.8)+dot(p,q,6+k%7,['#2f6b50','#93bd57','#6d9e47'][k%3])})})+
   line('M62 73Q135 125 286 94','#fff7d6',4)+line('M62 68Q135 120 286 89',night,1.1)+
   leaf(0,161,34,1.6,night)+leaf(0,161,61,1.5,'#30704f')+leaf(353,171,-52,1.85,night);
 return sky+towers(17,154,48,24,night,2)+
  repeat(16,j=>dot(41+(j*89)%277,9+(j*53)%63,1,'#ffffffae'))+
  path('M0 0H360V154H0ZM26 21Q26 9 40 9H301Q314 9 314 24V117Q314 132 298 132H41Q26 132 26 119Z',night,'fill-rule="evenodd"')+
  rect(69,8,8,126,night)+path('M125 9H184L113 132H80M217 9H228L156 132H146','#fff9eb22')+
  line('M33 141H306',haze,1.5)+line('M111 27H203M94 34H177','#fff5d865',3)+
  path('M110 136Q118 100 140 94Q124 58 156 56Q186 56 170 94Q202 106 200 136',night,'opacity=".64"');
}
function abstract(n,id){
 if(n===0)return grad(id,'#1667ce','#7fd9eb','#f5ebbd')+bg('url(#'+id+')')+dot(194,72,50,'#fff5cd')+
  repeat(27,j=>line(`M-10 ${50+j*4}C105 ${25+j*1.2} 157 ${196+j*2} 235 ${91+j*3}S361 ${47+j*3} 370 ${58+j*4}`,j%3?'#195d9e':'#ecfdfa',1.6))+
  repeat(7,j=>star(71+(j*43)%253,19+(j*23)%45,.32+.1*(j%3),cream));
 if(n===1)return bg('#ffdbaf')+dot(183,79,110,'#ffba78')+
  repeat(16,j=>at(180,79,j*22.5,1,oval(0,-47,17,46,j%2?orange:'#e7271b')))+
  dot(180,79,38,'#fff3b8')+dot(180,79,26,'#493362')+star(180,79,1.4,cream)+
  star(58,53,1.35,orange)+star(299,97,1.7,orange);
 return bg('#302764')+
  repeat(29,j=>`<ellipse rx="110" ry="48" cx="180" cy="77" transform="rotate(${j*6} 180 77)" fill="none" stroke="${['#8c8dff','#dcbbff','#988add'][j%3]}" stroke-width="1"/>`)+
  star(180,77,2.3,'#efffa8')+star(67,31,.85,cream)+star(284,112,1.42,'#f1ff91')+dot(114,97,6,'#fff4fa');
}
export function illustration(t,idea,direction,i,round=0){
 const slot=[0,1,2].includes(i)?i:0, id='fc'+slot;
 const subject=String(idea)+' '+String(direction?.title||'');
 const cafe=/咖啡|coffee|café/i.test(subject);
 const urban=t?.id==='cinematic-city'||/城市|夜景|天际线|街区|未来城|赛博|都市|楼群|城镇|city|skyline/i.test(subject);
 const theme=cafe&&['web','image'].includes(t?.cat)?coffee:t?.cat==='web'&&!['developer','debugging'].includes(t.id)?portfolio:t?.cat==='image'&&urban?city:abstract;
 const v=Number.isSafeInteger(round)&&round>0?round%3:0;
 const n=slot;
 const effect=v?` style="filter:hue-rotate(${theme===abstract?(v===1?95:225):(v===1?-14:18)}deg)"`:'';
 return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" viewBox="0 0 360 154" preserveAspectRatio="xMidYMid slice" width="100%" height="100%"${effect}>${theme(n,id)}${grain(id)}</svg>`;
}
