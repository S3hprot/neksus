'use strict';
const btn=(textContent,onclick)=>el('button',{type:'button',textContent,onclick});
const STK=['🐸','🔥','😂','💀','🎉','❤️','🦆','👑','🚀','🤡'];
const AVS=['🦊','🐲','👾','🚀','🐼','🐙','👽','😼'];

// Анимированные аватарки
const _av=av;
av=(n,o={})=>{const d=_av(n,o),a=(o.p||users[n]?.p||{}).av;
  if(a?.startsWith('preset:')){const f=d.querySelector('.pfp'),i=+a.slice(7);f.style.cssText=`--h:${i*47}`;f.className='pfp ap';f.replaceChildren(el('span',{textContent:AVS[i]}))}return d};

// Ответы, удаление, стикеры
let reply=null;
const _row=msgRow;
msgRow=(x,cont)=>{const r=_row(x,cont),b=r.querySelector('.body'),t=r.querySelector('.tools'),nm=b.querySelector('b'),s=/^\[st:(\d)\]$/.exec(x.text);
  if(nm&&users[x.n]?.nitro)nm.classList.add('ng');
  if(s&&x.nitro)b.querySelector('.text').replaceChildren(el('span',{className:'stk k'+s[1]%3,textContent:STK[s[1]]}));
  if(x.re)b.prepend(el('div',{className:'quote',textContent:`↩ ${x.re.n}: ${x.re.text}`}));
  t.append(btn('↩',()=>{reply=x.id;$('txt').focus();toast('Ответ для '+x.n)}));
  if(x.n===my||users[my]?.dev)t.append(btn('🗑',()=>confirm('Удалить сообщение?')&&send({t:'del',c:x.c,id:x.id})));
  return r};
say=()=>{const t=$('txt');if(!t.value.trim())return;send({t:'msg',c:ch,text:t.value,re:reply});t.value='';reply=null};
$('bSend').onclick=say;

// Свои реакции и стикеры
const _pick=picker;
picker=(pick,sup)=>{_pick(pick,sup);const d=$('dlg'),go=e=>{d.close();pick(e)},i=el('input',{placeholder:'Любой эмодзи 🫠',maxLength:16});
  d.append(el('div',{className:'line'},i,btn('Готово',()=>i.value.trim()&&go(i.value.trim()))));
  if(sup&&!nitro)d.append(el('div',{className:'egrid'},...Object.keys(emoji).map(k=>el('button',{className:'emo',onclick:()=>go(`:${k}:`)},...rich(`:${k}:`,true)))));
  if(!sup&&nitro)d.append(el('small',{textContent:'Анимированные стикеры'}),el('div',{className:'egrid'},...STK.map((s,k)=>btn(s,()=>{d.close();send({t:'msg',c:ch,text:`[st:${k}]`})}))))};

// Просмотр фото
const viewer=el('dialog',{id:'viewer'});document.body.append(viewer);
function zoomView(src){let z=1,d0=0;const img=el('img',{src}),box=el('div',{},img);
  const set=v=>{z=Math.min(6,Math.max(1,v));img.style.cssText=z>1?`width:${z*100}%;max-width:none;max-height:none`:''};
  viewer.replaceChildren(el('nav',{},btn('−',()=>set(z-.5)),btn('+',()=>set(z+.5)),el('a',{href:src,download:'',textContent:'⬇ Скачать'}),btn('✕',()=>viewer.close())),box);
  box.onwheel=e=>{e.preventDefault();set(z-Math.sign(e.deltaY)*.3)};
  box.ontouchmove=e=>{if(e.touches.length<2)return;e.preventDefault();const [a,b]=e.touches,d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(d0)set(z*d/d0);d0=d};
  box.ontouchend=()=>d0=0;viewer.showModal()}
$('log').addEventListener('click',e=>{const i=e.target.closest('img.pic,.text img.em');if(i)zoomView(i.getAttribute('src'))});

// Панель владельца
const ACT=[['nitro','💎 Дать'],['unnitro','Забрать'],['mute','🔇 Мут 10м'],['unmute','Размут'],['ban','⛔ Бан'],['unban','Разбан'],['kick','Кик']];
const adm=n=>{const u=users[n];return el('div',{className:'adm'},el('b',{textContent:n+(u.nitro?' 💎':'')+(u.ban?' ⛔':'')+(u.mute>Date.now()?' 🔇':'')}),...ACT.map(([a,t])=>btn(t,()=>send({t:'admin',n,a}))))};
const panel=()=>send({t:'own',a:'list'});
const _open=open_;
open_=(c,...k)=>{_open(c,...k);if(c==='profile'&&users[my]?.dev){const n=$('dlg').querySelector('.cname').textContent;if(!users[n].dev)$('dlg').append(adm(n))}};
const rb=(t,title,f)=>{const b=btn(t,f);b.className='rb';b.title=title;$('rail').append(b);return b};
rb('✨','Анимированные аватарки',()=>nitro?open_('picker',el('h3',{textContent:'Анимированные аватарки'}),el('div',{className:'avs'},...AVS.map((_,i)=>el('button',{onclick:()=>{send({t:'profile',p:{...users[my].p,av:'preset:'+i}});$('dlg').close()}},av(my,{p:{av:'preset:'+i},size:64,click:false}))))):nitroDlg());
const crown=rb('👑','Панель владельца',panel);crown.hidden=true;

// Демка: закрыть, развернуть, выше битрейт
const vw=el('div',{id:'vwrap'});$('vid').before(vw);
vw.append($('vid'),el('div',{},btn('⛶ Развернуть',()=>{const v=$('vid');(v.requestFullscreen||v.webkitEnterFullscreen)?.call(v)}),btn('✕ Закрыть демку',()=>{Object.values(inn).forEach(p=>p.close());inn={};$('vid').srcObject=null;$('vid').hidden=true})));
const _rtc=rtc;
rtc=async(id,d)=>{await _rtc(id,d);if(d.v&&d.s)out[id]?.getSenders().forEach(s=>{if(s.track?.kind!=='video')return;s.track.contentHint='motion';const q=s.getParameters();if(q.encodings?.[0]){q.encodings[0].maxBitrate=nitro?8e6:3e6;s.setParameters(q).catch(()=>{})}})};

// Звуки входа/выхода, удаление, связь
function chime(notes){if(!actx)return;notes.forEach((f,k)=>{const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+k*.09;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.36)})}
let room=null,mates=new Set();
const _connect=connect;
connect=()=>{_connect();ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(m.t==='del'){hist[m.c]=hist[m.c].filter(x=>x.id!==m.id);if(m.c===ch)draw()}
  if(m.t==='note')toast(m.text);
  if(m.t==='err')vleave();
  if(m.t==='state'){crown.hidden=!users[my]?.dev;
    if(vroom&&users[my]?.mute>Date.now())vleave();
    const now=new Set(online.filter(o=>vroom&&o.v===vroom&&o.id!==me).map(o=>o.id));
    if(vroom!==room){if(vroom)chime([523,784]);else chime([784,392])}
    else if([...now].some(i=>!mates.has(i)))chime([587,880]);else if([...mates].some(i=>!now.has(i)))chime([660,440]);
    room=vroom;mates=now;
    if($('dlg').open&&$('dlg').className==='admin')panel()}
})};
addEventListener('online',()=>ws?.close());
