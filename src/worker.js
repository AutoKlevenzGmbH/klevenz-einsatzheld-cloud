const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const error=(message,status)=>json({error:message},status);
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const hash=async s=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));
const codeFormat=/^[a-f0-9]{32}$/;
const day=(ms)=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms));
function token(request){return (request.headers.get('Authorization')||'').replace(/^Bearer /i,'');}
async function authenticate(req,env){const code=token(req).toLowerCase();if(!codeFormat.test(code))return null;return env.DB.prepare('SELECT id, revision, state_json, updated_at FROM players WHERE code_hash=?').bind(await hash(code)).first();}
async function adminOK(req,env){if(typeof env.ADMIN_TOKEN!=='string'||env.ADMIN_TOKEN.length<32)return false;const key=token(req);if(key.length>512)return false;const a=await hash(key),b=await hash(env.ADMIN_TOKEN);let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
async function body(req,max=110000){const size=Number(req.headers.get('Content-Length')||0);if(size>max)throw new Error('size');const text=await req.text();if(new TextEncoder().encode(text).length>max)throw new Error('size');return JSON.parse(text||'{}');}
const plain=o=>o&&typeof o==='object'&&!Array.isArray(o);
const number=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000000;
const careerFields=['progressionVersion','finalDriver','legacyHeroAccess','legacyDkAccess','taler','score','tows','mainIndex','character','bought','quizDone','sideCount','builtRegions','workshopCount','driverRuns','driverBreakScore','quickQuizScore','nextSideAt','dispatchCursor','dispatchMainIndex','mainDispatcher','legendAnnounced','dkAnnounced','repairOrders','repairCollected','dkQuizSeen','factsSeen'];
function safeState(s){
 if(!plain(s)||!plain(s.career))return null;
 const c={};for(const k of careerFields)if(Object.hasOwn(s.career,k))c[k]=s.career[k];
 if(c.finalDriver!==undefined&&(!Number.isInteger(c.finalDriver)||c.finalDriver<0||c.finalDriver>6))return null;
 if(!number(c.score)||!number(c.taler)||!number(c.mainIndex)||!number(c.tows))return null;
 for(const k of ['legacyHeroAccess','legacyDkAccess','bought','quizDone','builtRegions','driverRuns','dkAnnounced','repairOrders','factsSeen'])if(c[k]!==undefined&&(!Array.isArray(c[k])||c[k].length>2000))return null;
 // Game-authored data only; no age, name, or contact details are accepted.
 const cp=s.checkpoint===null||s.checkpoint===undefined?null:s.checkpoint;
 if(cp!==null&&(!plain(cp)||cp.version!==1||!plain(cp.active)||cp.mainIndex!==c.mainIndex||cp.score!==c.score||cp.sideCount!==c.sideCount))return null;
 const result={career:c,checkpoint:cp};const encoded=JSON.stringify(result);
 return encoded.length<=50000?encoded:null;
}
function slots(player){
 const raw=player.state_json?JSON.parse(player.state_json):null;
 if(raw&&raw.format===2&&raw.classic&&raw.comic)return raw;
 return {format:2,classic:{revision:player.revision,state:raw},comic:{revision:0,state:null}};
}
function session(player,edition='classic'){const slot=slots(player)[edition];return {id:player.id,revision:slot.revision,state:slot.state,updatedAt:player.updated_at};}
export default {async fetch(request,env){
 const url=new URL(request.url),p=url.pathname,edition=url.searchParams.get('edition')==='comic'?'comic':'classic';
 if(!p.startsWith('/api/')) return env.ASSETS.fetch(request);
 if(request.headers.get('Origin')&&request.headers.get('Origin')!==url.origin)return error('Anfrage nicht erlaubt.',403);
 try{
  if(p==='/api/health'&&request.method==='GET'){await env.DB.prepare('SELECT 1 AS ok FROM players LIMIT 1').first();return json({ok:true});}
  if(p==='/api/admin/stats'&&request.method==='GET'){
   if(!await adminOK(request,env))return error('Zugang nicht erlaubt.',401);
   const now=Date.now(),today=day(now);
   const [counts,daily,series]=await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS registered, COALESCE(SUM(CASE WHEN last_seen >= ? THEN 1 ELSE 0 END),0) AS active5, COALESCE(SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END),0) AS new24 FROM players').bind(now-300000,now-86400000).first(),
    env.DB.prepare('SELECT COUNT(*) AS today FROM daily_activity WHERE day=?').bind(today).first(),
    env.DB.prepare('SELECT day,COUNT(*) AS players FROM daily_activity GROUP BY day ORDER BY day DESC LIMIT 14').all()
   ]);
   return json({registered:counts.registered,active5:counts.active5,new24:counts.new24,today:daily.today,date:today,series:series.results.reverse(),at:now});
  }
  if(request.method!=='POST')return error('Methode nicht erlaubt.',405);
  if(p==='/api/register'){
   const rawCode=hex(crypto.getRandomValues(new Uint8Array(16))),id=crypto.randomUUID();
   await env.DB.prepare('INSERT INTO players (id,code_hash,created_at) VALUES (?,?,?)').bind(id,await hash(rawCode),Date.now()).run();
   return json({id,code:rawCode,revision:0,state:null,updatedAt:null},201);
  }
  const player=await authenticate(request,env);if(!player)return error('Spielercode ungültig.',401);
  if(p==='/api/session')return json(session(player,edition));
  if(p==='/api/presence'){
   const now=Date.now();
   await env.DB.batch([env.DB.prepare('UPDATE players SET last_seen=? WHERE id=?').bind(now,player.id),env.DB.prepare('INSERT OR IGNORE INTO daily_activity (player_id,day) VALUES (?,?)').bind(player.id,day(now))]);
   return json({ok:true});
  }
  if(p==='/api/save'){
   const b=await body(request),encoded=safeState(b.state);
   if(!number(b.revision)||!encoded)return error('Spielstand ungültig oder zu groß.',400);
   for(let attempt=0;attempt<3;attempt++){
    const current=attempt===0?player:await authenticate(request,env);if(!current)return error('Spielercode ungültig.',401);
    const all=slots(current);if(all[edition].revision!==b.revision)return error('Auf einem anderen Gerät wurde gespeichert.',409);
    all[edition]={revision:b.revision+1,state:JSON.parse(encoded)};
    const now=Date.now(),r=await env.DB.prepare('UPDATE players SET state_json=?,revision=revision+1,updated_at=? WHERE id=? AND revision=?').bind(JSON.stringify(all),now,current.id,current.revision).run();
    if(r.meta.changes)return json({revision:b.revision+1,updatedAt:now});
   }
   return error('Auf einem anderen Gerät wurde gespeichert.',409);
  }
  if(p==='/api/delete'){
   // Requires possession of the account code, plus explicit confirmation.
   const b=await body(request,1024);if(b.confirm!=='DELETE')return error('Bestätigung fehlt.',400);
   await env.DB.batch([env.DB.prepare('DELETE FROM daily_activity WHERE player_id=?').bind(player.id),env.DB.prepare('DELETE FROM players WHERE id=?').bind(player.id)]);return json({ok:true});
  }
  return error('Nicht gefunden.',404);
 }catch(e){if(e.message==='size'||e instanceof SyntaxError)return error('Ungültige Daten.',400);return error('Dienst momentan nicht erreichbar.',503);}
}};
