import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import worker from '../src/worker.js';
const source=fs.readFileSync(new URL('../public/update.js',import.meta.url),'utf8');
const version=JSON.parse(fs.readFileSync(new URL('../public/version.json',import.meta.url)));
assert.equal(version.version,'2.2.15');
for(const page of ['index.html','classic/index.html','comic/index.html']){
 const text=fs.readFileSync(new URL('../public/'+page,import.meta.url),'utf8');assert(text.includes('data-build="'+version.version+'"'));assert(text.includes('id="akUpdateNow"'));
}
const response=await worker.fetch(new Request('https://example.test/version.json?t=123'),{ASSETS:{fetch:async()=>new Response(JSON.stringify(version),{headers:{'Content-Type':'application/json','Cache-Control':'public,max-age=500'}})}});
assert.match(response.headers.get('Cache-Control'),/no-store/);
const els=new Map(),event={},timers=[],storage={};
function el(id){if(!els.has(id))els.set(id,{hidden:true,textContent:'',disabled:false});return els.get(id)}
let remote='2.2.15',failing=false,redirect='',prepared=0,restored=0,synced=0,cache;
const document={hidden:false,currentScript:{dataset:{build:version.version}},getElementById:el,addEventListener:(k,v)=>event[k]=v};
const window={addEventListener:(k,v)=>event[k]=v,GamePrepareUpdate(){prepared++;return()=>restored++},GameAccount:{async prepareUpdate(){synced++;return !failing}}};
const location={protocol:'https:',href:'https://example.test/comic/',replace:v=>{redirect=v}};
const context={document,window,location,URL,Date,setInterval:fn=>timers.push(fn),fetch:async(url,opts)=>{cache=opts.cache;return {ok:true,json:async()=>({version:remote,note:'Neue Inhalte'})}}};
vm.runInNewContext(source,context);await new Promise(r=>setImmediate(r));assert(el('akUpdateNotice').hidden);assert.equal(cache,'no-store');
remote='2.2.16';await timers[0]();assert(!el('akUpdateNotice').hidden);assert.equal(el('akUpdateTitle').textContent,'Neues Update verfügbar · 2.2.16');assert.equal(redirect,'');
el('akUpdateLater').onclick();await timers[0]();assert(el('akUpdateNotice').hidden);
remote='2.2.17';await timers[0]();assert(!el('akUpdateNotice').hidden);
failing=true;await el('akUpdateNow').onclick();assert.equal(redirect,'');assert.equal(restored,1);assert(!el('akUpdateNow').disabled);assert.match(el('akUpdateStatus').textContent,/noch nicht möglich/);
failing=false;await el('akUpdateNow').onclick();assert.equal(prepared,2);assert.equal(synced,2);assert.equal(redirect,'https://example.test/comic/?ak_update=2.2.17');
console.log('PASS update manifest no-store, same/new version checks, dismiss, retry, save-before-reload');
