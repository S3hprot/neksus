'use strict';
const $=id=>document.getElementById(id);
const LS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('nx_'+k));localStorage.setItem('nx_'+k,JSON.stringify(v))}catch{}return null};

// ---------- Значки ----------
const ic=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={
  shop:ic('<path d="M4 9h16l-1-5H5L4 9zm1 0v11h14V9M9 20v-6h6v6"/>'),
  gem:ic('<path d="M7 4h10l4 6-9 10L3 10zM3 10h18M9 10l3 10 3-10-3-6z"/>'),
  down:ic('<path d="M12 3v12m-5-5 5 5 5-5M5 21h14"/>'),
  gear:ic('<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>'),
  menu:ic('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  users:ic('<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14c2 1 3 3 3 6"/>'),
  clip:ic('<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>'),
  smile:ic('<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4M9 9.5v.5m6-.5v.5"/>'),
  screen:ic('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M9 21h6m-3-4v4m-3-9 3-3 3 3m-3-3v5"/>'),
  send:ic('<path d="M4 12 20 4l-5 16-3-7zM12 13l8-9"/>'),
  x:ic('<path d="M6 6l12 12M18 6 6 18"/>'),
};
const icon=(name,cls='')=>{const s=el('span',{className:'i '+cls});s.innerHTML=IC[name];return s};
document.querySelectorAll('[data-ic]').forEach(b=>b.innerHTML=IC[b.dataset.ic]);

// ---------- Состояние ----------
let ws,my,me,token,nitro,ch,scr,cred,reg,users={},emoji={},hist={},out={},inn={},online=[],channels=[],unread={},typers={},boosts=0,sig='';
const send=o=>ws?.readyState===1&&ws.send(JSON.stringify(o));
const status=t=>$('st').textContent=t;
let toastT;
function toast(t){const e=$('toast');e.popover='manual';try{e.hidePopover();e.showPopover()}catch{}e.textContent=t;void e.offsetWidth;e.className='show';clearTimeout(toastT);toastT=setTimeout(()=>e.className='',2600)}
const hue=n=>[...n].reduce((a,c)=>a+c.codePointAt(0)*37,0)%360;
const color=n=>`hsl(${hue(n)} 80% 76%)`;
const hm=t=>new Date(t).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'});
const day=t=>new Date(t).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
const isOn=n=>online.some(o=>o.n===n);
const TOPICS={'общий':'Обо всём','игры':'Кто во что играет','флуд':'Можно всё, что не влезло в другие каналы'};

// ---------- Сеть ----------
function connect(){
  ws=new WebSocket(location.origin.replace('http','ws'));
  ws.onopen=()=>send(cred);
  ws.onclose=()=>{status('Переподключение…');setTimeout(connect,3000)};
  ws.onmessage=e=>{const m=JSON.parse(e.data);
    if(m.t==='err'){ws.onclose=null;ws.close();status('');if(!$('login').open){mode(false);$('login').showModal()}$('er').textContent=m.err}
    if(m.t==='ok'){LS('user',my);cred={t:'login',name:my,pass:cred.pass};me=m.id;token=m.token;hist=m.hist;nitro=m.nitro;channels=m.ch;ch=ch||m.ch[0];out={};inn={};sig='';status('');$('login').close();drawChs();draw(true)}
    if(m.t==='state'){
      users=m.users;emoji=m.emoji;online=m.online;boosts=m.boosts;nitro=users[my]?.nitro;
      drawMe();drawMembers();drawBoost();
      const l=online.filter(o=>o.live&&o.id!==me);
      $('live').replaceChildren(...l.map(o=>el('button',{className:'livebtn',textContent:'Смотреть демку: '+o.n,onclick:()=>send({t:'rtc',to:o.id,d:{want:1}})})));
      if(!l.length){$('vid').hidden=true;$('vid').srcObject=null}
      const s=JSON.stringify([users,emoji]);if(s!==sig){sig=s;draw()}
    }
    if(m.t==='msg'){
      const h=hist[m.msg.c];h.push(m.msg);if(h.length>100)h.shift();delete typers[m.msg.n];drawTyping();
      if(m.msg.c===ch){const l=$('log'),end=l.scrollHeight-l.scrollTop-l.clientHeight<120,prev=h[h.length-2];
        for(const node of rows(m.msg,prev)){node.classList.add('new');l.append(node)}
        if(end||m.msg.n===my)l.scrollTop=1e9;
      }else{unread[m.msg.c]=(unread[m.msg.c]||0)+1;drawChs()}
    }
    if(m.t==='react'){const h=hist[m.msg.c],i=h.findIndex(x=>x.id===m.msg.id);if(i>=0)h[i]=m.msg;
      const old=$('m'+m.msg.id);if(old)old.replaceWith(msgRow(m.msg,old.classList.contains('cont')));if(m.burst)burst(m.burst,m.msg.id)}
    if(m.t==='typing'){typers[m.n]={c:m.c,until:Date.now()+3000};drawTyping();setTimeout(drawTyping,3100)}
    if(m.t==='nitro'){if(m.ok){nitro=true;$('dlg').close();m.dev?unbox(SETS.find(s=>s.limited),'Набор разработчика открыт'):celebrate()}else toast('Неверный код Nitro')}
    if(m.t==='rtc')rtc(m.from,m.d);
    if(m.t==='vpeers')voffers(m.ids);
    if(m.t==='vrtc')vrtc(m.from,m.d);
    if(m.t==='sfx')sfx(m.i,m.n,m.url);
    if(m.t==='accounts')ownerPanel(m.list);
    if(m.t==='ok'){Object.keys(peers).forEach(drop);vroom=null}
    if(m.t==='state'){sounds=m.sounds||[];Object.keys(peers).forEach(id=>online.some(o=>o.id===id&&o.v===vroom)||drop(id));vdraw()}
  };
}

// ---------- Аватар, карточка, участники ----------
function av(n,{p=users[n]?.p||{},size=40,dot,click=true}={}){
  const d=el('div',{className:'av'});d.style.setProperty('--s',size+'px');
  const pic=el('span',{className:'pfp'});
  if(p.av)pic.style.backgroundImage=`url("${p.av}")`;
  else{pic.textContent=([...n][0]||'?').toUpperCase();pic.style.background=`linear-gradient(140deg,hsl(${hue(n)} 68% 58%),hsl(${(hue(n)+55)%360} 66% 38%))`}
  d.append(pic);const deco=decoEl(p.deco);if(deco)d.append(deco);
  if(dot!==undefined)d.append(el('em',{className:dot?'dot on':'dot'}));
  if(click)d.onclick=e=>{e.stopPropagation();showProfile(n)};
  return d;
}
function card(n,p=users[n]?.p||{},u=users[n]||{}){
  const c=el('div',{className:'card'});
  if(p.c1||p.c2)c.style.background=`linear-gradient(175deg,${p.c1||'#242947'},${p.c2||'#161a2e'} 85%)`;
  const bn=el('div',{className:'bn bg'+(p.preset||0)});
  if(p.bn){bn.className='bn';bn.style.cssText=`background-image:url("${p.bn}");background-position:50% ${p.y??50}%;background-size:${p.zoom>100?p.zoom+'%':'cover'}`}
  c.append(bn,av(n,{p,size:84,dot:isOn(n),click:false}),
    el('div',{className:'cbody'},el('b',{className:'cname',textContent:n}),
      el('div',{className:'badges'},u.dev&&el('span',{className:'badge dev',textContent:'Разработчик'}),u.nitro&&el('span',{className:'badge nitro',textContent:'Nitro'}),u.boost&&el('span',{className:'badge boost',textContent:'Бустер ×'+u.boost})),
      p.about&&el('div',{className:'about'},el('small',{textContent:'Обо мне'}),el('p',{textContent:p.about}))));
  const fx=fxEl(p.fx);if(fx)c.append(fx);
  return el('div',{className:'cardwrap f'+(p.frame||0)},c,frameEl(p.frame));
}
const showProfile=n=>open_('profile',card(n));
function memberRow(n,on,p=users[n]?.p||{}){
  return el('div',{className:'mr'+(on?'':' off'),onclick:()=>showProfile(n)},plateEl(p.plate),av(n,{p,size:34,dot:on,click:false}),
    el('div',{},el('b',{textContent:n,style:`color:${color(n)}`}),p.about&&el('small',{textContent:p.about})));
}
function drawMembers(){
  const on=[...new Set(online.map(o=>o.n))],off=Object.keys(users).filter(n=>!on.includes(n));
  $('mem').replaceChildren(el('small',{className:'cap',textContent:`В сети: ${on.length}`}),...on.map(n=>memberRow(n,true)),
    ...(off.length?[el('small',{className:'cap',textContent:`Не в сети: ${off.length}`}),...off.map(n=>memberRow(n,false))]:[]));
}
function drawMe(){$('mi').replaceChildren(av(my,{size:34,dot:true,click:false}),el('div',{},el('b',{textContent:my}),el('small',{textContent:nitro?'Nitro активен':'В сети'})));$('mi').onclick=()=>showProfile(my)}
function drawBoost(){$('boosts').textContent=boosts>=2?`Уровень 1, бустов: ${boosts}`:`Бустов: ${boosts} из 2`;$('boostbar').style.width=Math.min(100,boosts*50)+'%';$('srv').classList.toggle('gold',boosts>=2)}

// ---------- Каналы и сообщения ----------
function drawChs(){
  $('chs').replaceChildren(...channels.map(c=>el('button',{className:(c===ch?'on':'')+(unread[c]?' unread':''),onclick:()=>{ch=c;delete unread[c];view('chat');drawChs();draw(true)}},
    el('span',{className:'hash',textContent:'#'}),el('span',{textContent:c}),unread[c]&&el('i',{textContent:unread[c]}))));
}
const rich=(t,ok)=>t.split(/(:\w+:)/).map(s=>{const k=s.slice(1,-1);return ok&&s[0]===':'&&Object.hasOwn(emoji,k)?el('img',{src:emoji[k],className:'em',alt:s}):s});
const react=(x,e,sup)=>send({t:'react',c:x.c,id:x.id,e,sup});
function msgRow(x,cont){
  const body=el('div',{className:'body'});
  if(!cont)body.append(el('div',{},el('b',{textContent:x.n,style:`color:${color(x.n)}`,onclick:()=>showProfile(x.n)}),x.nitro&&el('span',{className:'badge nitro mini',textContent:'Nitro'}),el('time',{textContent:hm(x.at)})));
  if(x.text)body.append(el('div',{className:'text'},...rich(x.text,x.nitro)));
  if(x.file)body.append(/\.(png|jpe?g|gif|webp)$/.test(x.file.url)?el('img',{src:x.file.url,className:'pic',loading:'lazy',alt:x.file.name}):el('a',{className:'file',href:x.file.url,download:x.file.name},icon('down'),x.file.name));
  const bar=el('div',{className:'reacts'});
  for(const [box,sup] of [[x.r,false],[x.s,true]])for(const e in box)bar.append(el('button',{title:box[e].join(', '),className:'react'+(sup?' super':'')+(box[e].includes(my)?' mine':''),onclick:()=>react(x,e,sup)},...rich(e,true),el('span',{textContent:box[e].length})));
  if(bar.children.length)body.append(bar);
  const tools=el('div',{className:'tools'},...['👍','❤️','😂','🔥'].map(e=>el('button',{textContent:e,onclick:()=>react(x,e,false)})),
    el('button',{title:'Другая реакция',onclick:()=>picker(e=>react(x,e,false),e=>react(x,e,true))},icon('smile')));
  return el('div',{className:'m'+(cont?' cont':''),id:'m'+x.id},cont?el('time',{className:'gutter',textContent:hm(x.at)}):av(x.n),body,tools);
}
function rows(x,prev){
  const newDay=!prev||day(prev.at)!==day(x.at);
  const cont=!newDay&&prev.n===x.n&&x.at-prev.at<5*60e3;
  return [...(newDay?[el('div',{className:'day'},el('span',{textContent:day(x.at)}))]:[]),msgRow(x,cont)];
}
function draw(jump){
  if(!ch)return;
  const l=$('log'),top=l.scrollTop,end=jump||l.scrollHeight-top-l.clientHeight<80,h=hist[ch]||[];
  l.replaceChildren(el('div',{className:'welcome'},el('span',{textContent:'#'}),el('h2',{textContent:'Это начало канала #'+ch}),el('p',{textContent:TOPICS[ch]||''})),...h.flatMap((x,i)=>rows(x,h[i-1])));
  l.scrollTop=end?1e9:top;
  if(jump){l.classList.remove('swap');void l.offsetWidth;l.classList.add('swap')}
  $('txt').placeholder='Сообщение в #'+ch;$('hd').textContent='# '+ch;$('topic').textContent=TOPICS[ch]||'';drawTyping();
}
function drawTyping(){
  const n=Object.entries(typers).filter(([,v])=>v.c===ch&&v.until>Date.now()).map(([k])=>k);
  const t=$('typing');
  if(!n.length)return t.replaceChildren();
  t.replaceChildren(el('span',{className:'dots'},el('i'),el('i'),el('i')),n.length>3?'Несколько человек печатают':n.join(', ')+(n.length>1?' печатают':' печатает'));
}
function burst(e,id){
  const row=$('m'+id),r=row?.getBoundingClientRect();if(!r||document.body.classList.contains('calm'))return;
  const x=r.left+110,y=r.top+r.height/2,add=(node,css,ms)=>{node.style.cssText=`left:${x}px;top:${y}px;`+css;document.body.append(node);setTimeout(()=>node.remove(),ms)};
  add(el('span',{className:'shock'}),'',800);add(el('span',{className:'big'},...rich(e,true)),'',1200);
  for(let i=0;i<26;i++){const a=Math.random()*6.28,d=60+Math.random()*170;
    add(el('span',{className:'burst'},...rich(e,true)),`--x:${Math.cos(a)*d}px;--y:${Math.sin(a)*d}px;--r:${Math.random()*720-360}deg;--k:${.5+Math.random()};animation-delay:${Math.random()*.15}s`,1400)}
  row.classList.add('supershine');setTimeout(()=>row.classList.remove('supershine'),1500);
}

// ---------- Окна ----------
function open_(cls,...kids){
  const d=$('dlg');d.className=cls;
  d.replaceChildren(el('button',{className:'ic close',title:'Закрыть',onclick:()=>d.close()},icon('x')),...kids.filter(Boolean));
  if(!d.open)d.showModal();d.scrollTop=0;
}
$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};
$('dlg').onclose=()=>$('dlg').replaceChildren();
function choose(accept,cb){const i=el('input',{type:'file',accept,onchange:()=>upload(i.files[0],cb)});i.click()}
function upload(f,cb){
  if(f.size>(nitro?2**30:10*2**20))return toast(nitro?'Максимум 1 ГБ':'Без Nitro можно файлы до 10 МБ');
  const x=new XMLHttpRequest();x.open('POST','/up?name='+encodeURIComponent(f.name));x.setRequestHeader('x-token',token);
  x.upload.onprogress=e=>status(`Загрузка ${Math.round(e.loaded/e.total*100)}%`);
  x.onload=()=>{status('');if(x.status!==200)return toast('Не получилось загрузить файл');cb(x.responseText,f.name)};
  x.onerror=()=>{status('');toast('Не получилось загрузить файл')};x.send(f);
}
const EMOJI='😀 😂 🤣 😊 😍 😎 🤔 😴 😭 😡 🤯 🥳 😈 💀 👻 🤖 👍 👎 👏 🙏 💪 👀 🔥 ✨ 🎉 💯 ❤️ 💔 💜 ⭐ ⚡ ❄️ 🎄 🎁 🎮 🍕 ☕ 🚀 🐱 🐸'.split(' ');
function picker(pick,sup){
  const sc=el('input',{type:'checkbox'}),name=el('input',{placeholder:'имя латиницей',maxLength:32});
  const btn=e=>el('button',{className:'emo',onclick:()=>{const s=sc.checked;$('dlg').close();s?sup(e):pick(e)}},...rich(e,true));
  const custom=Object.keys(emoji).map(k=>`:${k}:`);
  open_('picker',el('h3',{textContent:'Эмодзи'}),el('div',{className:'egrid'},...EMOJI.map(btn)),
    custom.length&&nitro&&el('div',{className:'egrid'},...custom.map(btn)),
    sup&&nitro&&el('label',{className:'check'},sc,'Суперреакция'),
    el('div',{className:'line'},name,el('button',{textContent:'Загрузить своё',onclick:()=>{
      if(!/^\w{2,32}$/.test(name.value))return toast('Имя: 2–32 латинских буквы или цифры');
      choose('image/*',url=>{send({t:'emoji',name:name.value,url});$('dlg').close();toast(`Эмодзи :${name.value}: добавлено`)})}})));
}

// ---------- Оформление профиля ----------
const sample=(n,p)=>el('div',{className:'sample'},el('small',{textContent:'Так увидят друзья'}),memberRow(n,true,p),
  el('div',{className:'m'},av(n,{p,size:40,click:false}),el('div',{className:'body'},el('b',{textContent:n,style:`color:${color(n)}`}),el('div',{textContent:'Смотрите, какое у меня украшение'}))));
// Плитка предмета: и в настройках, и в магазине
function thumb(kind,i){
  const box=el('div',{className:'thumb t-'+kind});
  if(kind==='deco')box.append(av(my,{p:{av:users[my]?.p.av,deco:i},size:64,click:false}));
  if(kind==='plate')box.append(el('div',{className:'mr'},plateEl(i),av(my,{p:{av:users[my]?.p.av},size:28,click:false}),el('span',{className:'ghost'})));
  if(kind==='fx'){box.append(el('span',{className:'ghost'}),el('span',{className:'ghost'}));const f=fxEl(i,14);if(f)box.append(f)}
  if(kind==='frame')box.append(el('div',{className:'cardwrap f'+i},el('div',{className:'card'},el('div',{className:'bn bg3'}),el('span',{className:'ghost'}),el('span',{className:'ghost'})),frameEl(i)));
  if(kind==='preset')box.append(el('div',{className:'bn bg'+i}));
  return box;
}
const KINDS={deco:DECOS.map(d=>d.n),plate:PLATES,fx:EFFECTS,frame:FRAMES,preset:BANNERS};
const has=g=>users[my]?.dev||users[my]?.gifts?.includes(g);
const locked=(k,i)=>i===DEVIDX[k]&&!users[my]?.dev||k==='deco'&&GIFT[i]&&!has(GIFT[i]);
function editor(tab='deco'){
  const p={...users[my]?.p},prev=el('div',{className:'preview'}),pane=el('div',{className:'pane'}),tabs=el('div',{className:'seg'});
  const show=()=>prev.replaceChildren(card(my,p),sample(my,p));
  const range=(t,k,min,max,d)=>el('label',{},t,el('input',{type:'range',min,max,value:p[k]??d,oninput:e=>{p[k]=+e.target.value;show()}}));
  const tiles=k=>el('div',{className:'tiles'},...KINDS[k].map((n,i)=>locked(k,i)?null:el('button',{className:'tile'+((p[k]||0)===i?' sel':''),onclick:e=>{p[k]=i;if(k==='preset')p.bn='';pane.querySelectorAll('.tile').forEach(t=>t.classList.remove('sel'));e.currentTarget.classList.add('sel');show()}},thumb(k,i),el('span',{textContent:n}))));
  const lock=()=>el('div',{className:'lock'},el('p',{textContent:'Это оформление открывается с Nitro.'}),el('button',{className:'primary',textContent:'Открыть Nitro',onclick:nitroDlg}));
  const PAGES={
    base:['Профиль',()=>[el('div',{className:'line'},el('button',{textContent:'Загрузить аватар',onclick:()=>choose('image/*',u=>{p.av=u;show()})}),el('button',{textContent:'Убрать',onclick:()=>{p.av='';show()}})),
      el('label',{},'Обо мне',el('textarea',{maxLength:190,rows:3,value:p.about||'',oninput:e=>{p.about=e.target.value;show()}})),
      el('label',{className:'check'},el('input',{type:'checkbox',checked:!document.body.classList.contains('calm'),onchange:e=>calm(!e.target.checked)}),'Анимации интерфейса'),
      el('button',{className:'danger',textContent:'Выйти из аккаунта',onclick:()=>location.reload()})]],
    deco:['Украшение',()=>nitro?[tiles('deco')]:[lock()]],
    plate:['Плашка',()=>nitro?[tiles('plate')]:[lock()]],
    fx:['Эффект',()=>nitro?[tiles('fx')]:[lock()]],
    frame:['Рамка',()=>nitro?[tiles('frame')]:[lock()]],
    preset:['Баннер и цвета',()=>nitro?[tiles('preset'),
      el('div',{className:'line'},el('button',{textContent:'Свой фон (можно GIF)',onclick:()=>choose('image/*',u=>{p.bn=u;show()})}),el('button',{textContent:'Убрать фон',onclick:()=>{p.bn='';show()}})),
      range('Позиция фона','y',0,100,50),range('Масштаб фона','zoom',100,300,100),
      el('div',{className:'line'},...[['c1','Верх карточки','#242947'],['c2','Низ карточки','#161a2e']].map(([k,t,d])=>el('label',{},t,el('input',{type:'color',value:p[k]||d,oninput:e=>{p[k]=e.target.value;show()}}))),el('button',{textContent:'Сбросить цвета',onclick:()=>{p.c1=p.c2='';show()}}))]:[lock()]],
  };
  const go=k=>{for(const b of tabs.children)b.className=b.dataset.k===k?'on':'';pane.replaceChildren(...PAGES[k][1]())};
  tabs.append(...Object.entries(PAGES).map(([k,[t]])=>{const b=el('button',{textContent:t,onclick:()=>go(k)});b.dataset.k=k;return b}));
  show();go(tab);
  open_('editor',el('h3',{textContent:'Мой профиль'}),tabs,el('div',{className:'cols'},pane,prev),
    el('div',{className:'actions'},el('button',{textContent:'Отмена',onclick:()=>$('dlg').close()}),el('button',{className:'primary',textContent:'Сохранить',onclick:()=>{send({t:'profile',p});$('dlg').close();toast('Профиль сохранён')}})));
}

// ---------- Nitro ----------
function nitroDlg(){
  const c=el('input',{placeholder:nitro?'Код разработчика':'Код активации'}),mine=users[my]?.boost||0;
  const act=()=>send({t:'nitro',code:c.value.trim()});
  c.onkeydown=e=>{if(e.key==='Enter')act()};
  const hero=el('div',{className:'nhero'},icon('gem','bigic'),el('h2',{textContent:'Nexus Nitro'}),el('p',{textContent:nitro?'Подписка активна':'Всё оформление и большие файлы'}));
  const fx=fxEl(2,18);hero.append(fx);
  open_('nitrodlg',hero,el('ul',{},...['Украшения аватара, плашки, эффекты и рамки','Свои фоны, GIF-аватар и цвета профиля','Файлы до 1 ГБ','Свои эмодзи и суперреакции','Демонстрация экрана 1080p, 60 кадров','Два буста для сервера'].map(t=>el('li',{textContent:t}))),
    ...(nitro&&!users[my]?.dev?[el('div',{className:'line'},c,el('button',{textContent:'Ввести код разработчика',onclick:act}))]:[]),
    nitro?el('div',{className:'line'},el('button',{className:'primary boostbtn',textContent:mine<2?`Бустнуть сервер (${mine} из 2)`:'Оба буста отданы',disabled:mine>=2,onclick:e=>{send({t:'boost'});e.target.classList.add('pop');setTimeout(()=>{if($('dlg').className==='nitrodlg')nitroDlg()},450)}}),el('button',{textContent:'Открыть магазин',onclick:()=>{$('dlg').close();view('shop')}}))
      :el('div',{className:'line'},c,el('button',{className:'primary',textContent:'Активировать',onclick:act})));
}
function celebrate(){
  if(document.body.classList.contains('calm'))return toast('Nitro активирован');
  const o=el('div',{className:'party',onclick:()=>o.remove()},el('div',{className:'rays'}),icon('gem','bigic'),el('h2',{textContent:'Nitro активирован'}),el('p',{textContent:'Загляни в магазин и примерь что-нибудь'}),fxEl(7,90));
  document.body.append(o);setTimeout(()=>o.remove(),3400);
}

// ---------- Магазин ----------
function unbox(s,note='Набор надет'){
  if(document.body.classList.contains('calm'))return toast(note);
  const o=el('div',{className:'party unbox set'+SETS.indexOf(s),onclick:()=>o.remove(),style:`background:radial-gradient(circle,${s.p.c1},${s.p.c2} 75%)`},el('span',{className:'aura'}),av(my,{p:{av:users[my]?.p.av,deco:s.p.deco},size:150,click:false}),el('h2',{textContent:s.n}),el('p',{textContent:note}),fxEl(s.p.fx,50));
  document.body.append(o);setTimeout(()=>o.remove(),3400);
}
function tryOn(title,patch){
  const set=SETS.find(s=>s.p===patch),no=set?.limited&&!users[my]?.dev||set?.gift&&!has(set.gift);
  const p={...users[my]?.p,...patch};
  open_('tryon',el('h3',{textContent:title}),el('div',{className:'cols'},card(my,p,{...users[my],nitro:true}),sample(my,p)),
    el('div',{className:'actions'},no?el('button',{disabled:true,textContent:'Выдаёт только владелец'}):nitro?el('button',{className:'primary',textContent:'Надеть',onclick:()=>{send({t:'profile',p});$('dlg').close();set?unbox(set):toast(`Надето: ${title}`)}})
      :el('button',{className:'primary',textContent:'Надеть с Nitro',onclick:nitroDlg})));
}
let shopTab='sets';
function shop(tab=shopTab){
  shopTab=tab;
  const tabs={sets:'Наборы',deco:'Украшения',plate:'Плашки',fx:'Эффекты',frame:'Рамки'};
  const grid=tab==='sets'
    ?SETS.map((s,k)=>{const f=fxEl(s.p.fx,12);return el('button',{className:'item set set'+k,style:`animation-delay:${k*70}ms`,onclick:()=>tryOn('Набор «'+s.n+'»',s.p)},
        el('div',{className:'stage',style:`background:linear-gradient(165deg,${s.p.c1},${s.p.c2})`},el('span',{className:'aura'}),av(my,{p:{av:users[my]?.p.av,deco:s.p.deco},size:96,click:false}),el('div',{className:'mr'},plateEl(s.p.plate),el('span',{className:'ghost'})),f),
        el('b',{textContent:s.n}),el('small',{textContent:s.d}))})
    :KINDS[tab].slice(1).map((n,i)=>locked(tab,i+1)?null:el('button',{className:'item',onclick:()=>tryOn(n,{[tab]:i+1})},thumb(tab,i+1),el('b',{textContent:n})));
  const hero=el('div',{className:'hero'},
    el('div',{},el('h2',{textContent:'Новогодняя коллекция'}),el('p',{textContent:'Иней, метель и звёздная арка к 2027 году'}),el('button',{textContent:'🎲 Случайный набор',onclick:()=>{const a=SETS.filter(s=>!s.limited&&!s.gift),s=a[Math.random()*a.length|0];tryOn('Набор «'+s.n+'»',s.p)}}),' ',el('button',{textContent:'Примерить набор',onclick:()=>tryOn('Набор «Зимняя ночь»',SETS[2].p)})),
    el('div',{className:'trio'},...[5,11,8].map(d=>av(my,{p:{av:users[my]?.p.av,deco:d},size:d===11?120:80,click:false}))),fxEl(1,44));
  $('shop').replaceChildren(el('header',{},el('button',{className:'ic mob',onclick:()=>document.body.classList.add('dl')},icon('menu')),el('b',{textContent:'Магазин'}),
      el('div',{className:'seg'},...Object.entries(tabs).map(([k,t])=>el('button',{textContent:t,className:k===tab?'on':'',onclick:()=>shop(k)})))),
    el('div',{className:'scroll'},document.body.classList.contains('calm')&&el('button',{className:'primary',textContent:'Анимации выключены. Включить',onclick:()=>{calm(false);shop()}}),tab==='sets'&&hero,el('div',{className:'grid g-'+tab},...grid)));
}
function view(v){
  const s=v==='shop';document.body.classList.remove('dl','dr');
  $('shop').hidden=!s;$('main').hidden=s;$('mem').classList.toggle('gone',s);
  $('rShop').classList.toggle('on',s);$('rHome').classList.toggle('on',!s);
  if(s)shop();else $('shop').replaceChildren();
}

// ---------- Демонстрация экрана ----------
function peer(map,id,v){const p=map[id]=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  p.onicecandidate=e=>e.candidate&&send({t:'rtc',to:id,d:{c:e.candidate,v}});return p}
async function rtc(id,d){
  if(d.want){if(!scr)return;const p=peer(out,id,0);scr.getTracks().forEach(t=>p.addTrack(t,scr));await p.setLocalDescription();return send({t:'rtc',to:id,d:{s:p.localDescription,v:0}})}
  if(d.v)return d.s?out[id]?.setRemoteDescription(d.s):out[id]?.addIceCandidate(d.c);
  if(!d.s)return inn[id]?.addIceCandidate(d.c);
  const p=peer(inn,id,1);p.ontrack=e=>{$('vid').srcObject=e.streams[0];$('vid').hidden=false};
  await p.setRemoteDescription(d.s);await p.setLocalDescription();send({t:'rtc',to:id,d:{s:p.localDescription,v:1}});
}
function stop(){scr.getTracks().forEach(t=>t.stop());scr=null;Object.values(out).forEach(p=>p.close());out={};$('bS').classList.remove('live');send({t:'live',on:false})}
$('bS').onclick=async()=>{
  if(scr)return stop();
  try{scr=await navigator.mediaDevices.getDisplayMedia({video:{width:{max:nitro?1920:1280},height:{max:nitro?1080:720},frameRate:{max:nitro?60:30}},audio:true})}
  catch{return toast('Демка не запустилась. Попробуй в обычном браузере')}
  scr.getVideoTracks()[0].onended=stop;$('bS').classList.add('live');send({t:'live',on:true});
};
if(!navigator.mediaDevices?.getDisplayMedia)$('bS').hidden=true;

// ---------- Установка как приложение ----------
let installEvent=null;
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
async function install(){
  if(installEvent){installEvent.prompt();await installEvent.userChoice;installEvent=null;return}
  open_('install',el('h3',{textContent:'Nexus как приложение'}),
    ...[['Windows и Mac (Chrome, Edge)','Значок установки справа в адресной строке или меню браузера, пункт «Установить Nexus».'],['Android (Chrome)','Меню ⋮, затем «Установить приложение» или «Добавить на главный экран».'],['iPhone и iPad (Safari)','Кнопка «Поделиться», затем «На экран „Домой“».']].map(([t,d])=>el('div',{},el('b',{textContent:t}),el('p',{textContent:d}))),
    el('small',{textContent:'Установка работает по адресу https:// или на localhost.'}));
}
if(standalone){$('rApp').hidden=true;$('lApp').hidden=true}
$('rApp').onclick=$('lApp').onclick=install;
navigator.serviceWorker?.register('/sw.js').catch(()=>{});

// ---------- Кнопки и вход ----------
function calm(on){LS('calm2',on);document.body.classList.toggle('calm',on)}
document.body.classList.toggle('calm',LS('calm2')??matchMedia('(prefers-reduced-motion: reduce)').matches);
let typed=0;
function say(){const t=$('txt');if(!t.value.trim())return;send({t:'msg',c:ch,text:t.value});t.value='';typed=0}
$('txt').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)say()};
$('txt').oninput=()=>{if($('txt').value&&Date.now()-typed>2000){typed=Date.now();send({t:'typing',c:ch})}};
$('bSend').onclick=say;
$('bF').onclick=()=>choose('',(url,name)=>send({t:'msg',c:ch,text:'',file:{url,name}}));
$('bE').onclick=()=>picker(e=>{$('txt').value+=e;$('txt').focus()});
$('bP').onclick=()=>editor('base');
$('rNitro').onclick=nitroDlg;
$('rShop').onclick=()=>view('shop');
$('rHome').onclick=()=>view('chat');
$('bMenu').onclick=()=>document.body.classList.add('dl');
$('bMem').onclick=()=>document.body.classList.toggle(innerWidth>1000?'nomem':'dr');
$('scrim').onclick=()=>document.body.classList.remove('dl','dr');

function mode(r){reg=r;$('ex').hidden=!r;$('tabs').className='tabs'+(r?'':' right');$('tR').className=r?'on':'';$('tL').className=r?'':'on';$('go').textContent=r?'Создать аккаунт':'Войти';$('pw').autocomplete=r?'new-password':'current-password';$('er').textContent=''}
$('tR').onclick=()=>mode(true);$('tL').onclick=()=>mode(false);
$('af').onsubmit=e=>{e.preventDefault();
  if(reg&&$('pw').value!==$('pw2').value){$('er').textContent='Пароли не совпадают';return}
  my=$('nm').value.trim();cred={t:reg?'register':'login',name:my,pass:$('pw').value,key:$('key').value};
  if(ws){ws.onclose=null;ws.close()}connect()};
$('login').oncancel=e=>e.preventDefault();
// Chrome закрывает окно по двойному Esc: не даём пропустить вход
$('login').onclose=()=>{if(token)$('sky').replaceChildren();else $('login').showModal()};
$('nm').value=LS('user')||'';mode(!LS('user'));
{const f=fxEl(1,40),g=fxEl(2,14);$('sky').append(f,g)}
$('login').showModal();
