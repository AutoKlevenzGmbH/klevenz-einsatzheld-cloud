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
assert.equal(run("landscapeExposure('day')"),.26);assert(Math.abs(run("landscapeExposure('snow')")-.28)<1e-8);assert.equal(run("landscapeExposure('night')"),0);
run("window.navigator.userAgent='Mozilla Android';window.navigator.platform='Linux';window.navigator.maxTouchPoints=5");
assert.equal(run("landscapeExposure('day')"),0);assert.equal(run("landscapeExposure('snow')"),0);
run("window.navigator.userAgent='Macintosh';window.navigator.platform='MacIntel';window.navigator.maxTouchPoints=5");
assert.equal(run("landscapeExposure('day')"),.26);
const renderIndex=src.indexOf('function render(time)'),baseIndex=src.indexOf('correctLandscapeExposure(c,job.weather)',renderIndex),carIndex=src.indexOf('renderTraffic(c,trafficClock)',renderIndex),heroIndex=src.indexOf('drawPlayerVehicle(c,player.x',renderIndex);
assert(carIndex>renderIndex&&heroIndex>carIndex&&baseIndex>heroIndex);assert(src.indexOf('drawWeather(c,time);correctLandscapeExposure(c,job.weather)')>heroIndex);
console.log('PASS Apple daylight exposure after traffic, player and weather; unchanged night and other platforms');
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

// Update 2.1.0: device-local adjustable map brightness, night and untouched platforms preserved.
run("window.navigator.userAgent='iPhone';window.navigator.platform='iPhone';setLandscapeBrightness(null);stage='drive';help()");
assert.equal(run('landscapeBrightness()'),74);assert(get('modal').html.includes('id="landscapeBrightness"'));assert(get('modal').html.includes('min="25" max="100"'));
get('landscapeBrightness').oninput({target:{value:'35'}});assert.equal(run('landscapeBrightness()'),35);assert.equal(run("landscapeExposure('day')"),.65);assert.equal(run("localStorage.getItem(LANDSCAPE_BRIGHTNESS_KEY)"),'35');assert.equal(get('landscapeBrightnessValue').textContent,'35 %');
assert.equal(run("landscapeExposure('night')"),0);
get('landscapeBrightnessReset').onclick();assert.equal(run('landscapeBrightness()'),74);assert.equal(run("localStorage.getItem(LANDSCAPE_BRIGHTNESS_KEY)"),null);
run("window.navigator.userAgent='Android';window.navigator.platform='Linux';setLandscapeBrightness(null)");assert.equal(run('landscapeBrightness()'),100);assert.equal(run("landscapeExposure('day')"),0);
run("setLandscapeBrightness(1)");assert.equal(run('landscapeBrightness()'),25);run("setLandscapeBrightness(130)");assert.equal(run('landscapeBrightness()'),100);
console.log('PASS stronger Apple exposure, slider controls, storage, reset, clamp and other devices');
// Update 2.1.0: displayed selection survives repeated assignment.
run("ageBand='18+';character=7;score=12;mainIndex=12;job={...jobs[0],type:'flatbed'};stage='vehicle';selected=null;truck=null;vehicleChoice()");
const cardA=get('test-flatbed'),cardB=get('test-crane');cardA.dataset.v='flatbed';cardB.dataset.v='crane';const before=query=>query==='[data-v]'?[cardA,cardB]:[];
doc.querySelectorAll=before;run('vehicleChoice()');get('dispatch').disabled=true;cardA.onclick();assert.equal(run('selected'),'flatbed');assert.equal(get('dispatch').disabled,false);assert.equal(get('vehicleSelectionStatus').textContent,'Ausgewählt: '+run("fleet.find(f=>f.id==='flatbed').name"));
run("stage='vehicle';mainIndex++;job={...jobs[0],type:'flatbed'};selected=null;truck=null;vehicleChoice()");
get('dispatch').disabled=true;cardA.onclick();assert.equal(run('selected'),'flatbed');assert.equal(cardA.disabled,false);assert.equal(get('dispatch').disabled,false);get('dispatch').onclick();assert.equal(run('stage'),'drive');assert.equal(run('truck.id'),'flatbed');
doc.querySelectorAll=()=>[];
run("score=8;tows=5;taler=500;builtRegions=[];bought=[]");assert(run("buildProgress().find(x=>x.id==='region:south').near"));assert.equal(run("progressNoticeMarkup()"),"");
run("score=10;tows=15;taler=500;showBuildMenu('game','upgrade:workshop')");assert(get('modal').html.includes('Jetzt ausbauen · 420 KT'));get('buildExecute').onclick();assert(run("bought.includes('workshop')"));assert.equal(run('taler'),80);get('buildExecute').onclick();assert.equal(run('taler'),80);
run("showBuildMenu('game','region:south')");assert(get('modal').html.includes('Stützpunkt bauen'));get('buildExecute').onclick();assert.equal(run('construction.r.id'),'south');run("construction.elapsed=5800;tickConstruction(performance.now())");get('constructionContinue').onclick();assert(run("builtRegions.includes('south')"));assert(get('modal').html.includes('STÜTZPUNKTERÖFFNUNG'));get('openingContinue').onclick();assert(get('modal').html.includes('Bau & Freischaltungen'));
assert.equal(run("new Set(Array.from({length:6},(_,i)=>ensureCustomerVehicle({type:'flatbed'},i).carModel)).size"),6);
assert.equal(run("ensureCustomerVehicle({type:'flatbed',carModel:'suv'},3).carModel"),'suv');assert(run("alternateCustomerModel('suv')!=='suv'"));
console.log('PASS repeated vehicle choice, next goal, construction purchase once, region build, six distinct car classes and stable identity');
// Update 2.1.0: all enterprise additions, persisted rewards and age-specific coding.
run("ageBand='18+';score=180;tows=150;mainIndex=180;builtRegions=['south','east','hock','heid'];extras=normalizeExtras(null);bought=[];taler=2000");
const cases=run("Array.from({length:230},(_,i)=>enterpriseMission(23+i)).filter(Boolean)");
for(const k of ['special','loyal','rental','team'])assert(cases.some(j=>j.enterprise===k));
for(const k of ['sport','oldtimer','electric'])assert(cases.some(j=>j.carModel===k));
assert(cases.some(j=>j.special==='Wohnmobilbergung'&&j.type==='heavy'));assert(cases.filter(j=>j.rentalDelivery).every(j=>j.drop&&j.drop!==j.node));
assert.equal(run("customerModels.length"),9);
run("extras=normalizeExtras(null);job={loyalCustomer:0};recordEnterprise(job,true)");assert.equal(run("extras.customers[0]"),1);assert.equal(run("recordEnterprise(job,true)"),90);
run("job={rentalDelivery:true};recordEnterprise(job,true)");assert.equal(run('extras.rentalCount'),1);
run("score=250;maybeEnterpriseAward(()=>{})");assert(get('modal').html.includes('Silberner Einsatzpokal'));assert(run("bought.includes('medal:100')&&bought.includes('medal:250')"));const bank=run('taler');assert(!run('maybeEnterpriseAward(()=>{})'));assert.equal(run('taler'),bank);
run("ageBand='u6';mainIndex=100;codingTraining('game')");assert(get('modal').html.includes('Gut zu wissen!'));get('codingGood').onclick();get('codingGood').onclick();get('codingGood').onclick();assert.equal(run('extras.codingCount'),1);assert(get('modal').html.includes('150 KT'));
const afterCoding=run('taler');run("codingTraining('game')");get('codingGood').onclick();get('codingGood').onclick();get('codingGood').onclick();assert.equal(run('taler'),afterCoding);
run("ageBand='18+';enterpriseCareer('game')");assert(get('modal').html.includes('Stammkunden'));assert(get('modal').html.includes('Diamant-Einsatzpokal'));
run("job={...enterpriseMission(45),special:'Wohnmobilbergung',type:'heavy',color:'#b8ced1',home:'s'};truck=fleet.find(f=>f.id==='heavy');stage='recover';drawRecoveryScene(.65)");
run("job={...jobs[0],carModel:'sport',type:'wheel',home:'k'};truck=fleet.find(f=>f.id==='wheel');stage='recover';drawRecoveryScene(.5)");
console.log('PASS enterprise special missions, returning customers, rental delivery, one-time awards, age-appropriate coding, camper/wheel live artwork');
run("ageBand='18+';score=300;tows=300;builtRegions=['south','east','hock','heid'];dkAnnounced=['k','s'];bought=['workshop'];extras=normalizeExtras(null)");
const integrated=run("Array.from({length:300},(_,i)=>{mainIndex=i+12;return selectMainJob()})");
for(const k of ['special','loyal','rental','team'])assert(integrated.some(j=>j.enterprise===k),k);
for(const k of ['sport','oldtimer','electric'])assert(integrated.some(j=>j.carModel===k),k);
assert(integrated.some(j=>j.special==='Wohnmobilbergung'));
console.log('PASS enterprise missions reachable through normal integrated campaign selection');

run("score=8;tows=5;taler=500;builtRegions=[];bought=[];newlyReadyBuilds=[]");
assert.equal(run("progressNoticeMarkup()"),'');
run("score=10;newlyReadyBuilds=['region:south']");
assert(run("progressNoticeMarkup().includes('NEU FREIGESCHALTET')"));
run("newlyReadyBuilds=[]");assert.equal(run("progressNoticeMarkup()"),'');
assert.equal(run("expansionPlots.length"),11);
assert(run("expansionPlots.every(r=>parcelInsideRegion(r,r.base)&&!endpoints.some(e=>roadRectangleHit(r,e,14)))"));
assert(run("expansionPlots.every((r,i)=>expansionPlots.every((a,j)=>i===j||!rectOverlap(r,a,16)))"));
assert(run("expansionPlots.every(r=>!depotReservations.some(b=>rectOverlap(r,b,9)))"));
assert(run("sceneBuildings.every(b=>!expansionPlots.some(r=>rectOverlap(r,b,3)))"));
assert(run("customerModels.every(m=>extremeArt['model-'+m.id+'-top']&&extremeArt['model-'+m.id+'-side'])"));
assert(src.includes('pose.move*17'));assert(src.includes('paintedRollingWheels'));
console.log('PASS all 11 expansion plots and actual road/driveway clearances, no overlapping scenery, new unlock only, 18 painted vehicle sprites, rolling wheels');

// Quiz 2.2.14: correct card, useful correction, safe skip, photo order, DK repair ID mapping.
run("ageBand='18+';job={...jobs[6],type:'service'};truck=fleet.find(f=>f.id==='service');mainIndex=2;extras=normalizeExtras(null);adventureScene()");
assert(get('modal').html.includes('Tippe auf die Karte mit dem Haken'));
get('adventureTile0').onclick();
assert.equal(get('miniStatus').textContent,'Noch nicht. Wähle diese Karte: Freigabe erteilt');
assert.equal(run('extras.mini'),0);
get('adventureTile2').onclick();assert.equal(run('extras.mini'),1);
get('adventureTile2').onclick();assert.equal(run('extras.mini'),1);
run("stage='scene';mainIndex=0;photoSequence(()=>{stage='recover'})");
assert(get('modal').html.includes('So geht es weiter: Foto'));
get('photoOrder0').onclick();assert.equal(get('photoSequenceStatus').textContent,'Noch nicht. Wähle diese Karte: Foto – vor dem Transport');
get('photoOrder2').onclick();assert.match(get('photoSequenceStatus').textContent,/Fahrzeug transportieren/);
get('photoOrder0').onclick();assert.match(get('photoSequenceStatus').textContent,/Fahrzeug übergeben/);
get('photoOrder1').onclick();assert.equal(run('stage'),'recover');
run("startCustomerRepair=()=>{stage='dk-test-complete'};mainIndex=0");
for(const [id,index] of [['lock',0],['key',0],['keyprogram',0],['lostkey',0],['ecu',1],['electronics',2]]){
 run("stage='scene';dkMiniGame({base:'k',mechanic:0},repairTypes.find(x=>x.id==="+JSON.stringify(id)+"),'game')");
 get('adventureTile'+((index+1)%3)).onclick();assert.equal(run('stage'),'scene');
 get('adventureTile'+index).onclick();assert.equal(run('stage'),'dk-test-complete',id);
}
for(const lang of ['hr','tr']){
 run('akLanguage='+JSON.stringify(lang));
 assert(run("quiz.concat(kidQuiz,dkQuiz).every(q=>q.a.length===3&&q.correct>=0&&q.correct<3&&q.info&&[q.q,q.info,...q.a].every(t=>akLocales[akLanguage].map.has(t)))"));
 assert.notEqual(run("akTranslate('Mach ein Foto vom Fahrzeug. Tippe auf die Karte mit der Kamera.')"),'Mach ein Foto vom Fahrzeug. Tippe auf die Karte mit der Kamera.');
}
console.log('PASS plain-language task cards, corrective hints, three-step photos, DK key/lock/ECU/electronics mapping, all 26 question translations');

// New crane phases and optional cosmetic tuning unlocks preserve the original fleet IDs.
run("ageBand='18+';character=7;stage='offer';tows=34;taler=5000;bought=[];tuningMenu('game')");
assert(get('modal').html.includes('Plateau Sport Edition'));
get('tuneEdition').onclick();assert(!run("bought.includes('tune-flatbed')"));assert.equal(run('taler'),5000);
run("tows=35;tuningMenu('game')");get('tuneEdition').onclick();
assert(run("tuningEquipped('flatbed')"));assert.equal(run('taler'),4050);
get('tuneEdition').onclick();assert(!run("tuningEquipped('flatbed')"));assert.equal(run('taler'),4050);
get('tuneEdition').onclick();assert(run("tuningEquipped('flatbed')"));assert.equal(run('taler'),4050);
assert.equal(run("fleet.find(f=>f.id==='flatbed').speed"),275);
assert.equal(run("craneRecoveryPose(.23).move"),0);
assert.equal(run("craneRecoveryPose(.40).lift"),1);
assert.equal(run("craneRecoveryPose(.64).move"),1);
assert.equal(run("craneRecoveryPose(.80).lift"),0);
assert(run("craneRecoveryPose(.94).secured"));
assert.equal(run("recoveryStep('crane',false,.7)[3]"),'Fahrzeug auf das Plateau absenken');
assert.equal(run("recoveryStep('crane',true,.5)[3]"),'Zum Stellplatz schwenken');
assert(run("['flatbed','heavy','wheel'].every(type=>[false,true].every(unload=>[0,1,2].every(i=>matchedComicPlacement(type,unload,false,i)[2]===matchedComicPlacement(type,unload,false,0)[2])))"));
console.log('PASS stable customer proportions, sequential crane phases, unlock-and-toggle tuning, unchanged mission vehicle identity');

// Tuning Garage purchases: per type, limit, no real money, non-mutating previews, reversible equipment.
run("ageBand='18+';character=7;stage='offer';tows=4;taler=5000;bought=[];tuningGarageType='flatbed';tuningPreviewPart=null;tuningMenu('game')");
assert(get('modal').html.includes('Tuning-Shop'));
assert.equal(run("tuningBuyPart('flatbed','wheels')"),false);
run("tows=5");assert.equal(run("tuningBuyPart('flatbed','wheels')"),true);assert.equal(run('taler'),4650);
assert(run("tuningHas('flatbed','wheels')&&!tuningHas('crane','wheels')"));
assert(run("tuningBuyPart('flatbed','wheels')"));assert(!run("tuningHas('flatbed','wheels')"));assert.equal(run('taler'),4650);
assert(run("tuningBuyPart('flatbed','wheels')"));assert(run("tuningHas('flatbed','wheels')"));assert.equal(run('taler'),4650);
run("stage='drive';tows=100");assert.equal(run("tuningBuyPart('flatbed','engine')"),false);
run("stage='offer';taler=0");assert.equal(run("tuningBuyPart('flatbed','led')"),false);
console.log('PASS individual tuning part purchase, progression, insufficient balance, active mission lock and per-type equipment.');
