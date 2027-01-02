import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const source=fs.readFileSync(new URL('../public/account.js',import.meta.url),'utf8');
const code='0123456789abcdef0123456789abcdef',id='test-account',state={career:{score:13,taler:800,tows:10,mainIndex:12,sideCount:1},checkpoint:null};
function run(seed={},remote=null,pathname="/classic/"){
 const storage=new Map(Object.entries(seed)),els=new Map(),calls=[];
 const element=id=>{if(!els.has(id))els.set(id,{id,hidden:false,textContent:'',value:'',addEventListener(){},select(){}});return els.get(id);};
 const doc={hidden:false,getElementById:element,createElement:()=>({}),body:{appendChild(el){calls.push(el.src);el.onload?.();}},addEventListener(){}};
 const w={addEventListener(){}};
 const timers=[];
 const sand={document:doc,window:w,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},location:{pathname,reload(){}},navigator:{clipboard:{writeText:async()=>{}}},confirm:()=>true,setTimeout:fn=>{timers.push(fn);return timers.length;},clearTimeout(){},setInterval(){},fetch:async(url,opts)=>{calls.push({url,opts});let result=url.includes('/email-login?')?{id,code,revision:2,state:remote,authMode:'email',emailLinked:true}:url.includes('/email-register?')?{id,code,revision:0,state:null,authMode:'code',emailLinked:true}:url.includes('/register?')?{id,code,revision:0,state:null}:url.includes('/session?')?{id,revision:remote?2:0,state:remote}:url.includes('/save?')?{revision:3}: {ok:true};return {ok:true,json:async()=>result};}};
 vm.runInNewContext(source,sand);
 return {storage,element,calls,w,timers};
}
const tick=()=>new Promise(r=>setImmediate(r));
const a=run();await a.element('createAccount').onclick();assert.equal(a.storage.get('ak-cloud-code-v1'),code);assert.equal(a.element('accountCodePanel').hidden,false);a.element('accountPlay').onclick();assert(a.calls.includes('/classic/game.js'));assert(a.element('accountGate').hidden);a.w.GameAccount.started();await tick();assert(a.calls.some(x=>x.url==='/api/presence?edition=classic'));
a.storage.set('ak-towing-pro',JSON.stringify(state.career));await a.w.GameAccount.flush();assert(a.calls.some(x=>x.url==='/api/save?edition=classic'));
const b=run({'ak-cloud-code-v1':code},state);await tick();await tick();assert.equal(JSON.parse(b.storage.get('ak-towing-pro')).score,13);assert(b.calls.includes('/classic/game.js'));
console.log('PASS client registration, display code, gated game initialization, presence, save, and cross-device restore');

const c=run({'ak-cloud-code-v1':code,'ak-towing-pro':JSON.stringify(state.career)},null,'/comic/');await tick();await tick();assert(c.calls.includes('/comic/game.js'));assert.equal(c.storage.get('ak-comic-towing-pro'),undefined);assert.equal(JSON.parse(c.storage.get('ak-towing-pro')).score,13);console.log('PASS shared code, separate local editions');

const emailDevice=run({},state,'/comic/');
emailDevice.element('openEmailLogin').onclick();
assert.equal(emailDevice.element('accountEmail').hidden,false);
emailDevice.element('emailInput').value='example@example.test';emailDevice.element('emailPassword').value='Example-password';
await emailDevice.element('submitEmail').onclick();
assert.equal(JSON.parse(emailDevice.storage.get('ak-comic-towing-pro')).score,13);
assert.equal(emailDevice.storage.get('ak-cloud-auth-mode-v1'),'email');
assert(emailDevice.calls.includes('/comic/game.js'));
assert(!Array.from(emailDevice.storage.values()).some(v=>v.includes('Example-password')||v.includes('example@example.test')));
emailDevice.w.GameAccount.manage();assert.equal(emailDevice.element('manageCodeBlock').hidden,true);
const emailNew=run();emailNew.element('openEmailRegister').onclick();
emailNew.element('emailInput').value='new@example.test';emailNew.element('emailPassword').value='Password-test';emailNew.element('emailRepeat').value='Password-test';emailNew.element('emailAdult').checked=true;
await emailNew.element('submitEmail').onclick();assert.equal(emailNew.element('accountCodePanel').hidden,false);assert.equal(emailNew.element('codeLinkEmail').hidden,true);
console.log('PASS E-mail client login restores save on new device, registration shows backup code, credentials not stored locally.');
const guest=run({},null,'/comic/');
await guest.element('createAccount').onclick();guest.element('accountPlay').onclick();guest.w.GameAccount.started();await tick();
let manualCount=0;const cancelled=guest.w.GameAccount.saveWithEmail(()=>{manualCount++;return true;});
assert.equal(guest.element('accountEmailLink').hidden,false);assert.equal(manualCount,0);
guest.element('linkBack').onclick();assert((await cancelled).cancelled);assert.equal(manualCount,0);
const first=guest.w.GameAccount.saveWithEmail(()=>{manualCount++;guest.storage.set('ak-comic-towing-pro',JSON.stringify(state.career));return true;});
guest.element('linkEmailInput').value='example@example.test';guest.element('linkPassword').value='Password-test';guest.element('linkRepeat').value='Password-test';guest.element('linkAdult').checked=true;
await guest.element('linkSubmit').onclick();assert((await first).ok);assert.equal(manualCount,1);assert(guest.calls.some(x=>x.url==='/api/email-link?edition=comic'));assert(guest.calls.some(x=>x.url==='/api/save?edition=comic'));
assert((await guest.w.GameAccount.saveWithEmail(()=>{manualCount++;return true;})).ok);assert.equal(manualCount,2);assert.equal(guest.calls.filter(x=>x.url==='/api/email-link?edition=comic').length,1);
console.log('PASS explicit save requests email before checkpoint, cancellation, one-time link, successful cloud save and subsequent click.');
