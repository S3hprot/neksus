'use strict';
let want=LS('vr');
const saved=LS('rt');

// Вход без пароля после сворачивания и возврат в голосовой
const _c9=connect;
connect=()=>{_c9();ws.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(m.t!=='ok')return;LS('rt',{n:my,rt:m.rt});cred={t:'login',name:my,rt:m.rt,old:m.id};
  if(want)setTimeout(()=>vjoin(want),600)})};
let lock;
const _vj=vjoin;
vjoin=async r=>{want=r;LS('vr',r);await _vj(r);try{lock=await navigator.wakeLock?.request('screen')}catch{}};
addEventListener('click',e=>{const t=e.target.closest('button')?.textContent||'';
  if(t.startsWith('📞')){want=null;LS('vr',null);lock?.release()}
  if(t==='Выйти из аккаунта'){LS('rt',null);LS('vr',null)}},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden||!token)return;
  if(ws.readyState>1){ws.onclose=null;return connect()}
  const t=mic?.getAudioTracks()[0];
  if(want&&(!t||t.readyState==='ended'||t.muted||Object.values(peers).some(x=>x.p.connectionState==='failed'))){vleave();setTimeout(()=>vjoin(want),300)}});
addEventListener('pointerdown',()=>{actx?.resume();Object.values(peers).forEach(x=>x.audio.play().catch(()=>{}))});
if(saved){my=saved.n;cred={t:'login',name:my,rt:saved.rt};connect()}

// Голосовая сцена
const stage=el('div',{id:'stage',hidden:true});$('log').before(stage);
let drawn='';
const _vd=vdraw;
vdraw=()=>{_vd();const who=online.filter(o=>vroom&&o.v===vroom),key=vroom+JSON.stringify(who.map(o=>[o.id,users[o.n]?.p]));
  stage.hidden=!vroom;if(key===drawn)return;drawn=key;
  stage.replaceChildren(el('b',{textContent:'🔊 '+vroom}),el('div',{className:'tiles9'},...who.map(o=>{const t=el('div',{className:'tile9'},av(o.n,{size:64}),el('span',{textContent:o.n}));t.dataset.v=o.id;return t})),
    el('div',{},...['👏','😂','❤️','🔥','✋','🎉'].map(x=>btn(x,()=>send({t:'sfx',i:'r'+x})))))};
const _s9=sfx;
sfx=(i,n,url)=>{if(!String(i).startsWith('r'))return _s9(i,n,url);
  const f=el('span',{className:'fly',textContent:i.slice(1,5)},el('small',{textContent:n}));f.style.left=10+Math.random()*75+'%';stage.append(f);setTimeout(()=>f.remove(),2500)};

// Голосовые сообщения
let rec;
const mb=btn('🎤',async()=>{if(rec)return rec.stop();
  let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch{return toast('Нет доступа к микрофону')}
  const type=['audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t)),parts=[],c=ch;
  rec=new MediaRecorder(s,{mimeType:type});rec.ondataavailable=e=>parts.push(e.data);
  const timer=setTimeout(()=>rec?.stop(),12e4);
  rec.onstop=()=>{clearTimeout(timer);s.getTracks().forEach(x=>x.stop());rec=null;mb.textContent='🎤';
    upload(new File(parts,type==='audio/mp4'?'voice.m4a':'voice.webm',{type}),(url,name)=>send({t:'msg',c,text:'',file:{url,name}}))};
  rec.start();mb.textContent='⏹';toast('Идёт запись. Нажми ⏹, чтобы отправить')});
mb.className='ic';mb.title='Голосовое сообщение';$('bS').before(mb);
const _r9=msgRow;
msgRow=(x,cont)=>{const r=_r9(x,cont);
  if(/^voice\.(m4a|webm)$/.test(x.file?.name)){const a=el('audio',{controls:true,className:'vmsg'});
    fetch(x.file.url).then(q=>q.blob()).then(b=>a.src=URL.createObjectURL(b));r.querySelector('a.file')?.replaceWith(a)}
  return r};
