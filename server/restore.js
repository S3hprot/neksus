const fs=require('fs'),path=require('path');
(async()=>{const r=await fetch(process.env.UPSTASH_REDIS_REST_URL,{method:'POST',headers:{Authorization:'Bearer '+process.env.UPSTASH_REDIS_REST_TOKEN},body:'["GET","nexus"]'});
  if(!r.ok)throw Error('Upstash '+r.status);const d=(await r.json()).result;if(d)fs.writeFileSync(path.join(__dirname,'data.json'),d);console.log(d?'База загружена из Upstash':'Upstash пока пуст')})();
