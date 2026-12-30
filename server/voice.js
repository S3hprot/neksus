'use strict';
// Голосовые каналы (WebRTC, каждый с каждым) и звуковые приколы
const VCH=['Лобби','Игровая'], SFX=[['📯',[220,220,220],'sawtooth'],['🎉',[523,659,784,1047],'triangle'],['🦆',[600,300],'square'],['💥',[90,50],'sawtooth']];
let vroom=null,mic=null,actx=null,myAn=null,peers={},muted=false;
const analyser=s=>{const a=actx.createAnalyser();a.fftSize=256;actx.createMediaStreamSource(s).connect(a);return a};
const loud=a=>{if(!a)return false;const d=new Uint8Array(a.frequencyBinCount);a.getByteFrequencyData(d);return d.reduce((s,v)=>s+v,0)/d.length>14};
const drop=id=>{peers[id]?.p.close();delete peers[id]};
function vpeer(id){
  drop(id);
  const p=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]}), x=peers[id]={p,q:[],audio:new Audio()};
  mic.getTracks().forEach(t=>p.addTrack(t,mic));
  p.onicecandidate=e=>e.candidate&&send({t:'vrtc',to:id,d:{c:e.candidate}});
  p.ontrack=e=>{x.audio.srcObject=e.streams[0];x.audio.play().catch(()=>toast('Нажми на страницу, чтобы включить звук'));x.an=analyser(e.streams[0])};
  return x;
}
async function voffers(ids){for(const id of ids){const x=vpeer(id);await x.p.setLocalDescription();send({t:'vrtc',to:id,d:{s:x.p.localDescription}})}}
async function vrtc(id,d){
  if(!vroom)return;
  const x=d.s?.type==='offer'?vpeer(id):peers[id]; if(!x)return;
  if(d.c){x.p.remoteDescription?await x.p.addIceCandidate(d.c).catch(()=>{}):x.q.push(d.c);return}
  await x.p.setRemoteDescription(d.s);
  for(const c of x.q.splice(0))await x.p.addIceCandidate(c).catch(()=>{});
  if(d.s.type==='offer'){await x.p.setLocalDescription();send({t:'vrtc',to:id,d:{s:x.p.localDescription}})}
}
async function vjoin(room){
  if(vroom===room)return;
  try{mic=mic||await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,deviceId:LS('mic')||undefined}})}catch{return toast('Нет доступа к микрофону')}
  actx=actx||new AudioContext();actx.resume();myAn=myAn||analyser(mic);
  Object.keys(peers).forEach(drop);vroom=room;send({t:'voice',v:room});vdraw();
}
function vleave(){
  if(!vroom)return;
  Object.keys(peers).forEach(drop);mic?.getTracks().forEach(t=>t.stop());mic=myAn=vroom=null;muted=false;send({t:'voice',v:null});vdraw();
}
function sfx(i,n){
  const s=SFX[i];if(!s||!actx)return;toast(n+': '+s[0]);
  s[1].forEach((f,k)=>{const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+k*.13;o.type=s[2];o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.25)});
}
function vdraw(){
  const btn=(textContent,onclick)=>el('button',{textContent,onclick});
  $('voice').replaceChildren(el('small',{className:'cap',textContent:'Голосовые каналы'}),
    ...VCH.map(r=>el('div',{},el('button',{className:'vch'+(r===vroom?' on':''),textContent:'🔊 '+r,onclick:()=>vjoin(r)}),
      ...online.filter(o=>o.v===r).map(o=>{const n=el('div',{className:'vm'},av(o.n,{size:24,click:false}),el('span',{textContent:o.n}));n.dataset.v=o.id;return n}))),
    vroom?el('div',{className:'vbar'},btn(muted?'🔇 Включить':'🎙 Выключить',()=>{muted=!muted;mic.getAudioTracks()[0].enabled=!muted;vdraw()}),btn('Выйти',vleave),...SFX.map(([e],i)=>btn(e,()=>send({t:'sfx',i})))):'');
}
setInterval(()=>{if(vroom)for(const n of document.querySelectorAll('[data-v]'))n.classList.toggle('talk',n.dataset.v===me?!muted&&loud(myAn):loud(peers[n.dataset.v]?.an))},120);
