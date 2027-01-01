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
run("ageBand='18+';score=0;mainIndex=0;builtRegions=[];extras=normalizeExtras(null);job=selectMainJob()");
assert.equal(run('job.type'),'service');
assert.equal(run("Array.from({length:6},(_,i)=>adventureOpening(i).type).filter((v,i,a)=>a.indexOf(v)===i).length"),5);
run("stage='scene';truck=fleet.find(f=>f.id==='service');adventureScene()");
assert(get('modal').html.includes('MINI-SPIEL'));get('adventureTile0').onclick();
assert.equal(run('extras.mini'),1);assert.equal(run('stage'),'recover');
run("score=9;mainIndex=9;job=selectMainJob();truck=fleet.find(f=>f.id==='flatbed');stage='unload';ageBand='18+';side=false;");
assert.equal(run('job.multiCount'),2);let prev=run('score'),beforeTows=run('tows');
run('finishLoad()');assert.equal(run('stage'),'drive');assert.equal(run('job.multiDone'),1);assert.equal(run('score'),prev);assert(run('restoreCheckpoint()'));assert.equal(run('job.multiDone'),1);
run("stage='unload';finishLoad()");assert.equal(run('score'),prev+1);assert.equal(run('tows'),beforeTows+2);assert.equal(run('extras.multi'),1);
run("extras=normalizeExtras(null);recordAdventure({type:'service'});recordAdventure({type:'wheel'});");
assert.equal(run("recordAdventure({type:'crane'})"),180);assert.equal(run("recordAdventure({type:'heavy'})"),0);assert.equal(run('extras.kinds.length'),4);
run("ageBand='u6';score=9;mainIndex=9;job=selectMainJob()");assert(!run('job.multiCount'));
console.log('PASS varied opening, interactive scene, real two-vehicle transport and checkpoint, variety bonus, child flow');
run("ageBand='18+';score=5;mainIndex=5;builtRegions=[];repairOrders=[];bought=[];job=selectMainJob();");
assert.equal(run('job.repair'),'tyre');assert.equal(run('job.type'),'flatbed');assert.equal(run('job.drop'),'depotK');assert.equal(run('job.quickWorkshop'),true);
run("stage='unload';truck=fleet.find(f=>f.id==='flatbed');side=false;finishLoad()");
assert.equal(run('repairOrders.length'),1);assert.equal(run('repairOrders[0].mechanic'),0);assert.equal(run('repairOrders[0].reported'),false);
assert(get('modal').html.includes('Zur Werkstattübergabe'));get('continue').onclick();assert(get('modal').html.includes('M. Beinlich'));assert(get('modal').html.includes('REIFENSERVICE'));assert(get('modal').html.includes('id="quickRepairStart"'));
get('quickRepairStart').onclick();assert.equal(run('workshopWork.order.service'),'tyre');const wb=run('workshopCount');
run("workshopWork.elapsed=4800;tickWorkshop(workshopWork.last+10)");assert.equal(run('workshopCount'),wb+1);assert(run('repairOrders[0].reported'));assert(get('modal').html.includes('Reifenservice ist erledigt'));
run("score=7;mainIndex=7;job=selectMainJob();stage='unload';truck=fleet.find(f=>f.id==='flatbed');finishLoad()");assert.equal(run('job.repair'),'battery');
run("maybeMechanicUpdate(()=>{},true)");assert(get('modal').html.includes('T. Fieser'));assert(get('modal').html.includes('BATTERIESERVICE'));get('quickRepairStart').onclick();run("workshopWork.elapsed=4800;tickWorkshop(workshopWork.last+10)");assert(get('modal').html.includes('Batterieprüfung und der Batterieservice'));
run("mainIndex++;maybeCollection(()=>{})");assert(get('modal').html.includes('Abholbonus'));assert.equal(run('repairOrders.length'),0);
run("mainIndex=6;score=6;job=selectMainJob()");assert(run('job.opening'));assert.equal(run('job.type'),'service');
run("returningGameMenu()");assert(get('modal').html.includes('Das erwartet dich im Spiel'));assert(get('modal').html.includes('Geheime Legende'));assert(get('modal').html.includes('DK-Coding Kronau'));assert(get('modal').html.includes('Buchhaltung'));assert(get('modal').html.includes('id="newGame"'));
console.log('PASS early workshop transport, named mechanic handoff, animated tire/battery service and final collection, varied opening and start progression overview');
// Update 2.0.27: workshop pickup is a one-button short animation, not an accident shortcut.
run("ageBand='18+';job=panneWorkshopJob(5,'tyre');truck=fleet.find(f=>f.id==='flatbed');sceneModal()");assert(run('isWorkshopPickup()'));assert(get('modal').html.includes('Schnellmodus'));assert(get('modal').html.includes('>Aufladen</button>'));get('recover').onclick();assert.equal(run('stage'),'recover');assert.equal(run('loadTime'),2400);
run("stage='unload';beginLoad('Animierte Fahrzeugübergabe',9000)");assert(run('loadTime')>=9000);
run("job={...panneWorkshopJob(5,'tyre'),scene:'crash'}");assert(!run('isWorkshopPickup()'));
run("job={...panneWorkshopJob(5,'tyre'),returnOrderId:'test'}");assert(!run('isWorkshopPickup()'));
run("job={...jobs[6],type:'service'};truck=fleet.find(f=>f.id==='service');mainIndex=2;adventureScene()");assert(get('modal').html.includes('Freigabe erteilt'));assert(get('modal').html.includes('miniAnswerCard'));assert(get('modal').html.includes('id="miniStatus" aria-live="polite" hidden'));
run("showCompactMessage('')");assert(get('compactMessage').hidden);run("showCompactMessage('Hallo')");assert(!get('compactMessage').hidden);
run("job.weather='night';stage='drive';drawWeather(c,1000);job.weather='day';drawWeather(c,1001);job.weather='snow';drawSnowWorld(c);drawWeather(c,1002)");
console.log('PASS quick pickup, unchanged full unload, exceptions, readable quiz and blank hint guards, winter and day render');
// Update 2.0.28: Apple touch devices get subtle landscape-only exposure correction.
run("window.navigator.userAgent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)';window.navigator.maxTouchPoints=5");
assert.equal(run("landscapeExposure('day')"),.17);assert.equal(run("landscapeExposure('snow')"),.20);assert.equal(run("landscapeExposure('night')"),0);
run("window.navigator.userAgent='Mozilla Android';window.navigator.platform='Linux';window.navigator.maxTouchPoints=5");
assert.equal(run("landscapeExposure('day')"),0);assert.equal(run("landscapeExposure('snow')"),0);
run("window.navigator.userAgent='Macintosh';window.navigator.platform='MacIntel';window.navigator.maxTouchPoints=5");
assert.equal(run("landscapeExposure('day')"),.17);
const baseIndex=src.indexOf('correctLandscapeExposure(c,job.weather)'),carIndex=src.indexOf('renderTraffic(c,trafficClock)',baseIndex),heroIndex=src.indexOf('drawPlayerVehicle(c,player.x',baseIndex);
assert(baseIndex>0&&carIndex>baseIndex&&heroIndex>carIndex);
console.log('PASS Apple-only map exposure, unmodified night and other platforms, before traffic and player');
// Update 2.0.29 – all scheduled DK-Coding pickups off the road with access from a road node.
run("ageBand='18+';score=130;bought=['workshop'];builtRegions=['south','east','hock','heid'];dkAnnounced=['k','s']");
for(const node of ['wiesloch','malsch','rot','kronau','bruchsal','hambruecken']){
 run("job={node:'"+node+"',scene:'pickup',repair:'ecu',type:'flatbed',home:'k'};stage='drive'");
 assert(run('!!customerParkingSite(job)'),node);
 assert(run('(()=>{const t=target();return roadClearance(t.x,t.y)>40&&roadClearance(t.carX,t.carY)>55&&roadClearance(...t.approach)<3&&pointOpen(t.x,t.y)&&pointOpen(t.carX,t.carY)&&nodeOpen(t.id)})()'),node);
 assert.equal(run('arrivalRange()'),24);
 assert(run('(()=>{const t=target();player.x=t.approach[0];player.y=t.approach[1];return near()>arrivalRange()})()'),node);
 run('drawCustomerPickupLot(c,target());drawTarget(c,target(),1000)');
}
run("job=panneWorkshopJob(5,'tyre')");assert(!run('isScheduledWorkshopPickup(job)'));
run("job={node:'kronau',scene:'crash',repair:'ecu',type:'flatbed',home:'k'}");assert(!run('isScheduledWorkshopPickup(job)'));
console.log('PASS six customer locations, parking clearance, driveway routing, restricted arrival, original breakdown and collision missions');
run("builtRegions=[]");
for(const node of ['wiesloch','malsch','rot','kronau','bruchsal','hambruecken']){
 run("job={node:'"+node+"',scene:'pickup',repair:'lostkey',type:'flatbed',home:'k'};stage='drive'");
 assert(run('!!customerParkingSite(job)'),node);
 assert(run('(()=>{const t=target();return roadClearance(t.x,t.y)>40&&roadClearance(t.carX,t.carY)>55&&roadClearance(...t.approach)<3&&nodeOpen(t.id)})()'),node);
}
console.log('PASS customer parking in initial map without region unlocks');
