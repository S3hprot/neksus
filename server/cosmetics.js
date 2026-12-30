'use strict';
// Nexus: украшения, плашки, эффекты и рамки. Всё нарисовано кодом (SVG + CSS).
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k.filter(x=>x||x===''));return e};
const rnd=(i,m=1)=>{const x=Math.sin(i*91.7+7.3)*43758.5;return (x-Math.floor(x))*m};
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const svg=(vb,body,extra='')=>`<svg viewBox="${vb}" aria-hidden="true" ${extra}>${body}</svg>`;
const delay=s=>`style="animation-delay:-${s.toFixed(2)}s"`;

const butterfly=(x,y,s,c,d=0)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="bob" ${delay(d*3)}><g class="flap" ${delay(d)}><path fill="${c}" d="M0 0C-2-8-13-13-13-5C-13 0-6 1 0 1C-7 1-10 8-6 10C-2 11 0 5 0 2C0 5 2 11 6 10C10 8 7 1 0 1C6 1 13 0 13-5C13-13 2-8 0 0Z"/></g><path stroke="#fff" stroke-width="1.2" d="M0-2v8"/></g></g>`;
const star=(x,y,r,c,d=0)=>`<g transform="translate(${x} ${y})"><path class="tw" ${delay(d)} fill="${c}" d="M0 ${-r}Q${r*.18} ${-r*.18} ${r} 0Q${r*.18} ${r*.18} 0 ${r}Q${-r*.18} ${r*.18} ${-r} 0Q${-r*.18} ${-r*.18} 0 ${-r}Z"/></g>`;
const flake=(x,y,r)=>`<g transform="translate(${x} ${y})"><path class="spin" stroke="#e3f6ff" stroke-width="1.3" stroke-linecap="round" d="M0 ${-r}V${r}M${-r*.87} ${-r/2}L${r*.87} ${r/2}M${-r*.87} ${r/2}L${r*.87} ${-r/2}"/></g>`;
const petal=(x,y,a,s,c)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path fill="${c}" d="M0 0C3-5 10-5 10-1L8 0L10 1C10 5 3 5 0 0Z"/></g>`;
const blossom=(x,y,s,d=0)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="bob" ${delay(d)}>${times(5,i=>petal(0,0,i*72,1,i%2?'#ffc2dc':'#ff9cc6'))}<circle r="2.6" fill="#ffe48a"/></g></g>`;
const ring=(r,c,w,extra='')=>`<circle cx="50" cy="50" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const flames=(a,b)=>ring(38,a,4,`class="glow" style="color:${a}"`)+times(18,i=>{const h=9+rnd(i,8);return `<g transform="rotate(${i*20} 50 50) translate(50 14)"><path class="flick" ${delay(rnd(i+3))} fill="${i%2?a:b}" d="M-6 3C-7-3 0-5-2${-h}C4 ${-h*.6} 8-2 6 3Z"/></g>`});

// ---------- Украшения аватара ----------
const DECOS=[
 {n:'Нет'},
 {n:'Пульс',s:()=>ring(40,'#3ee6b5',3.5,'class="pulse"')+ring(40,'#3ee6b5',1.5,'class="ripple"')},
 {n:'Орбита',s:()=>ring(43,'#ffffff45',1,'stroke-dasharray="2 5"')+'<g class="rot s6"><circle cx="50" cy="7" r="9" fill="#ffb34745"/><circle cx="50" cy="7" r="5" fill="#ffb347"/></g><g class="rot s3 rev"><circle cx="93" cy="50" r="3.5" fill="#8a7dff"/></g>'},
 {n:'Вихрь',s:()=>'<g class="rot s2"><path fill="none" stroke="#ff6ec7" stroke-width="4.5" stroke-linecap="round" d="M50 9a41 41 0 0 1 41 41"/><path fill="none" stroke="#3ee6ff" stroke-width="4.5" stroke-linecap="round" d="M50 91A41 41 0 0 1 9 50"/></g><g class="rot s3 rev">'+ring(46,'#8a7dff',1.5,'stroke-dasharray="30 42"')+'</g>'},
 {n:'Жар',s:()=>flames('#ff3d3d','#ffb02e')},
 {n:'Мотыльки',s:()=>ring(38,'#d9ceff',1.5,'class="glow" style="color:#c9b8ff"')+butterfly(17,24,1,'#f1edff',0)+butterfly(87,36,.75,'#bfa8ff',.2)+butterfly(27,86,.65,'#fff',.35)+star(80,82,5,'#fff',.4)+star(72,10,3.5,'#fff',1.1)},
 {n:'Ушки',s:()=>'<g class="ear l"><path fill="#2b2f4c" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" d="M14 34L14 1L43 15Q26 19 14 34Z"/><path fill="#ff9ac8" d="M18 25L18 8L33 15Z"/></g><g class="ear r"><path fill="#2b2f4c" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" d="M86 34L86 1L57 15Q74 19 86 34Z"/><path fill="#ff9ac8" d="M82 25L82 8L67 15Z"/></g>'},
 {n:'Изумрудный огонь',s:()=>flames('#13b86a','#b6ff6a')},
 {n:'Затмение',s:()=>`<g class="glow" style="color:#ff8a2a">${ring(41,'#ff7a1a',7,'opacity=".45"')}${ring(38.5,'#ffd58a',2.5)}</g><g class="rot s3">${ring(41,'#fff',3,'stroke-dasharray="34 224" stroke-linecap="round"')}</g><g class="rot s12">${times(7,i=>`<circle cx="${50+46*Math.cos(i*.9)}" cy="${50+46*Math.sin(i*.9)}" r="${1+rnd(i,1.6)}" fill="#ffb45e"/>`)}</g>`},
 {n:'Нимб',s:()=>'<g class="bob"><ellipse cx="50" cy="7" rx="24" ry="7" fill="none" stroke="#ffd04a" stroke-width="4.5" class="glow" style="color:#ffd04a"/><ellipse cx="50" cy="6" rx="24" ry="7" fill="none" stroke="#fff6c8" stroke-width="1.2"/></g>'+star(12,30,6,'#fff2b0',0)+star(90,58,5,'#fff2b0',.8)+star(20,82,3.5,'#fff2b0',1.4)},
 {n:'Сакура',s:()=>'<g class="rot s12">'+times(9,i=>{const a=i*40*Math.PI/180;return petal(50+44*Math.cos(a),50+44*Math.sin(a),i*71,.75,'#ffb7d5')})+'</g>'+blossom(17,76,1.15,0)+blossom(29,87,.7,1)+blossom(83,20,.85,2)},
 {n:'Иней',s:()=>ring(39,'#bfe9ff',2.5,'stroke-dasharray="1 4" stroke-linecap="round"')+ring(36.5,'#e8f8ff',1.2,'class="glow" style="color:#8ad8ff"')+flake(16,23,9)+flake(86,73,11)+flake(84,18,5)+flake(13,69,5)+times(5,i=>`<path fill="#cdefff" d="M${33+i*8} ${86-Math.abs(i-2)*2}l3 0l-1.5 ${7+rnd(i,7)}z"/>`)},
];
function decoEl(id){const d=DECOS[id];if(!id||!d)return;const e=el('span',{className:'deco'});e.innerHTML=svg('0 0 100 100',d.s());return e}

// ---------- Плашки в списке участников ----------
const PLATES=['Нет','Аврора','Взгляд из тьмы','Ночной город','Мотыльки','Метель','Лава'];
function plateEl(id){
  if(!id||!PLATES[id])return;
  const e=el('span',{className:'plate pl'+id});let b='';
  if(id===2)b=times(5,i=>{const x=58+i*31+rnd(i,10),y=10+rnd(i+4,22);return `<g transform="translate(${x} ${y}) scale(${.7+rnd(i,.6)})"><g class="blink" ${delay(rnd(i,4))}><path fill="#fff" d="M-13 0Q-8-5-3 0Q-8 4-13 0ZM3 0Q8-5 13 0Q8 4 3 0Z"/><circle cx="-8" r="1.7" fill="#000"/><circle cx="8" r="1.7" fill="#000"/></g></g>`});
  if(id===3)b='<circle class="glow" style="color:#ffd9f4" cx="185" cy="10" r="6" fill="#ffd9f4"/>'+times(13,i=>{const x=30+i*14,h=10+rnd(i,24);return `<rect x="${x}" y="${42-h}" width="12" height="${h}" fill="#130c2e"/>`+times(Math.floor(h/7),k=>`<rect class="tw2" ${delay(rnd(i*9+k,3))} x="${x+2+(k%2)*5}" y="${45-h+k*6}" width="3" height="3" fill="${rnd(i+k)>.5?'#3ee6ff':'#ff7ad9'}"/>`)});
  if(id===4)b=butterfly(176,18,1,'#fff',0)+butterfly(142,30,.65,'#d9ceff',.2)+butterfly(112,12,.5,'#bfa8ff',.4)+star(160,8,4,'#fff',.5)+star(92,30,3,'#fff',1.2);
  if(id===5)b=times(22,i=>`<circle class="snowdot" ${delay(rnd(i,4))} cx="${40+rnd(i+2,160)}" cy="-4" r="${.8+rnd(i+5,1.8)}" fill="#fff"/>`)+flake(178,22,11);
  if(id===6)b=times(14,i=>`<circle class="ember" ${delay(rnd(i,3))} cx="${60+rnd(i+1,140)}" cy="46" r="${1+rnd(i+8,3)}" fill="${i%2?'#ffd24a':'#ff6a2a'}"/>`);
  if(id===7)b=times(26,i=>`<text class="tw2" ${delay(rnd(i,3))} x="${50+(i%13)*11.5}" y="${i<13?16:34}" font-size="11" font-family="monospace" fill="${i%3?'#5ef2ff':'#ffd86b'}">&#${[48,49,123,125,60,62,59][i%7]};</text>`);
  if(b)e.innerHTML=svg('0 0 200 42',b,'preserveAspectRatio="xMaxYMid slice"');
  return e;
}

// ---------- Эффекты профиля ----------
const EFFECTS=['Нет','Снег','Искры','Сердца','Мотыльки','Сакура','Светлячки','Конфетти','Пузыри'];
function fxEl(id,n=24){
  if(!id||!EFFECTS[id])return;
  const box=el('div',{className:'fxbox fx'+id});
  if(id===4)n=Math.ceil(n/3);
  for(let i=0;i<n;i++){
    const s=el('i');
    s.style.cssText=`--x:${rnd(i+id)*94}%;--y:${rnd(i+50)*92}%;--d:${(rnd(i+9)*6).toFixed(2)}s;--t:${(3+rnd(i+20)*4).toFixed(2)}s;--s:${(.55+rnd(i+31)).toFixed(2)};--h:${Math.round(rnd(i+42)*360)}`;
    if(id===4)s.innerHTML=svg('-15 -15 30 30',butterfly(0,0,1,['#fff','#d9ceff','#a9e8ff'][i%3],rnd(i)));
    box.append(s);
  }
  return box;
}

// ---------- Рамки профиля ----------
const FRAMES=['Нет','Крылья','Звёздная арка','Корона затмения','Неон','Цветение'];
const wing='<path fill="#ffffffb8" stroke="#fff" stroke-width="1" d="M146 72C120 50 90 8 22 6C36 18 32 24 52 30C38 32 46 42 68 46C58 51 72 60 94 60C90 68 122 74 146 72Z"/><path fill="none" stroke="#b9a8ff" stroke-width=".8" d="M142 70C110 52 80 20 34 9M136 70C112 62 86 46 60 34M132 71C116 68 100 62 80 52"/>';
function frameEl(id){
  if(!id||!FRAMES[id])return;
  const e=el('div',{className:'frame fr'+id});let h='';
  if(id===1)h=svg('0 0 300 80',`<g class="wingl">${wing}</g><g class="wingr"><g transform="matrix(-1 0 0 1 300 0)">${wing}</g></g>`+star(150,66,11,'#fff',0),'class="top"');
  if(id===2)h=svg('0 0 300 70','<path fill="none" stroke="#d6defc" stroke-width="2" d="M4 68C30 68 46 40 90 38C120 36 130 12 150 6C170 12 180 36 210 38C254 40 270 68 296 68"/><path fill="none" stroke="#d6defc" stroke-width="1" d="M40 68C70 60 90 46 118 44M260 68C230 60 210 46 182 44"/><path class="glow" style="color:#cfe0ff" fill="#eef2ff" d="M157 16a16 16 0 1 0 6 28a13 13 0 1 1-6-28z"/>'+star(112,26,7,'#fff',0)+star(190,24,6,'#fff',.7)+star(62,44,4,'#fff',1.2)+star(238,46,4,'#fff',1.8),'class="top"');
  if(id===3)h=svg('0 0 300 60','<g class="glow" style="color:#ff8a2a"><circle cx="150" cy="44" r="19" fill="#0b0710" stroke="#ffc46b" stroke-width="3"/></g>'+times(9,i=>`<circle class="ember" ${delay(rnd(i,3))} cx="${110+rnd(i+3,80)}" cy="50" r="${1+rnd(i,2)}" fill="#ffb45e"/>`),'class="top"');
  if(id===5)h=['tl','br'].map(c=>svg('0 0 90 90',blossom(30,30,2,0)+blossom(62,18,1.1,1)+blossom(17,64,1.3,2)+petal(60,44,30,1.1,'#ffb7d5')+petal(42,70,80,.9,'#ffc9e0'),`class="${c}"`)).join('');
  if(id===6)h=svg('0 0 300 70','<path fill="none" stroke="#ffd86b" stroke-width="2.5" d="M4 68H96L112 46H188L204 68H296"/><g class="bob"><path class="glow" style="color:#ffc93c" fill="#ffd86b" d="M122 40L116 8L136 24L150 2L164 24L184 8L178 40Z"/></g>'+star(80,44,8,'#5ef2ff',0)+star(220,44,8,'#5ef2ff',.7),'class="top"');
  e.innerHTML=h;return e;
}

const BANNERS=['Без фона','Аврора','Закат','Космос','Неон','Океан','Леденец','Матрица'];

// ---------- Наборы для магазина ----------
const SETS=[
 {n:'Мотыльки',d:'Лунный свет и тихие крылья',p:{deco:5,plate:4,fx:4,frame:1,preset:6,c1:'#4b3f7e',c2:'#1b1832'}},
 {n:'Солнечное затмение',d:'Корона огня вокруг тьмы',p:{deco:8,plate:6,fx:6,frame:3,preset:3,c1:'#5c2b0d',c2:'#170c0a'}},
 {n:'Зимняя ночь',d:'Иней, метель и звёздная арка',p:{deco:11,plate:5,fx:1,frame:2,preset:5,c1:'#1d5078',c2:'#0d1a30'}},
 {n:'Неоновый кот',d:'Ушки, ночной город и конфетти',p:{deco:6,plate:3,fx:7,frame:4,preset:4,c1:'#4c155c',c2:'#0e2342'}},
 {n:'Цветение',d:'Сакура посреди зимы',p:{deco:10,plate:1,fx:5,frame:5,preset:2,c1:'#7c3057',c2:'#2a1524'}},
 {n:'Страж из тьмы',d:'Зелёное пламя и чужой взгляд',p:{deco:7,plate:2,fx:6,frame:3,preset:7,c1:'#0e3f27',c2:'#08150f'}},
];

// ---------- Лимитированный набор разработчика (всегда последний в каждом списке) ----------
DECOS.push({n:'Корона создателя',s:()=>'<g class="rot s12">'+ring(45,'#ffd86b',1.5,'stroke-dasharray="14 6 2 6"')+'</g><g class="rot s3 rev">'+ring(41,'#5ef2ff',3,'stroke-dasharray="46 83" stroke-linecap="round"')+'</g><g class="bob"><path class="glow" style="color:#ffc93c" fill="#ffd86b" d="M31 13L29-7L41 3L50-12L59 3L71-7L69 13Z"/></g>'+star(11,68,6,'#5ef2ff',.3)+star(89,70,6,'#ffd86b',1)});
PLATES.push('Исходный код');EFFECTS.push('Код');FRAMES.push('Трон');BANNERS.push('Голограмма');
SETS.push({n:'Создатель',d:'Лимитированный, только у разработчика',limited:true,p:{deco:12,plate:7,fx:9,frame:6,preset:8,c1:'#3a2a06',c2:'#07141c'}});

// ---------- Приколы ----------
const DEVIDX={deco:12,plate:7,fx:9,frame:6,preset:8};
const orbit=e=>()=>'<g class="rot s6">'+times(3,i=>`<g transform="rotate(${i*120} 50 50)"><text x="50" y="13" font-size="17" text-anchor="middle">${e}</text></g>`)+'</g>';
DECOS.push({n:'Радуга',s:()=>ring(41,'#ff5e7a',5,'class="hue" stroke-dasharray="40 12"')},{n:'Уточки',s:orbit('🦆')},{n:'Пицца',s:orbit('🍕')},{n:'НЛО',s:orbit('🛸')});
EFFECTS.push('Утиный дождь','Пиццепад','Призраки');
SETS.push({n:'Утиный пруд',d:'Кря. Кря-кря',p:{deco:14,plate:1,fx:10,frame:5,preset:5,c1:'#12606e',c2:'#082229'}},
 {n:'Пиццерия',d:'Доставка прямо в профиль',p:{deco:15,plate:6,fx:11,frame:4,preset:2,c1:'#7a2e12',c2:'#24100a'}},
 {n:'Пришельцы',d:'Они уже в чате',p:{deco:16,plate:3,fx:12,frame:2,preset:3,c1:'#14543a',c2:'#0a1026'}});

// ---------- Новые анимированные наборы ----------
const aura=(a,b)=>()=>`<g class="rot s3">${ring(42,a,4,'stroke-dasharray="40 92" stroke-linecap="round"')}</g><g class="rot s6 rev">${ring(47,b,2,'stroke-dasharray="4 12"')}</g><g class="glow" style="color:${a}">${ring(38,b,2)}</g>`;
DECOS.push({n:'Плазма',s:aura('#c86bff','#3ee6ff')},{n:'Реактор',s:aura('#3dff9a','#eaff6a')},{n:'Сердечки',s:orbit('💜')},{n:'Молнии',s:orbit('⚡')},{n:'Драконы',s:orbit('🐉')},{n:'Звездопад',s:orbit('🌟')});
FRAMES.push('Лазер','Радуга','Пламя');
for(const [n,d,deco,plate,fx,frame,preset,c1,c2] of [['Киберядро','Плазма и лазер',17,3,6,7,4,'#3b1764','#08202c'],['Реактор','Осторожно, светится',18,2,8,7,7,'#14502e','#07160d'],['Сердца','Всё с любовью',19,1,3,8,6,'#6d1f55','#1d0c1e'],['Гроза','Высокое напряжение',20,5,2,7,5,'#27406e','#0a1020'],['Дракон','Пламя по краям',21,6,2,9,2,'#70210f','#1c0906'],['Звездопад','Загадывай желание',22,4,1,8,3,'#242a6b','#0b0c22']])
  SETS.push({n,d,p:{deco,plate,fx,frame,preset,c1,c2}});

// Подарочные наборы: выдаёт только владелец
const GIFT={23:'dragon',24:'galaxy',25:'gold'};
DECOS.push({n:'Дракон',s:()=>'<g class="rot s6 rev">'+ring(42,'#ff5a2a',4,'stroke-dasharray="30 8 6 8"')+'</g>'+orbit('🐉')()},
 {n:'Галактика',s:()=>'<g class="rot s3">'+ring(45,'#9a7dff',3,'stroke-dasharray="2 9" stroke-linecap="round"')+'</g><g class="hue">'+ring(39,'#5ef2ff',4,'stroke-dasharray="90 40"')+'</g>'+orbit('🪐')()},
 {n:'Король',s:()=>ring(40,'#ffd86b',5,'class="glow" style="color:#ffc93c"')+orbit('👑')()});
for(const [n,gift,deco,plate,fx,frame,preset,c1,c2] of [['Дракон','dragon',23,6,2,3,2,'#7a1a0c','#1c0705'],['Галактика','galaxy',24,3,3,2,3,'#2c1a6e','#070a1f'],['Король','gold',25,2,4,1,5,'#6e520c','#1d1504']])
  SETS.push({n,gift,d:'Выдаёт только владелец',p:{deco,plate,fx,frame,preset,c1,c2}});

// ---------- 15 наборов v9 ----------
const EM={};
function addSets(list,style){let css='';const sel=[];
list.split(';').forEach((row,i)=>{
  const [n,d,e,a,b]=row.split(','),deco=DECOS.length,fx=EFFECTS.length,frame=FRAMES.length,k=SETS.length;
  DECOS.push({n,s:style?style(a,b,i):()=>`<g class="rot s3">${ring(42,a,4,'stroke-dasharray="60 72" stroke-linecap="round"')}</g><g class="rot s6 rev">${ring(47,b,2,'stroke-dasharray="3 10"')}</g>`+orbit(e)()});
  EFFECTS.push(n);EM[fx]=e;FRAMES.push(n);sel.push('.cardwrap.f'+frame);
  css+=`.cardwrap.f${frame}{--c1:${a};--c2:${b}}.set${k} .aura{background:conic-gradient(${a}88,#0000,${b}88,#0000,${a}88);animation:turn ${4+i%4}s linear infinite}`;
  SETS.push({n,d,p:{deco,fx,frame,plate:1+i%6,preset:1+i%7,c1:a.replace(/\w\w/g,x=>(parseInt(x,16)*.35|0).toString(16).padStart(2,'0')),c2:'#101224'}});
});
document.head.append(el('style',{textContent:css+sel+'{padding:4px;border-radius:20px;background:conic-gradient(from var(--a),var(--c1),#0000 25%,var(--c2) 50%,#0000 75%,var(--c1));animation:ang 3s linear infinite}'}));}
addSets('Океан,Жемчуг и волны,🐬,#2ee6d6,#2b6bff;Вулкан,Лава просыпается,🌋,#ff3b1f,#ffc22e;Космонавт,Открытый космос,🚀,#8a7dff,#3ee6ff;Бабочка,Крылья на ветру,🦋,#56ccff,#ff8ae2;Клевер,Удача рядом,🍀,#3dff7a,#d6ff5c;Вампир,Полночный бал,🦇,#d10f3f,#6b1fb0;Конфета,Сладкая жизнь,🍭,#ff7ac6,#ffe36e;Геймер,Ещё одна катка,🎮,#00ffa3,#b400ff;Роза,Бархат и лепестки,🌹,#ff2d6b,#ffb3c7;Алмаз,Чистый блеск,💎,#bdf4ff,#5aa9ff;Панда,Бамбуковый лес,🐼,#7dffb0,#ffffff;Музыка,Бит не остановить,🎵,#ff5ef1,#5ef2ff;Акула,Глубина зовёт,🦈,#3a8dff,#9fe8ff;Феникс,Из пепла,🪶,#ff6a00,#ffe600;Единорог,Чистая радуга,🦄,#ff9df5,#9dfcff');
const _fx=fxEl;
fxEl=(id,n)=>{const b=_fx(id,n);if(b&&EM[id]){b.classList.add('em');for(const x of b.children)x.textContent=EM[id]}return b};

const around=(k,f)=>Array.from({length:k},(_,i)=>`<g transform="rotate(${i*360/k} 50 50)">${f(i)}</g>`).join('');
const anim=(at,v,d,b)=>`<animate attributeName="${at}" values="${v}" dur="${d}s" begin="${-b}s" repeatCount="indefinite"/>`;
const STYLES=[
  (a,b)=>`<g class="rot s6">${around(12,i=>`<path d="M50 0l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="${i%2?a:b}">${anim('opacity','1;.1;1',1.6,i*.27)}</path>`)}</g>${ring(40,a,1.5)}`,
  (a,b)=>[a,b].map((c,j)=>`<g class="rot s3${j?' rev':''}">${around(9,i=>i<5?`<circle cx="50" cy="${5+j*5}" r="${3.5-i*.6}" fill="${c}" opacity="${1-i*.18}" transform="rotate(${-i*9} 50 50)"/>`:'')}</g>`).join(''),
  (a,b)=>`<g class="rot s6 rev">${around(14,i=>`<ellipse cx="50" cy="6" rx="3.5" ry="7" fill="${i%2?a:b}" opacity=".85">${anim('ry','7;4;7',2,i*.15)}</ellipse>`)}</g>`,
  (a,b)=>[0,1,2].map(i=>`<circle cx="50" cy="50" r="40" fill="none" stroke="${i%2?b:a}" stroke-width="2.5">${anim('r','39;49',2.1,i*.7)}${anim('opacity','1;0',2.1,i*.7)}</circle>`).join('')+ring(39,a,2)];
addSets('Сверхновая,Вспышка звезды,✨,#ffe27a,#ff7ad9;Комета,Хвост через небо,☄️,#5ef2ff,#8a7dff;Лотос,Тихий пруд,🪷,#ff8fc8,#ffd1ec;Сонар,Сигнал из глубины,🫧,#3dffd0,#2b8bff;Волшебник,Немного магии,🔮,#c77dff,#7df9ff;Метеор,Горячий след,🌠,#ff7a2f,#ffd54a;Подсолнух,Вечное лето,🌻,#ffd21f,#ff9a1f;Неон-сити,Ночные огни,🌃,#ff2bd6,#00e5ff;Зимняя сказка,Снег и блеск,❄️,#e8f7ff,#7ab8ff;Карамель,Двойная сладость,🍬,#ff5e9c,#5effc3;Листопад,Тёплая осень,🍁,#ff6a1f,#c92a1f;Портал,Другое измерение,🌀,#9d4bff,#21ffa5',(a,b,i)=>()=>STYLES[i%4](a,b));
