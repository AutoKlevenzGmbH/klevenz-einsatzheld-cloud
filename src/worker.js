const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const error=(message,status)=>json({error:message},status);
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const hash=async s=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));
const codeFormat=/^[a-f0-9]{32}$/;
const day=(ms)=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms));
function token(request){return (request.headers.get('Authorization')||'').replace(/^Bearer /i,'');}
// Optional e-mail credentials. The address is normalized and hashed; no mail service is used.
const emailDDL=[
 'CREATE TABLE IF NOT EXISTS email_accounts (email_hash TEXT PRIMARY KEY, player_id TEXT NOT NULL UNIQUE REFERENCES players(id) ON DELETE CASCADE, salt TEXT NOT NULL, password_hash TEXT NOT NULL, created_at INTEGER NOT NULL)',
 'CREATE TABLE IF NOT EXISTS email_sessions (token_hash TEXT PRIMARY KEY, player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL)',
 'CREATE INDEX IF NOT EXISTS idx_email_sessions_player ON email_sessions(player_id)',
 'CREATE TABLE IF NOT EXISTS email_attempts (id TEXT PRIMARY KEY, window_start INTEGER NOT NULL, attempts INTEGER NOT NULL)'
];
const initialized=new WeakMap();
async function ensureEmailTables(env){
 let pending=initialized.get(env.DB);
 if(!pending){pending=env.DB.batch(emailDDL.map(q=>env.DB.prepare(q))).catch(e=>{initialized.delete(env.DB);throw e;});initialized.set(env.DB,pending);}
 await pending;
}
const normalizeEmail=v=>typeof v==='string'?v.trim().toLowerCase():'';
function validEmail(v){return v.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);}
function validPassword(v){return typeof v==='string'&&v.length>=10&&v.length<=120;}
function randomToken(){return hex(crypto.getRandomValues(new Uint8Array(16)));}
async function passwordHash(password,salt){
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 const bytes=Uint8Array.from(salt.match(/../g),x=>parseInt(x,16));
 return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes,iterations:100000},key,256)));
}
function constantEqual(a,b){if(a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
async function authenticate(req,env){const code=token(req).toLowerCase();if(!codeFormat.test(code))return null;const tokenHash=await hash(code);
 const direct=await env.DB.prepare('SELECT id, revision, state_json, updated_at FROM players WHERE code_hash=?').bind(tokenHash).first();
 if(direct)return {...direct,authMode:'code'};
 await ensureEmailTables(env);const session=await env.DB.prepare('SELECT p.id,p.revision,p.state_json,p.updated_at FROM email_sessions s JOIN players p ON p.id=s.player_id WHERE s.token_hash=? AND s.expires_at>?').bind(tokenHash,Date.now()).first();
 return session?{...session,authMode:'email'}:null;
}
async function emailLinked(env,id){await ensureEmailTables(env);return !!await env.DB.prepare('SELECT player_id FROM email_accounts WHERE player_id=?').bind(id).first();}
async function allowEmailAttempt(request,env,purpose,email=''){
 const now=Date.now(),windowStart=Math.floor(now/900000)*900000,ip=request.headers.get('CF-Connecting-IP')||'local';
 const id=await hash(purpose+'|'+ip+'|'+email),limit=purpose==='login-ip'?40:purpose==='login'?8:12;
 const r=await env.DB.prepare('INSERT INTO email_attempts(id,window_start,attempts) VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET attempts=CASE WHEN window_start=excluded.window_start THEN attempts+1 ELSE 1 END,window_start=excluded.window_start RETURNING attempts').bind(id,windowStart).first();
 // Remove stale buckets without retaining connection identifiers.
 if(r.attempts===1)await env.DB.prepare('DELETE FROM email_attempts WHERE window_start<?').bind(now-86400000).run();
 return r.attempts<=limit;
}
async function emailLogin(request,env,edition){
 const b=await body(request,4096),email=normalizeEmail(b.email);
 if(!validEmail(email)||!validPassword(b.password))return error('E-Mail oder Passwort ist ungültig.',400);
 await ensureEmailTables(env);const emailHash=await hash(email);
 if(!await allowEmailAttempt(request,env,'login-ip')||!await allowEmailAttempt(request,env,'login',emailHash))return error('Zu viele Anmeldeversuche. Bitte warte 15 Minuten.',429);
 const row=await env.DB.prepare('SELECT player_id,salt,password_hash FROM email_accounts WHERE email_hash=?').bind(emailHash).first();
 const computed=await passwordHash(b.password,row?.salt||'00000000000000000000000000000000');
 if(!row||!constantEqual(computed,row.password_hash))return error('E-Mail oder Passwort stimmt nicht.',401);
 const player=await env.DB.prepare('SELECT id,revision,state_json,updated_at FROM players WHERE id=?').bind(row.player_id).first();
 if(!player)return error('E-Mail oder Passwort stimmt nicht.',401);
 const code=randomToken(),now=Date.now();await env.DB.batch([
  env.DB.prepare('DELETE FROM email_sessions WHERE player_id=? AND expires_at<=?').bind(player.id,now),
  env.DB.prepare('INSERT INTO email_sessions(token_hash,player_id,expires_at) VALUES(?,?,?)').bind(await hash(code),player.id,now+90*86400000)
 ]);
 return json({...session(player,edition),code,authMode:'email',emailLinked:true});
}
async function emailSetup(request,env,edition,player=null){
 const b=await body(request,4096),email=normalizeEmail(b.email);
 if(!validEmail(email)||!validPassword(b.password)||b.adult!==true)return error('Bitte eine gültige E-Mail, ein Passwort mit mindestens 10 Zeichen und die Bestätigung eingeben.',400);
 await ensureEmailTables(env);if(!await allowEmailAttempt(request,env,'setup'))return error('Zu viele Versuche. Bitte später erneut versuchen.',429);
 const emailHash=await hash(email);
 if(player&&await emailLinked(env,player.id))return error('Dieses Konto ist bereits mit einer E-Mail verknüpft.',409);
 if(await env.DB.prepare('SELECT player_id FROM email_accounts WHERE email_hash=?').bind(emailHash).first())return error('Diese E-Mail kann nicht verwendet werden. Bitte anmelden oder eine andere Adresse wählen.',409);
 const salt=randomToken(),digest=await passwordHash(b.password,salt),now=Date.now(),id=player?.id||crypto.randomUUID(),code=player?null:randomToken();
 const statements=[];
 if(!player)statements.push(env.DB.prepare('INSERT INTO players (id,code_hash,created_at) VALUES (?,?,?)').bind(id,await hash(code),now));
 statements.push(env.DB.prepare('INSERT INTO email_accounts(email_hash,player_id,salt,password_hash,created_at) VALUES(?,?,?,?,?)').bind(emailHash,id,salt,digest,now));
 try{await env.DB.batch(statements);}catch(e){if(String(e.message).includes('UNIQUE'))return error('E-Mail oder Konto bereits verknüpft.',409);throw e;}
 return player?json({ok:true,emailLinked:true}):json({id,code,revision:0,state:null,updatedAt:null,authMode:'code',emailLinked:true},201);
}
async function adminOK(req,env){if(typeof env.ADMIN_TOKEN!=='string'||env.ADMIN_TOKEN.length<32)return false;const key=token(req);if(key.length>512)return false;const a=await hash(key),b=await hash(env.ADMIN_TOKEN);let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;}
async function body(req,max=110000){const size=Number(req.headers.get('Content-Length')||0);if(size>max)throw new Error('size');const text=await req.text();if(new TextEncoder().encode(text).length>max)throw new Error('size');return JSON.parse(text||'{}');}
const plain=o=>o&&typeof o==='object'&&!Array.isArray(o);
const number=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000000;
const careerFields=['progressionVersion','finalDriver','legacyHeroAccess','legacyDkAccess','taler','score','tows','mainIndex','character','bought','quizDone','sideCount','builtRegions','workshopCount','driverRuns','driverBreakScore','quickQuizScore','nextSideAt','dispatchCursor','dispatchMainIndex','mainDispatcher','legendAnnounced','dkAnnounced','repairOrders','repairCollected','dkQuizSeen','factsSeen','extras'];
function safeState(s){
 if(!plain(s)||!plain(s.career))return null;
 const c={};for(const k of careerFields)if(Object.hasOwn(s.career,k))c[k]=s.career[k];
 if(c.finalDriver!==undefined&&(!Number.isInteger(c.finalDriver)||c.finalDriver<0||c.finalDriver>6))return null;
 if(!number(c.score)||!number(c.taler)||!number(c.mainIndex)||!number(c.tows))return null;
 for(const k of ['legacyHeroAccess','legacyDkAccess','bought','quizDone','builtRegions','driverRuns','dkAnnounced','repairOrders','factsSeen'])if(c[k]!==undefined&&(!Array.isArray(c[k])||c[k].length>2000))return null;
 if(c.extras!==undefined){
  const e=c.extras,ints=['officeAt','reception','accounts','officeBonus','maintenance','parts','cleanStreak','praiseAt','partyAt','multi','mini','adventureAt','rentalCount','specialRuns','codingCount','codingAt','foreignStops'],bools=['claimed','varietyClaimed','ranking'],kinds=['service','flatbed','crane','heavy','wheel','carrier','multi','dk','night','snow','storm','secret'];
  if(!plain(e)||Object.keys(e).some(k=>!['fuel','dirt','day','daily','stars','ratings','team','partyMilestones','kinds','dailyKinds','customers',...ints,...bools].includes(k))||!['fuel','dirt','daily','stars','ratings','team'].every(k=>number(e[k]))||ints.some(k=>e[k]!==undefined&&!number(e[k]))||bools.some(k=>e[k]!==undefined&&typeof e[k]!=='boolean')||e.fuel>100||e.dirt>100||e.daily>5||typeof e.claimed!=='boolean'||typeof e.day!=='string'||!/^([0-9]{4}-[0-9]{2}-[0-9]{2})?$/.test(e.day))return null;
  if(e.customers!==undefined&&(!Array.isArray(e.customers)||e.customers.length!==4||e.customers.some(n=>!number(n)||!Number.isInteger(n)||n>1000000)))return null;
  if(e.partyMilestones!==undefined&&(!Array.isArray(e.partyMilestones)||e.partyMilestones.length>5||e.partyMilestones.some(n=>![25,50,100,200,500].includes(n))))return null;
  for(const k of ['kinds','dailyKinds'])if(e[k]!==undefined&&(!Array.isArray(e[k])||e[k].length>12||e[k].some(v=>!kinds.includes(v))))return null;
 }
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
 if(p==='/version.json'){const asset=await env.ASSETS.fetch(request);const headers=new Headers(asset.headers);headers.set('Cache-Control','no-store, max-age=0');return new Response(asset.body,{status:asset.status,headers});}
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
  if(p==='/api/email-login')return await emailLogin(request,env,edition);
  if(p==='/api/email-register')return await emailSetup(request,env,edition);
  if(p==='/api/register'){
   const rawCode=hex(crypto.getRandomValues(new Uint8Array(16))),id=crypto.randomUUID();
   await env.DB.prepare('INSERT INTO players (id,code_hash,created_at) VALUES (?,?,?)').bind(id,await hash(rawCode),Date.now()).run();
   return json({id,code:rawCode,revision:0,state:null,updatedAt:null,authMode:'code',emailLinked:false},201);
  }
  const player=await authenticate(request,env);if(!player)return error('Spielercode ungültig.',401);
  if(p==='/api/ranking'){
   // No account IDs, names, e-mails, tokens or other player details in the response.
   const rows=await env.DB.prepare("SELECT id, CAST(json_extract(state_json,'$.comic.state.career.score') AS INTEGER) AS score FROM players WHERE json_valid(state_json) AND json_extract(state_json,'$.comic.state.career.extras.ranking')=1 ORDER BY score DESC, id LIMIT 25").all();
   return json({rows:await Promise.all(rows.results.map(async r=>({alias:'Einsatzheld-'+(await hash(r.id)).slice(0,8).toUpperCase(),score:r.score})))});
  }
  if(p==='/api/session')return json({...session(player,edition),authMode:player.authMode,emailLinked:await emailLinked(env,player.id)});
  if(p==='/api/email-link')return await emailSetup(request,env,edition,player);
  if(p==='/api/logout'){if(player.authMode==='email')await env.DB.prepare('DELETE FROM email_sessions WHERE token_hash=?').bind(await hash(token(request).toLowerCase())).run();return json({ok:true});}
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
   await ensureEmailTables(env);await env.DB.batch([env.DB.prepare('DELETE FROM email_sessions WHERE player_id=?').bind(player.id),env.DB.prepare('DELETE FROM email_accounts WHERE player_id=?').bind(player.id),env.DB.prepare('DELETE FROM daily_activity WHERE player_id=?').bind(player.id),env.DB.prepare('DELETE FROM players WHERE id=?').bind(player.id)]);return json({ok:true});
  }
  return error('Nicht gefunden.',404);
 }catch(e){if(e.message==='size'||e instanceof SyntaxError)return error('Ungültige Daten.',400);return error('Dienst momentan nicht erreichbar.',503);}
}};
