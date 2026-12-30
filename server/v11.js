'use strict';
// @отметки
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const mentions=(text,n)=>!!n&&new RegExp('@'+esc(n)+'(?![\\p{L}\\p{N}_])','u').test(text);
const mark=node=>{const re=new RegExp('(@(?:'+Object.keys(users).sort((a,b)=>b.length-a.length).map(esc).join('|')+'))(?![\\p{L}\\p{N}_])','u');
  for(const t of [...node.childNodes]){if(t.nodeType!==3)continue;const p=t.data.split(re);if(p.length>1)t.replaceWith(...p.map((s,i)=>i%2?el('span',{className:'at',textContent:s}):s))}};
const _r11=msgRow;
msgRow=(x,cont)=>{const r=_r11(x,cont),t=r.querySelector('.text');if(t){mark(t);if(mentions(x.text,my))r.classList.add('ping')}return r};
const sug=el('div',{id:'sug',hidden:true});$('txt').parentElement.before(sug);
$('txt').addEventListener('input',()=>{const f=$('txt'),m=/@([^@]{0,24})$/.exec(f.value.slice(0,f.selectionStart));
  const list=m?Object.keys(users).filter(n=>n!==my&&n.toLowerCase().startsWith(m[1].toLowerCase())).slice(0,6):[];
  sug.hidden=!list.length;sug.replaceChildren(...list.map(n=>btn('@'+n,()=>{f.setRangeText('@'+n+' ',m.index,f.selectionStart,'end');sug.hidden=true;f.focus()})))});
$('txt').addEventListener('keyup',()=>{if(!$('txt').value)sug.hidden=true});
$('bSend').addEventListener('click',()=>sug.hidden=true);

// Глушить звуковую панель конкретного человека (только у себя)
const isOff=n=>(LS('sfxoff')||[]).includes(n);
const _s11=sfx;sfx=(i,n,url)=>{if(n===my||!isOff(n))_s11(i,n,url)};
function member(n){
  open_('picker',el('h3',{textContent:n}),el('label',{},'Громкость голоса',el('input',{type:'range',min:0,max:1,step:.05,value:vol[n]??1,oninput:e=>vol[n]=+e.target.value})),
    el('label',{className:'check'},el('input',{type:'checkbox',checked:isOff(n),onchange:e=>{LS('sfxoff',[...(LS('sfxoff')||[]).filter(x=>x!==n),...(e.target.checked?[n]:[])]);vdraw()}}),'Глушить его звуковую панель'));
}
// Крупные кнопки управления над чатом
const dock=el('div',{id:'vdock',hidden:true});$('log').before(dock);
const _v11=vdraw;
vdraw=()=>{_v11();dock.hidden=!vroom;if(!vroom)return;
  const b=(icon,label,f,off)=>{const x=btn(icon,f);x.append(el('small',{textContent:label}));if(off)x.className='off';return x};
  dock.replaceChildren(...[b(muted?'🔇':'🎙','Микрофон',()=>{muted=!muted;vdraw()},muted),b(deaf?'🙉':'🎧','Звук',()=>{deaf=!deaf;vdraw()},deaf),
    !$('bS').hidden&&b('🖥','Демка',()=>$('bS').click()),b('⚙️','Настройки',settings_),b('📞','Выйти',()=>vleave(),true)].filter(Boolean))};

// Фон: держим вкладку «звучащей» и восстанавливаем микрофон без выхода из канала.
// На мобиле/ПК при уходе в другое приложение трек часто переходит в ended —
// поднимаем новый и подменяем в peer-connection. Канал запоминаем, чтобы
// после переподключения WS автоматически вернуться, а не «вылететь».
let keep,fixing, lastVroom=null;
const micLive=()=>!!mic?.getAudioTracks?.().some(t=>t.readyState==='live');
const armMic=t=>{if(!t||t._armed)return;t._armed=1;t.addEventListener('ended',()=>fixMic())};
async function fixMic(){
  if(!vroom||fixing||micLive())return;fixing=true;
  try{
    const opts={audio:{echoCancellation:true,noiseSuppression:true,deviceId:LS('mic')||undefined}};
    const s=await navigator.mediaDevices.getUserMedia(opts);
    const tr=s.getAudioTracks()[0];armMic(tr);
    if(mic)mic.getTracks().forEach(t=>t.stop());
    mic=s;myAn=analyser(mic);
    if(muted||deaf)tr.enabled=false;
    for(const x of Object.values(peers)){
      const sender=x.p.getSenders().find(s=>s.track?.kind==='audio'||!s.track);
      if(sender)await sender.replaceTrack(tr).catch(()=>{});
      else x.p.addTrack(tr,mic);
    }
  }catch{}
  fixing=false;
}
const _vjoin=vjoin,_vleave=vleave;
vjoin=async room=>{await _vjoin(room);if(vroom){lastVroom=vroom;mic?.getAudioTracks().forEach(armMic);fixMic()}};
vleave=()=>{lastVroom=null;_vleave()};
function wakeVoice(){
  if(actx?.state!=='running')actx?.resume();
  for(const x of Object.values(peers))if(x.audio.srcObject&&x.audio.paused)x.audio.play().catch(()=>{});
  fixMic();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wakeVoice()});
window.addEventListener('focus',wakeVoice);
setInterval(()=>{
  if(!vroom||!actx){keep?.stop();keep=null;return}
  if(!keep){keep=actx.createOscillator();const g=actx.createGain();g.gain.value=.001;keep.connect(g).connect(actx.destination);keep.start()}
  if(actx.state!=='running')actx.resume();
  for(const x of Object.values(peers))if(x.audio.srcObject&&x.audio.paused)x.audio.play().catch(()=>{});
  fixMic();
},1000);

// Своя демонстрация экрана в приложении (без браузерного окна выбора)
const md=navigator.mediaDevices,_gdm=md?.getDisplayMedia?.bind(md);
if(_gdm)md.getDisplayMedia=async o=>{
  const api=window.pywebview?.api;if(!api?.screens)return _gdm(o);
  const list=await api.screens();
  const [i,w]=await new Promise((ok,no)=>{
    const q=el('select',{},...[[1280,'720p, плавнее'],[1920,'1080p, чётче']].map(([v,t])=>el('option',{value:v,textContent:t})));
    open_('picker',el('h3',{textContent:'Что показать?'}),q,el('div',{className:'list'},...list.map(s=>btn('🖥 '+s.name,()=>{ok([s.i,+q.value]);$('dlg').close()}))));
    $('dlg').addEventListener('close',()=>no(new DOMException('отмена','NotAllowedError')),{once:true})});
  if(!await api.start(i))throw new DOMException('отмена','NotAllowedError');
  const c=document.createElement('canvas'),g=c.getContext('2d');
  const tick=async()=>{const d=await api.frame(i,w);if(!d)return;const im=new Image();im.src='data:image/jpeg;base64,'+d;await im.decode();
    if(c.width!==im.width||c.height!==im.height){c.width=im.width;c.height=im.height}g.drawImage(im,0,0)};
  await tick();const stream=c.captureStream(15),tr=stream.getVideoTracks()[0];
  (async()=>{while(tr.readyState==='live'){await tick().catch(()=>{});await new Promise(r=>setTimeout(r,50))}api.stop()})();
  return stream;
};

// Уведомление об отметке + автовход после загрузки всех дополнений.
// После ok app.js обнуляет vroom — возвращаем в последний канал, если выходили не сами.
const hook=()=>ws?.addEventListener('message',e=>{const m=JSON.parse(e.data);
  if(m.t==='msg'&&m.msg.n!==my&&mentions(m.msg.text,my)){toast(`${m.msg.n} отметил тебя в #${m.msg.c}`);navigator.vibrate?.(150)}
  if(m.t==='ok'&&lastVroom)setTimeout(()=>{if(!vroom&&lastVroom)vjoin(lastVroom)},500);
});
const _c11=connect;connect=()=>{_c11();hook()};
if(saved){my=saved.n;cred={t:'login',name:my,rt:saved.rt};connect()}
