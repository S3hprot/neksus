'use strict';
const COL=['🔴','🔵','🟢','🟡','🟣'];
const jump=c=>{ch=c;delete unread[c];view('chat');drawChs();draw(true);$('dlg').close()};
const line=x=>btn(`#${x.c} ${x.n}: ${(x.text||x.file?.name||'').slice(0,70)}`,()=>jump(x.c));
const msgs=()=>Object.values(hist).flat();

const _r10=msgRow;
msgRow=(x,cont)=>{const r=_r10(x,cont),b=r.querySelector('.body'),t=r.querySelector('.tools'),nm=b.querySelector('b'),u=users[x.n];
  if(nm&&u?.xp)nm.after(el('i',{className:'lvl',textContent:'ур. '+Math.floor(Math.sqrt(u.xp/5))}));
  if(x.text.startsWith('📊 ')){const [q,...o]=x.text.split('\n');b.querySelector('.text').replaceChildren(el('b',{textContent:q}),...o.slice(0,5).map((s,i)=>{const n=x.r[COL[i]]?.length||0,p=btn(`${s} · ${n}`,()=>react(x,COL[i]));p.className='opt';return p}))}
  if(x.ed)b.append(el('small',{textContent:'(изменено)'}));
  if(x.pin)b.prepend(el('small',{textContent:'📌 закреплено'}));
  t.append(btn('📌',()=>send({t:'pin',c:x.c,id:x.id})));
  if(x.n===my&&x.text)t.append(btn('✏️',()=>{const v=prompt('Изменить сообщение',x.text);if(v)send({t:'edit',c:x.c,id:x.id,text:v})}));
  return r};
const _s10=say;
say=()=>{const f=$('txt'),v=f.value.trim();
  if(v.startsWith('/опрос ')){const [q,...o]=v.slice(7).split('|').map(s=>s.trim()).filter(Boolean);
    if(o.length<2)return toast('Пиши так: /опрос Вопрос | да | нет');f.value=`📊 ${q}\n${o.slice(0,5).map((s,i)=>COL[i]+' '+s).join('\n')}`;
    send({t:'msg',c:ch,text:f.value});f.value='';return}
  _s10()};
$('bSend').onclick=say;

const _mr=memberRow;
memberRow=(n,on,p)=>{const r=_mr(n,on,p);if(users[n]?.status)r.append(el('small',{className:'stat',textContent:users[n].status}));return r};

const _c10=connect;
connect=()=>{_c10();ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(m.t==='upd'){const a=hist[m.msg.c],i=a.findIndex(x=>x.id===m.msg.id);if(i>=0)a[i]=m.msg;if(m.msg.c===ch)draw()}
  if(m.t==='ch'){channels=m.ch;m.ch.forEach(c=>hist[c]||=[]);drawChs()}
  if(m.t==='msg'&&document.hidden&&m.msg.n!==my&&users[my]?.status!=='не беспокоить'&&window.Notification?.permission==='granted')
    navigator.serviceWorker.ready.then(s=>s.showNotification(`${m.msg.n} в #${m.msg.c}`,{body:m.msg.text||'Вложение',tag:m.msg.c,icon:'/icon-192.png'}))})};

const THEMES=['','light','ocean','sunset'];
let theme=LS('theme')||'';document.body.dataset.theme=theme;
const search=()=>{const out=el('div',{className:'list'}),i=el('input',{placeholder:'Что найти?',oninput:()=>{const q=i.value.toLowerCase();out.replaceChildren(...(q.length<2?[]:msgs().filter(x=>x.text.toLowerCase().includes(q)).slice(-30).reverse().map(line)))}});open_('picker',el('h3',{textContent:'Поиск'}),i,out)};
rb('⋯','Ещё',()=>open_('picker',el('div',{className:'list'},
  btn('🔍 Поиск по сообщениям',search),
  btn('📌 Закреплённые',()=>open_('picker',el('h3',{textContent:'Закреплённые'}),el('div',{className:'list'},...msgs().filter(x=>x.pin).map(line)))),
  btn('🔔 Включить уведомления',async()=>toast(await window.Notification?.requestPermission()==='granted'?'Уведомления включены':'Браузер не разрешил')),
  btn('🎨 Сменить тему',()=>{theme=THEMES[(THEMES.indexOf(theme)+1)%4];LS('theme',theme);document.body.dataset.theme=theme}),
  el('small',{textContent:'Команды: /опрос Вопрос | да | нет · /статус играю · /канал имя (владелец)'}))));
