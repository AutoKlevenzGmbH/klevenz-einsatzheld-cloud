import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('../schema.sql',import.meta.url),'utf8'));
class Prepared{
 constructor(q,args=[]){this.q=q;this.args=args;}
 bind(...args){return new Prepared(this.q,args);}
 async first(){return db.prepare(this.q).get(...this.args)||null;}
 async all(){return {results:db.prepare(this.q).all(...this.args)};}
 async run(){return {meta:{changes:Number(db.prepare(this.q).run(...this.args).changes)}};}
}
const env={DB:{prepare:q=>new Prepared(q),batch:async xs=>Promise.all(xs.map(x=>x.run()))},ADMIN_TOKEN:'test-only-admin-secret-123456789012345',ASSETS:{fetch:async()=>new Response('asset')}};
const origin='https://game.example';
async function req(path,code='',data={},method='POST',originHeader=origin){let r=await worker.fetch(new Request(origin+path,{method,headers:{'Content-Type':'application/json',Origin:originHeader,...(code?{Authorization:'Bearer '+code}:{})},...(method==='POST'?{body:JSON.stringify(data)}:{})}),env);return{status:r.status,...await r.json()};}
assert.equal((await req('/api/health','',{},'GET')).ok,true);
const a=await req('/api/register'),b=await req('/api/register');assert.equal(a.status,201);assert.notEqual(a.id,b.id);assert.match(a.code,/^[a-f0-9]{32}$/);
assert.notEqual(db.prepare('SELECT code_hash FROM players WHERE id=?').get(a.id).code_hash,a.code);
assert.equal((await req('/api/session','x')).status,401);
assert.equal((await req('/api/admin/stats','',{},'GET')).status,401);
assert.equal((await req('/api/register','',{},'POST','https://foreign.example')).status,403);
await req('/api/presence',a.code);await req('/api/presence',a.code);
const stat=await req('/api/admin/stats',env.ADMIN_TOKEN,{},'GET');assert.equal(stat.registered,2);assert.equal(stat.today,1);assert.equal(stat.active5,1);
const career={score:5,taler:100,tows:3,mainIndex:5,sideCount:0,profileName:'DO NOT STORE',ageBand:'u6'};
const state={career,checkpoint:null};let save=await req('/api/save',a.code,{revision:0,state});assert.equal(save.revision,1);
let load=await req('/api/session',a.code);assert.equal(load.state.career.score,5);assert.equal(load.state.career.profileName,undefined);assert.equal(load.state.career.ageBand,undefined);
assert.equal((await req('/api/session',b.code)).state,null);
assert.equal((await req('/api/save',a.code,{revision:0,state})).status,409);
assert.equal((await req('/api/save',a.code,{revision:1,state:{career:{score:-1}}})).status,400);
// Classic save migrated from the legacy row; Comic starts independently.
const playerC=await req('/api/register');
db.prepare('UPDATE players SET state_json=?,revision=7 WHERE id=?').run(JSON.stringify(state),playerC.id);
const oldLoaded=await req('/api/session',playerC.code);assert.equal(oldLoaded.revision,7);assert.equal(oldLoaded.state.career.score,5);
const comicBefore=await req('/api/session?edition=comic',playerC.code);assert.equal(comicBefore.revision,0);assert.equal(comicBefore.state,null);
const comicState={career:{score:2,taler:100,tows:2,mainIndex:2,sideCount:0},checkpoint:null};
const newComic=await req('/api/save?edition=comic',playerC.code,{revision:0,state:comicState});assert.equal(newComic.revision,1);
assert.equal((await req('/api/session',playerC.code)).state.career.score,5);
const classicNext=await req('/api/save',playerC.code,{revision:7,state});assert.equal(classicNext.revision,8);
assert.equal((await req('/api/session?edition=comic',playerC.code)).state.career.score,2);
assert.equal((await req('/api/save?edition=comic',playerC.code,{revision:0,state:comicState})).status,409);
await req('/api/delete',playerC.code,{confirm:'DELETE'});
console.log('PASS existing save migration, independent revisions, edition isolation');
assert.equal((await req('/api/delete',a.code,{confirm:'no'})).status,400);
assert.equal((await req('/api/delete',a.code,{confirm:'DELETE'})).ok,true);
assert.equal((await req('/api/session',a.code)).status,401);
const after=await req('/api/admin/stats',env.ADMIN_TOKEN,{},'GET');assert.equal(after.registered,1);assert.equal(after.today,0);
console.log('PASS registration without email, hashed codes, admin authentication, distinct activity, isolated saves, conflict, privacy allowlist, account deletion');
