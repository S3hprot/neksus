const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),{pipeline}=require('stream');
const {WebSocketServer}=require('ws');
const KEY=process.env.NEXUS_KEY||'test', CODE=process.env.NITRO_CODE||'NEXUS-NITRO';
let DEV=process.env.DEV_CODE;const DEVF=path.join(__dirname,'dev.txt');
try{DEV=DEV||fs.readFileSync(DEVF,'utf8').trim()}catch{}
if(!DEV){DEV='DEV-'+crypto.randomBytes(5).toString('hex');try{fs.writeFileSync(DEVF,DEV)}catch{}}
const DIR=path.join(__dirname,'files'), DB=path.join(__dirname,'data.json'); fs.mkdirSync(DIR,{recursive:true});
const TYPES={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav',webm:'audio/webm',m4a:'audio/mp4'};
const UP=process.env.UPSTASH_REDIS_REST_URL,UPT=process.env.UPSTASH_REDIS_REST_TOKEN;
const kv=async(...c)=>{const r=await fetch(UP,{method:'POST',headers:{Authorization:'Bearer '+UPT},body:JSON.stringify(c)});if(!r.ok)throw Error('Upstash '+r.status);return (await r.json()).result};
// Если базу не прочитать, сервер не стартует: иначе пустые данные затёрли бы облачные
if(UP)require('child_process').execFileSync(process.execPath,[path.join(__dirname,'restore.js')],{stdio:'inherit'});
let cloud;const push=()=>{cloud=null;return kv('SET','nexus',fs.readFileSync(DB,'utf8')).catch(e=>console.log(e.message))};
process.on('SIGTERM',async()=>{if(UP&&cloud)await push();process.exit()});
let sounds=[];const reqs=Object.create(null), GIFT={23:'dragon',24:'galaxy',25:'gold'};
const CH=['общий','игры','флуд'], hist={}; CH.forEach(c=>hist[c]=[]);
const emoji=Object.create(null), users=Object.create(null), tokens=new Map(); let mid=0;
try{const d=JSON.parse(fs.readFileSync(DB));Object.assign(users,d.users);Object.assign(emoji,d.emoji);(d.ch||[]).forEach(c=>{if(!CH.includes(c)){CH.push(c);hist[c]=[]}});CH.forEach(c=>hist[c].push(...(d.hist?.[c]||[])));mid=d.mid||0;sounds=d.sounds||[];Object.assign(reqs,d.reqs)}catch{}
const save=()=>{fs.writeFileSync(DB+'.tmp',JSON.stringify({users,emoji,hist,mid,sounds,reqs,ch:CH}));fs.renameSync(DB+'.tmp',DB);if(UP&&!cloud)cloud=setTimeout(push,5000)};
// Файлы сайта/приложения, которые отдаёт сервер
const STATIC=Object.assign(Object.create(null),{'/':['index.html','text/html; charset=utf-8']});
for(const [f,t] of [['style.css','text/css'],['app.js','text/javascript'],['cosmetics.js','text/javascript'],['voice.js','text/javascript'],['plus.js','text/javascript'],['plus.css','text/css'],['extra.js','text/javascript'],['v11.js','text/javascript'],['v11.css','text/css'],['extra.css','text/css'],['v9.js','text/javascript'],['v9.css','text/css'],['v10.js','text/javascript'],['v10.css','text/css'],['sw.js','text/javascript'],['manifest.webmanifest','application/manifest+json'],['icon.svg','image/svg+xml'],['icon-192.png','image/png'],['icon-512.png','image/png'],['icon-maskable.png','image/png'],['onest.woff2','font/woff2'],['onest-cyr.woff2','font/woff2'],['unbounded.woff2','font/woff2'],['unbounded-cyr.woff2','font/woff2']])STATIC['/'+f]=[f,t];
const hash=(p,s)=>crypto.scryptSync(p,s,32).toString('hex');
const rid=()=>crypto.randomBytes(12).toString('hex');
const user=n=>users[n];
const IMG=/^\/f\/[a-f0-9]{24}\.(png|jpe?g|gif|webp)$/, ANY=/^\/f\/[a-f0-9]{24}\.[a-z0-9]{1,8}$/;
const isImg=(me,v)=>typeof v==='string'&&IMG.test(v)&&(me.nitro||!v.endsWith('.gif'));

const srv=http.createServer((q,r)=>{
  let u; try{u=new URL(q.url,'http://x')}catch{r.writeHead(400);return r.end()}
  if(q.method==='POST'&&u.pathname==='/up'){
    const n=tokens.get(q.headers['x-token']);
    if(!n||!users[n]||users[n].ban){r.writeHead(401);return r.end()}
    const max=user(n).nitro?1024**3:10*1024**2;
    const ext=(u.searchParams.get('name')||'').split('.').pop().toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8)||'bin';
    const id=rid()+'.'+ext, f=path.join(DIR,id), w=fs.createWriteStream(f);
    let size=0,bad=false;
    const drop=code=>{if(bad)return;bad=true;q.unpipe(w);q.resume();w.destroy();fs.rm(f,{force:true},()=>{});if(code){r.writeHead(code,{Connection:'close'});r.end()}};
    q.on('data',d=>{size+=d.length;if(size>max)drop(413)});
    q.on('aborted',()=>drop()); w.on('error',()=>drop(507));
    w.on('finish',async()=>{if(bad)return;if(UP&&size<7e6)await kv('SET','f:'+id,fs.readFileSync(f,'base64')).catch(e=>console.log(e.message));r.end('/f/'+id)});
    q.pipe(w); return;
  }
  if(ANY.test(u.pathname)){
    const f=path.join(DIR,path.basename(u.pathname)), type=TYPES[path.extname(f).slice(1)];
    const go=()=>fs.stat(f,(e,s)=>{
      if(e){r.writeHead(404);return r.end()}
      r.writeHead(200,{'Content-Type':type||'application/octet-stream','Content-Length':s.size,'Cache-Control':'max-age=86400','X-Content-Type-Options':'nosniff',...(type?{}:{'Content-Disposition':'attachment'})});
      pipeline(fs.createReadStream(f),r,()=>{});
    });
    if(!UP||fs.existsSync(f))return go();
    return kv('GET','f:'+path.basename(f)).then(b=>{if(b)fs.writeFileSync(f,Buffer.from(b,'base64'))}).catch(()=>{}).then(go);
  }
  const st=STATIC[u.pathname];
  if(!st){r.writeHead(404);return r.end()}
  r.writeHead(200,{'Content-Type':st[1],'Cache-Control':st[0].endsWith('.woff2')?'max-age=604800':'no-cache','X-Content-Type-Options':'nosniff'});
  pipeline(fs.createReadStream(path.join(__dirname,st[0])),r,()=>{});
});
srv.requestTimeout=0;

const wss=new WebSocketServer({server:srv,maxPayload:64*1024});
const send=(ws,o)=>ws.readyState===1&&ws.send(JSON.stringify(o));
const all=o=>wss.clients.forEach(c=>c.n&&send(c,o));
const pub=()=>Object.fromEntries(Object.entries(users).map(([n,{nitro,boost,dev,p,ban,mute,gifts,status,xp}])=>[n,{nitro,boost,dev,p,ban,mute,gifts,status,xp}]));
const state=()=>(save(),all)({t:'state',users:pub(),emoji,sounds,online:[...wss.clients].filter(c=>c.n).map(c=>({id:c.id,n:c.n,live:c.live,v:c.v})),boosts:Object.values(users).reduce((a,x)=>a+x.boost,0)});
function setP(me,p){
  const num=(v,max,d=0)=>Number.isInteger(+v)&&+v>=0&&+v<=max?+v:d;
  const col=v=>/^#[0-9a-f]{6}$/i.test(v)?v:'';
  me.p={av:isImg(me,p.av)||(me.nitro&&/^preset:[0-7]$/.test(p.av))?p.av:'',about:String(p.about||'').slice(0,190),
    ...(me.nitro?{bn:isImg(me,p.bn)?p.bn:'',preset:num(p.preset,8),deco:num(p.deco,80),fx:num(p.fx,60),frame:num(p.frame,60),plate:num(p.plate,7),y:num(p.y,100,50),zoom:Math.max(100,num(p.zoom,300,100)),c1:col(p.c1),c2:col(p.c2)}:{})};
  if(!me.dev)for(const [k,i] of [['deco',12],['plate',7],['fx',9],['frame',6],['preset',8]])if(me.p[k]===i)me.p[k]=0;
  if(!me.dev&&GIFT[me.p.deco]&&!me.gifts?.includes(GIFT[me.p.deco]))me.p.deco=0;
}
function handle(ws,m){
  if(!ws.n){
    const n=String(m.name||'').trim(), pw=String(m.pass||''), no=err=>send(ws,{t:'err',err});
    if(m.t==='forgot'){if(users[n]){reqs[n]=Date.now();save();wss.clients.forEach(c=>c.n&&users[c.n]?.dev&&send(c,{t:'note',text:n+' забыл пароль'}))}return send(ws,{t:'forgot_ok'})}
    if(m.t==='register'){
      if(m.key!==KEY)return no('Неверный код приглашения');
      if(!/^[\p{L}\p{N}_ .-]{2,24}$/u.test(n)||n==='__proto__')return no('Имя: от 2 до 24 букв или цифр');
      if(pw.length<4||pw.length>64)return no('Пароль: от 4 до 64 символов');
      if(users[n])return no('Это имя уже занято');
      const s=rid(); users[n]={s,h:hash(pw,s),nitro:false,boost:0,p:{av:''}};
    }else if(m.t!=='login'||!users[n]||!(users[n].rt&&m.rt===users[n].rt)&&hash(pw,users[n].s)!==users[n].h)return no('Неверное имя или пароль');
    if(users[n].ban)return no('Ты забанен на этом сервере');
    delete reqs[n]; users[n].rt||=rid(); wss.clients.forEach(c=>c.id===m.old&&c.n===n&&c.terminate()); ws.n=n; ws.tk=rid(); tokens.set(ws.tk,n);
    send(ws,{t:'ok',id:ws.id,token:ws.tk,rt:users[n].rt,ch:CH,hist,nitro:users[n].nitro}); return state();
  }
  const me=user(ws.n);
  if((m.t==='msg'||m.t==='voice'&&m.v)&&me.mute>Date.now())return send(ws,{t:'note',text:'Ты в муте'});
  if(m.t==='del'&&CH.includes(m.c)){const i=hist[m.c].findIndex(x=>x.id===m.id);
    if(i>=0&&(hist[m.c][i].n===ws.n||me.dev)){hist[m.c].splice(i,1);save();all({t:'del',c:m.c,id:m.id})}return}
  if(m.t==='sound_add'){const url=String(m.url);if(sounds.length<24&&/^\/f\/[a-f0-9]{24}\.(mp3|ogg|wav|m4a)$/.test(url)&&fs.statSync(path.join(DIR,path.basename(url))).size<=2*1024**2){sounds.push({id:'s'+rid(),url,name:String(m.name).slice(0,20),by:ws.n});state()}else send(ws,{t:'note',text:'Звук: mp3, ogg, wav или m4a до 2 МБ, всего не больше 24'});return}
  if(m.t==='sound_del'){sounds=sounds.filter(s=>s.id!==m.id||!(s.by===ws.n||me.dev));return state()}
  if(m.t==='own'&&me.dev){
    const n=String(m.n), u=users[n], v=String(m.v||'').trim();
    const out=text=>{for(const [tk,x] of tokens)if(x===n)tokens.delete(tk);wss.clients.forEach(c=>{if(c.n===n){send(c,{t:'err',err:text});c.n=null;c.v=null;c.close()}})};
    if(u&&!u.dev){
      if(m.a==='pass'&&v.length>=4&&v.length<=64){u.s=rid();u.h=hash(v,u.s);delete u.rt;delete reqs[n];out('Владелец сменил твой пароль. Спроси у него новый')}
      if(m.a==='name'&&/^[\p{L}\p{N}_ .-]{2,24}$/u.test(v)&&v!=='__proto__'&&!users[v]){users[v]=u;delete users[n];delete reqs[n];
        const sw=x=>x===n?v:x;CH.forEach(c=>hist[c].forEach(q=>{q.n=sw(q.n);for(const b of [q.r,q.s])for(const e in b)b[e]=b[e].map(sw)}));sounds.forEach(s=>s.by=sw(s.by));out('Владелец сменил твой ник на '+v+'. Войди заново')}
      if(m.a==='av'&&IMG.test(v))u.p.av=v;
      if(m.a==='gift'&&Object.values(GIFT).includes(v)){const g=u.gifts||[];u.gifts=g.includes(v)?g.filter(x=>x!==v):[...g,v];if(u.gifts.length)u.nitro=true;if(GIFT[u.p.deco]&&!u.gifts.includes(GIFT[u.p.deco]))u.p.deco=0}
      state();
    }
    return send(ws,{t:'accounts',list:Object.entries(users).map(([n,u])=>({n,dev:u.dev,req:!!reqs[n],gifts:u.gifts||[]}))});
  }
  if(m.t==='admin'){const u=Object.hasOwn(users,m.n)&&users[m.n];if(!me.dev||!u||u.dev)return;
    if(m.a==='nitro')u.nitro=true;
    if(m.a==='unnitro'){u.nitro=false;u.boost=0;u.p={av:'',about:u.p.about}}
    if(m.a==='mute')u.mute=Date.now()+6e5; if(m.a==='unmute')u.mute=0;
    if(m.a==='ban')u.ban=true; if(m.a==='unban')u.ban=false;
    wss.clients.forEach(c=>{if(c.n!==m.n)return;if(m.a==='mute')c.v=null;if(m.a==='ban'||m.a==='kick'){send(c,{t:'err',err:m.a==='ban'?'Тебя забанили':'Тебя кикнули'});c.close()}});
    return state()}
  if((m.t==='edit'||m.t==='pin')&&CH.includes(m.c)){const x=hist[m.c].find(x=>x.id===m.id);if(!x)return;
    if(m.t==='pin')x.pin=!x.pin;else{const v=String(m.text||'').slice(0,2000);if(x.n!==ws.n||!v||me.mute>Date.now())return;x.text=v;x.ed=true}
    save();return all({t:'upd',msg:x})}
  if(m.t==='msg'&&CH.includes(m.c)){
    let text=String(m.text||'').slice(0,2000);
    if(/^\/статус( |$)/.test(text)){me.status=text.slice(8,48);return state()}
    if(text.startsWith('/канал ')){const c=text.slice(7).trim().toLowerCase();if(me.dev&&/^[\p{L}\p{N}-]{2,16}$/u.test(c)&&!CH.includes(c)&&CH.length<12){CH.push(c);hist[c]=[];save();all({t:'ch',ch:CH})}return}
    if(text==='/кубик')text='🎲 Выпало: '+crypto.randomInt(1,7);
    if(text==='/монетка')text='🪙 '+(crypto.randomInt(2)?'Орёл':'Решка');
    const file=m.file&&ANY.test(m.file.url)?{url:m.file.url,name:String(m.file.name).slice(0,100)}:null;
    if(!text&&!file)return;
    const msg={id:++mid,c:m.c,n:ws.n,text,file,nitro:me.nitro,r:{},s:{},at:Date.now()};
    const q=hist[m.c].find(x=>x.id===m.re); if(q)msg.re={n:q.n,text:(q.text||'вложение').slice(0,80)};
    me.xp=(me.xp||0)+1; hist[m.c].push(msg); if(hist[m.c].length>100)hist[m.c].shift();
    save(); all({t:'msg',msg});
  }else if(m.t==='react'){
    const msg=CH.includes(m.c)&&hist[m.c].find(x=>x.id===m.id), e=String(m.e);
    if(!msg||(m.sup&&!me.nitro)||!/^([\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u200d\uFE0F]{1,12}|:\w{2,32}:)$/u.test(e))return;
    const box=m.sup?msg.s:msg.r, a=box[e]||(box[e]=[]), i=a.indexOf(ws.n);
    i<0?a.push(ws.n):a.splice(i,1); if(!a.length)delete box[e];
    save(); all({t:'react',msg,burst:i<0&&m.sup?e:null});
  }else if(m.t==='typing'&&CH.includes(m.c)){
    if(Date.now()-(ws.typed||0)>1500){ws.typed=Date.now();wss.clients.forEach(c=>c.n&&c!==ws&&send(c,{t:'typing',c:m.c,n:ws.n}))}
  }else if(m.t==='emoji'){
    if(/^\w{2,32}$/.test(m.name)&&isImg(me,m.url)){emoji[m.name]=m.url;state()}
  }else if(m.t==='nitro'){
    const dev=m.code===DEV, ok=dev||m.code===CODE; if(dev)me.dev=true; if(ok)me.nitro=true; send(ws,{t:'nitro',ok,dev}); state();
  }else if(m.t==='boost'){ if(me.nitro&&me.boost<2){me.boost++;state()} }
  else if(m.t==='profile'){ setP(me,m.p||{}); state() }
  else if(m.t==='live'){ ws.live=!!m.on; state() }
  else if(m.t==='voice'){ws.v=['Лобби','Игровая'].includes(m.v)?m.v:null;if(ws.v)send(ws,{t:'vpeers',ids:[...wss.clients].filter(c=>c!==ws&&c.n&&c.v===ws.v).map(c=>c.id)});state()}
  else if(m.t==='vrtc'){const to=[...wss.clients].find(c=>c.n&&c.id===m.to);if(to&&ws.v&&to.v===ws.v)send(to,{t:'vrtc',from:ws.id,d:m.d})}
  else if(m.t==='sfx'){if(ws.v&&Date.now()-(ws.sfx||0)>800){ws.sfx=Date.now();wss.clients.forEach(c=>c.v===ws.v&&send(c,{t:'sfx',i:m.i,n:ws.n,url:sounds.find(s=>s.id===m.i)?.url}))}}
  else if(m.t==='rtc'){ const to=[...wss.clients].find(c=>c.n&&c.id===m.to); if(to)send(to,{t:'rtc',from:ws.id,d:m.d}) }
}
wss.on('connection',ws=>{
  ws.id=rid();
  ws.on('error',()=>{});
  ws.on('pong',()=>ws.dead=false);
  ws.on('message',raw=>{try{handle(ws,JSON.parse(raw))}catch{}});
  ws.on('close',()=>{setTimeout(()=>tokens.delete(ws.tk),6e5).unref();if(ws.n)state()});
});
// Отключаем «зависших» и не даём соединению уснуть
setInterval(()=>wss.clients.forEach(c=>{if((c.dead=(c.dead|0)+1)>10)return c.terminate();c.ping()}),30000);
const PORT=process.env.PORT||3000;
srv.listen(PORT,()=>console.log('Nexus запущен: http://localhost:'+PORT+'\nКод разработчика (никому не давай): '+DEV));
