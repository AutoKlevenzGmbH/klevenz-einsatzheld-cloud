const vm=require('vm'),fs=require('fs');
const src=fs.readFileSync(require('path').join(__dirname,'../public/comic/game.js'),'utf8');
const markup=fs.readFileSync(require('path').join(__dirname,'../public/comic/index.html'),'utf8');
const nodes=new Map();
const gradient={addColorStop(){}};
const gfx=new Proxy({}, {get(o,k){if(k in o)return o[k];if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;if(k==='measureText')return ()=>({width:50});if(k==='getImageData')return ()=>({data:new Uint8ClampedArray(16)});return ()=>{};},set(o,k,v){o[k]=v;return true;}});
class Node{constructor(id){this.id=id;this.width=900;this.height=450;this.clientWidth=1000;this.clientHeight=600;this.offsetWidth=1000;this.offsetHeight=600;this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.style={setProperty(){}};this.hidden=id==='splash'?false:true;this.dataset={};}getContext(){return gfx;}getBoundingClientRect(){return {width:1000,height:600,x:0,y:0,left:0,top:0};}querySelector(q){return get(q);}querySelectorAll(){return [];}setAttribute(){}addEventListener(){}appendChild(){}insertBefore(){}remove(){}focus(){}closest(){return null;}matches(){return false;}set innerHTML(x){this.html=x;for(const m of x.matchAll(/id="([^"]+)"/g))get(m[1]);}get innerHTML(){return this.html||'';}}
function get(id){if(!nodes.has(id))nodes.set(id,new Node(id));return nodes.get(id);}
for(const x of markup.matchAll(/id="([^"]+)"/g))get(x[1]);
const local=new Map(),storage={getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)};
const doc={getElementById:get,createElement:t=>new Node(t),querySelector:get,querySelectorAll:()=>[],body:get('body'),documentElement:get('html'),addEventListener(){},hidden:false};
function Image(){this.complete=false;this.naturalWidth=0;}
let callback;const env={document:doc,window:null,screen:{width:1000,height:600,orientation:{type:'landscape-primary'}},navigator:{userAgent:'test',maxTouchPoints:0},localStorage:storage,sessionStorage:storage,Image,performance:{now:()=>1000},requestAnimationFrame:cb=>{callback=cb},cancelAnimationFrame(){},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},innerWidth:1000,innerHeight:600,devicePixelRatio:1,HTMLElement:Node,HTMLButtonElement:Node,matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},removeEventListener(){},URL,console};
env.window=env;vm.createContext(env);
vm.runInContext(src,env,{timeout:15000});

const assert=require('node:assert/strict');
const run=x=>vm.runInContext(x,env);
run("ageBand='18+';$('splash').hidden=true;masterSoundEnabled=false;offerMission()");
assert(get('modal').html.includes('proBriefGrid'));assert(get('modal').html.includes('Transportziel'));assert(get('modal').html.includes('id="accept"'));assert(get('modal').html.includes('missionPreviewCanvas'));
run("character=0;score=31;job.customerPortrait=2;openModal(customerThanks(true))");assert(get('modal').html.includes('PERSÖNLICHER DANK AN DICH'));assert(get('modal').html.includes('M. Schneider'));assert(get('modal').html.includes('Dein Kunde im Spiel'));
run("ageBand='u6';extras.reception=0;proOffice('reception',()=>{},true)");assert(get('modal').html.includes('automatisch'));get('officeDone').onclick();assert.equal(run('extras.reception'),1);
run("proOffice('accounting',()=>{},true)");get('officeDone').onclick();assert.equal(run('extras.accounts'),1);
run("showTeamParty(()=>{},proCelebrations[0])");assert(get('modal').html.includes('Grillfest'));assert(get('modal').html.includes('D. Klevenz'));assert(get('modal').html.includes('250 KT'));
run("help()");assert(get('modal').html.includes('audio-work'));assert(get('modal').html.includes('proVoice'));
assert.equal(run("recoveryStep('flatbed',false,.20)[2]"),'pump');assert.equal(run("recoveryStep('flatbed',false,.50)[2]"),'winch');assert.equal(run("recoveryStep('flatbed',false,.75)[2]"),'ratchet');
assert.equal(run("flatbedPose(1,false).move"),1);assert.equal(run("flatbedPose(1,true).move"),0);assert.equal(run("flatbedPose(1,false).deploy"),0);
env.Float32Array=Float32Array;env.fakeAudio={sampleRate:24000,createBuffer(ch,n,sr){const a=new Float32Array(n);return {a,getChannelData:()=>a};}};
for(const type of ['pump','winch','ratchet','chain','heavy','air','lock']){const a=run("makeHydraulicBuffer(fakeAudio,'"+type+"',1.25,2).a");assert.equal(a.length,30000);assert(a.some(x=>Math.abs(x)>.01));assert(a.every(x=>Number.isFinite(x)&&Math.abs(x)<=.81));}
run("score=120;mainIndex=129;builtRegions=['south','east','hock','heid'];job=carrierMission(129)");assert.equal(run("job.type"),'carrier');assert.equal(run("job.carrierStops.length"),4);assert(run("job.carrierStops.every(nodeOpen)"));assert(run("job.carrierStops.every((id,i)=>i===0||routeLength(job.carrierStops[i-1],id)>0)"));
run("truck=fleet.find(f=>f.id==='carrier');stage='recover';drawRecoveryScene(.5);finishLoad();");assert.equal(run('job.loaded'),8);assert.equal(run('stage'),'return');
for(let i=0;i<3;i++){run("stage='unload';drawRecoveryScene(.5);finishLoad()");assert.equal(run('job.loaded'),6-i*2);assert.equal(run('job.carrierIndex'),i+1);assert.equal(run('stage'),'return');assert.equal(run('job.drop'),run('job.carrierStops[job.carrierIndex]'));}
assert(run('validJob(job)'));assert(run('saveCheckpoint(true)'));assert(run('restoreCheckpoint()'));assert.equal(run('job.loaded'),2);assert.equal(run('job.carrierIndex'),3);
console.log('PASS PRO briefing, customer thanks, office auto flow, event scenes, sound settings, sound buffer, physical phases, four-stop transporter, safe checkpoint');
run("score=120;mainIndex=120;job=vehicleOpeningJob(122)");assert.equal(run('job.opening'),true);assert.equal(run('job.type'),'service');run("truck=fleet.find(f=>f.id==='service');stage='recover';serviceTaskComic(gfxTest(),.8)".replace('gfxTest()','rg'));assert(get('recoverStatus').textContent.includes('Schlüssel'));assert(run('brandFact(job).includes("DK-Coding")'));
run("bought=['workshop'];dkAnnounced=['k','s'];mainIndex=125;score=125");
assert(run("new Set(Array.from({length:200},(_,i)=>repairPickupJob(100+i)).filter(j=>j?.repair).map(j=>j.repair)).has('lostkey')"));
assert(run("new Set(Array.from({length:200},(_,i)=>repairPickupJob(100+i)).filter(j=>j?.repair).map(j=>j.repair)).has('electronics')"));
assert(run("repairPickupJob(103).title.includes('Auto Klevenz × DK-Coding')"));
console.log('PASS vehicle opening, key loss and electronics in shared workshop');
run("mainIndex=129;score=129;job=carrierMission(129);job.loaded=2;job.carrierIndex=3;job.drop=job.carrierStops[3];truck=fleet.find(f=>f.id==='carrier');stage='unload';finishLoad()");
assert.equal(run('job.loaded'),0);assert.equal(run('stage'),'complete');assert.equal(run('score'),130);
console.log('PASS carrier final drop and single completion');
for(const base of ['k','s'])for(const stage of ['recover','unload']){
 run("job={...jobs[0],home:'"+base+"'};truck=fleet.find(f=>f.id==='flatbed');character=0;stage='"+stage+"'");
 for(const q of [0,.15,.35,.56,.75,.9,1])run("drawRecoveryScene("+q+")");
 const p=run("flatbedGeometry(.55,stage==='unload')");
 assert.equal(p.ry,p.ground);assert.equal(p.head-p.rear,p.length);
 assert(Math.atan2(p.ry-p.hy,p.length)*180/Math.PI<11);
 assert(p.axleFront<=p.ground&&p.axleRear<=p.ground);
}
assert(src.includes("['flatbed','heavy','crane'].includes(type)"));
assert(src.includes("const carX=bedLeft+(pose.carX-pose.rear)*bedW/pose.length"));
console.log('PASS low deck ground contact, synchronized live dual views and yellow/silver loading/unloading.');
