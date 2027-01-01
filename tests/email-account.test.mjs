import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
// Start with the OLD schema to test the automatic, non-destructive migration.
const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE players(id TEXT PRIMARY KEY,code_hash TEXT NOT NULL UNIQUE,created_at INTEGER NOT NULL,last_seen INTEGER,state_json TEXT,revision INTEGER NOT NULL DEFAULT 0,updated_at INTEGER); CREATE TABLE daily_activity(player_id TEXT NOT NULL,day TEXT NOT NULL,PRIMARY KEY(player_id,day));');
class Statement{constructor(sql,args=[]){this.sql=sql;this.args=args;}bind(...args){return new Statement(this.sql,args);}async first(){return db.prepare(this.sql).get(...this.args)||null;}async run(){return {meta:{changes:Number(db.prepare(this.sql).run(...this.args).changes)}};}}
const env={DB:{prepare:q=>new Statement(q),batch:async statements=>{db.exec('BEGIN');try{const results=[];for(const stmt of statements)results.push(await stmt.run());db.exec('COMMIT');return results;}catch(e){db.exec('ROLLBACK');throw e;}}},ASSETS:{fetch:async()=>new Response('asset')}};
const origin='https://game.example';
async function req(path,data={},code='',edition='comic',ip='192.0.2.1'){
 const r=await worker.fetch(new Request(origin+'/api/'+path+'?edition='+edition,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':ip,...(code?{Authorization:'Bearer '+code}:{})},body:JSON.stringify(data)}),env);return{status:r.status,...await r.json()};
}
const email='spieler@example.test',password='Test-password-2027!',creds={email,password,adult:true};
const state={career:{score:68,taler:3620,tows:50,mainIndex:66,sideCount:2,finalDriver:4,extras:{fuel:65,dirt:30,day:'2027-01-01',daily:3,claimed:false,stars:33,ratings:7,team:2}},checkpoint:null};
const a=await req('register');assert.equal(a.status,201);
assert.equal((await req('save',{revision:0,state},a.code)).revision,1);
assert.equal((await req('email-link',{...creds,adult:false},a.code)).status,400);
assert.equal((await req('email-link',creds,a.code)).ok,true);
assert.equal((await req('email-link',creds,a.code)).status,409);
assert.equal((await req('session',{},a.code)).emailLinked,true);
const entry=db.prepare('SELECT * FROM email_accounts').get();assert.notEqual(entry.email_hash,email);assert.notEqual(entry.password_hash,password);assert.equal(entry.salt.length,32);assert.equal(entry.password_hash.length,64);
assert.equal((await req('email-login',{email,password:'wrong-password'})).status,401);
const login=await req('email-login',{email:'  SPIELER@EXAMPLE.TEST ',password});assert.equal(login.status,200);assert.equal(login.id,a.id);assert.equal(login.state.career.score,68);assert.equal(login.state.career.finalDriver,4);assert.deepEqual(login.state.career.extras,state.career.extras);assert.notEqual(login.code,a.code);assert.equal(login.authMode,'email');
assert.equal((await req('session',{},login.code,'classic')).state,null);
const updated={career:{...state.career,score:69,tows:51,mainIndex:67},checkpoint:null};
assert.equal((await req('save',{revision:1,state:updated},login.code)).revision,2);
assert.equal((await req('session',{},a.code)).state.career.score,69);
assert.equal((await req('logout',{},login.code)).ok,true);
assert.equal((await req('session',{},login.code)).status,401);
assert.equal((await req('session',{},a.code)).status,200);
assert.equal((await req('email-register',creds)).status,409);
const fresh=await req('email-register',{email:'neuer@example.test',password,adult:true});assert.equal(fresh.status,201);assert.equal(fresh.emailLinked,true);assert.ok(fresh.code);assert.notEqual(fresh.id,a.id);
const device2=await req('email-login',{email:'neuer@example.test',password});assert.equal(device2.id,fresh.id);
for(let i=0;i<8;i++)assert.equal((await req('email-login',{email:'fake@example.test',password:'incorrect-password'},'','comic','192.0.2.44')).status,401);
assert.equal((await req('email-login',{email:'fake@example.test',password:'incorrect-password'},'','comic','192.0.2.44')).status,429);
assert.equal((await req('delete',{confirm:'DELETE'},device2.code)).ok,true);assert.equal((await req('session',{},fresh.code)).status,401);assert.equal((await req('email-login',{email:'neuer@example.test',password})).status,401);
assert.equal(db.prepare('SELECT COUNT(*) AS c FROM email_accounts').get().c,1);
console.log('PASS old schema migration, link existing save, email login on second device, data isolation, password hashes, logout, rate limiting, account deletion.');
