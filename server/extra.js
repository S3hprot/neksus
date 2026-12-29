'use strict';
let sounds=[],held=false,deaf=false;const vol={};
// Фото: после сворачивания телефона связь рвётся и токен меняется, поэтому повторяем
upload=function(f,cb,n=0){
  if(f.size>(nitro?2**30:10*2**20))return toast(nitro?'Максимум 1 ГБ':'Без Nitro файлы до 10 МБ');
  const x=new XMLHttpRequest();x.open('POST','/up?name='+encodeURIComponent(f.name));x.setRequestHeader('x-token',token);
  const fail=s=>{if(n<3&&(s===401||s===0||s>=500)){status('Повторяю загрузку…');return setTimeout(()=>upload(f,cb,n+1),2000*(n+1))}status('');toast(s===413?'Файл слишком большой':`Файл не загружен (код ${s})`)};
  x.upload.onprogress=e=>status(`Загрузка ${Math.round(e.loaded/e.total*100)}%`);
  x.onload=()=>{if(x.status!==200)return fail(x.status);status('');cb(x.responseText,f.name)};x.onerror=()=>fail(0);x.send(f);
};
function settings_(){
  const sel=el('select',{onchange:()=>{LS('mic',sel.value);if(vroom)toast('Перезайди в канал, чтобы сменить микрофон')}});
  navigator.mediaDevices?.enumerateDevices().then(d=>{sel.append(...d.filter(x=>x.kind==='audioinput').map((x,i)=>el('option',{value:x.deviceId,textContent:x.label||'Микрофон '+(i+1)})));sel.value=LS('mic')||sel.value});
  const check=(k,text)=>el('label',{className:'check'},el('input',{type:'checkbox',checked:!!LS(k),onchange:e=>LS(k,e.target.checked)}),text);
  open_('',el('h3',{textContent:'Настройки голоса'}),sel,check('ptt','Говорить только пока зажата V'),
    el('label',{},'Громкость звуков',el('input',{type:'range',min:0,max:1,step:.05,value:LS('svol')??.7,oninput:e=>LS('svol',+e.target.value)})));
}
const _sfx=sfx;
sfx=function(i,n,url){if(!url)return _sfx(i,n);if(deaf)return;const a=new Audio(url);a.volume=LS('svol')??.7;a.play().catch(()=>{});toast(n+': '+(sounds.find(s=>s.id===i)?.name||'звук'))};
vdraw=function(){
  const soundBtn=s=>el('span',{className:'snd'},btn('🎵 '+s.name,()=>send({t:'sfx',i:s.id})),(s.by===my||users[my]?.dev)&&btn('×',()=>confirm('Удалить звук?')&&send({t:'sound_del',id:s.id})));
  $('voice').replaceChildren(...[el('small',{className:'cap',textContent:'Голосовые каналы'}),
    ...['Лобби','Игровая'].map(r=>el('div',{},el('button',{className:'vch'+(r===vroom?' on':''),textContent:'🔊 '+r+(online.some(o=>o.v===r)?' · '+online.filter(o=>o.v===r).length:''),onclick:()=>vjoin(r)}),
      ...online.filter(o=>o.v===r).map(o=>{const c=el('div',{className:'vm'},av(o.n,{size:36,click:false}),el('span',{textContent:o.n}),
        r===vroom&&o.id!==me&&el('input',{type:'range',min:0,max:1,step:.05,value:vol[o.n]??1,title:'Громкость',oninput:e=>vol[o.n]=+e.target.value}));c.dataset.v=o.id;return c}))),
    vroom&&el('div',{className:'vpanel'},el('div',{className:'lvl'},el('i',{id:'lvl'})),
      el('div',{className:'vbar'},btn(muted?'🔇 Микрофон выкл':'🎙 Микрофон вкл',()=>{muted=!muted;vdraw()}),btn(deaf?'🙉 Звук выкл':'🎧 Звук вкл',()=>{deaf=!deaf;vdraw()}),btn('⚙️',settings_),btn('📞 Выйти',()=>vleave())),
      el('small',{className:'cap',textContent:'Звуковая панель'}),
      el('div',{className:'vbar'},...['📯','🎉','🦆','💥'].map((e,i)=>btn(e,()=>send({t:'sfx',i}))),...sounds.map(soundBtn),
        btn('➕ Свой звук',()=>choose('audio/*',(url,name)=>send({t:'sound_add',url,name:name.replace(/\.\w+$/,'')})))))].filter(Boolean));
};
setInterval(()=>{
  if(!vroom||!mic)return;
  mic.getAudioTracks()[0].enabled=!muted&&!deaf&&(!LS('ptt')||held);
  for(const o of online){const a=peers[o.id]?.audio;if(a){a.muted=deaf;a.volume=vol[o.n]??1}}
  if(document.hidden||!myAn||!$('lvl'))return;
  const d=new Uint8Array(myAn.frequencyBinCount);myAn.getByteFrequencyData(d);$('lvl').style.width=Math.min(100,d.reduce((s,v)=>s+v,0)/d.length*2)+'%';
},100);
onkeydown=e=>{if(e.code==='KeyV'&&!/INPUT|TEXTAREA/.test(e.target.tagName))held=true};onkeyup=e=>{if(e.code==='KeyV')held=false};onblur=()=>held=false;
function ownerPanel(list){
  const act=(o)=>send({t:'own',...o}), ask=(q,f)=>{const v=prompt(q);if(v)f(v)};
  open_('admin',el('h3',{textContent:'Панель владельца'}),...list.map(u=>el('div',{className:'acc'+(u.req?' req':'')},av(u.n,{size:36,click:false}),el('b',{textContent:u.n+(u.req?' — забыл пароль':'')+(u.dev?' (владелец)':'')}),
    !u.dev&&adm(u.n),!u.dev&&el('div',{className:'vbar'},btn('Новый пароль',()=>ask('Новый пароль для '+u.n,v=>act({a:'pass',n:u.n,v}))),btn('Ник',()=>ask('Новый ник для '+u.n,v=>act({a:'name',n:u.n,v}))),
      btn('Аватарка',()=>choose('image/*',v=>act({a:'av',n:u.n,v}))),...[['dragon','Дракон'],['galaxy','Галактика'],['gold','Король']].map(([g,t])=>btn((u.gifts.includes(g)?'✅ ':'🎁 ')+t,()=>act({a:'gift',n:u.n,v:g})))))));
}
$('af').append(el('button',{type:'button',className:'link',textContent:'Забыл пароль?',onclick:()=>{
  const n=$('nm').value.trim();if(!n)return toast('Сначала впиши своё имя');
  const s=new WebSocket(location.origin.replace('http','ws'));s.onopen=()=>s.send(JSON.stringify({t:'forgot',name:n}));
  s.onmessage=()=>{$('er').textContent='Заявка отправлена. Владелец скажет тебе новый пароль.';s.close()};
}}));
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('paused',document.hidden));
