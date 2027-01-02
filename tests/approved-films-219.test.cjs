const vm=require('vm'),fs=require('fs');
const src=fs.readFileSync(require('path').join(__dirname,'../public/comic/game.js'),'utf8');
const markup=fs.readFileSync(require('path').join(__dirname,'../public/comic/index.html'),'utf8');
const nodes=new Map();
const gradient={addColorStop(){}};
const gfx=new Proxy({}, {get(o,k){if(k in o)return o[k];if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;if(k==='measureText')return ()=>({width:50});if(k==='getImageData')return ()=>({data:new Uint8ClampedArray(16)});return ()=>{};},set(o,k,v){o[k]=v;return true;}});
class Node{constructor(id){this.id=id;this.width=900;this.height=450;this.clientWidth=1000;this.clientHeight=600;this.offsetWidth=1000;this.offsetHeight=600;this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.style={setProperty(){}};this.hidden=id==='splash'?false:true;this.dataset={};}getContext(){return gfx;}toDataURL(){return 'data:image/png;base64,test';}getBoundingClientRect(){return {width:1000,height:600,x:0,y:0,left:0,top:0};}querySelector(q){return get(q);}querySelectorAll(){return [];}setAttribute(k,v){this[k]=v;}getAttribute(k){return this[k]||null;}removeAttribute(k){delete this[k];}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}load(){this.readyState=3;}addEventListener(){}appendChild(){}insertBefore(){}remove(){}focus(){}closest(){return null;}matches(){return false;}set innerHTML(x){this.html=x;for(const m of x.matchAll(/id="([^"]+)"/g))get(m[1]);}get innerHTML(){return this.html||'';}}
function get(id){if(!nodes.has(id))nodes.set(id,new Node(id));return nodes.get(id);}
for(const x of markup.matchAll(/id="([^"]+)"/g))get(x[1]);
const local=new Map(),storage={getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)};
const doc={getElementById:get,createElement:t=>new Node(t),querySelector:get,querySelectorAll:()=>[],body:get('body'),documentElement:get('html'),addEventListener(){},hidden:false};
function Image(){this.complete=false;this.naturalWidth=0;}
let callback;const env={document:doc,window:null,screen:{width:1000,height:600,orientation:{type:'landscape-primary'}},navigator:{userAgent:'test',maxTouchPoints:0},localStorage:storage,sessionStorage:storage,Image,performance:{now:()=>1000},requestAnimationFrame:cb=>{callback=cb},cancelAnimationFrame(){},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},innerWidth:1000,innerHeight:600,devicePixelRatio:1,HTMLElement:Node,HTMLButtonElement:Node,matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},removeEventListener(){},URL,console};
env.window=env;vm.createContext(env);
vm.runInContext(src,env,{timeout:15000});
console.log('Full game startup:',vm.runInContext('job.title+" / "+job.departure+" / "+job.approach',env));
vm.runInContext("ageBand='u6';stage='vehicle';kidVehiclePrompt()",env);
if(!get('modal').html.includes('kidRecommended'))throw Error('kid selection absent');
vm.runInContext("dispatchSelected();$('splash').hidden=true;",env);
callback(1100);
console.log('Full startup, kid selection and first drive render passed.');

vm.runInContext("showCareer('game');drawConstructionComic(c,.45,regions[0],1100);drawConstructionComic(c,1,regions[1],1600);drawWeather(c,1100);",env);
console.log('Career menu and both construction phases render without JavaScript errors (simulated canvas).');

const assert=require('node:assert/strict');const run=x=>vm.runInContext(x,env);
assert.equal(run('GAME_RELEASE.version'),'2.2.24');assert.equal(run('radioTracks.length'),27);assert.equal(run('musicEnabled'),true);
const filmManifest=run('approvedComicFilms');
for(const [key,variants] of Object.entries(filmManifest)){for(const f of variants){assert(fs.existsSync(require('path').join(__dirname,'../public',f.path)));assert(f.seconds>0);}}
const names=new Set(Object.values(filmManifest).flatMap(x=>x.map(f=>f.path)));assert.equal(names.size,51);
assert.equal(run("recoveryFilmKey({home:'k'},'flatbed',false,0)"),'flatbed-load');
assert.equal(run("recoveryFilmKey({home:'s'},'heavy',true,1)"),'heavy-unload');
assert.equal(run("recoveryFilmKey({opening:true},'service',false,2)"),'opening');
assert.equal(run("recoveryFilmKey({specialCargo:'tractor'},'flatbed',false,2)"),'tractor');
assert.equal(run("recoveryFilmKey({},'wheel',false,2,false,true)"),'wheel-sport');
assert.equal(run("recoveryFilmKey({},'heavy',false,2,true)"),null);
run("ageBand='18+';character=7;job={...job,home:'s',type:'flatbed',color:'#788fae',special:null,repair:null};truck=fleet.find(f=>f.id==='flatbed');stage='recover';startProRecovery('Test',4000);");
assert.equal(get('approvedRecoveryVideo').src,'/comic-films/flatbed-load-silver.mp4');
assert.equal(get('approvedRecoveryVideo').hidden,false);assert.equal(get('recoveryMode').hidden,true);
assert(markup.includes('style="display:none!important" aria-hidden="true" class="recoverCanvas"'));
run('pauseRecovery()');assert.equal(get('approvedRecoveryVideo').paused,true);
run('stopApprovedRecoveryFilm()');assert.equal(get('approvedRecoveryVideo').hidden,true);
assert(run("filmMarkup('build','s')").includes('build-silver.mp4'));
assert(run("workshopSceneMarkup('k',0,{id:'elv'})").includes('elv-yellow.mp4'));
console.log('PASS all 51 media references, correct contextual mapping, automatic film start, legacy view hidden, pause and cleanup, workshop and build film markup.');

// Verify the selected-character card and automatic movie dismissal.
run("character=7;stage='recover';startProRecovery('Test',4000)");
assert(get('approvedRecoveryHero').html.includes(run('escapeSuccessName(chars[character].name)')));
assert(!run("filmMarkup('build','s')").includes(' controls'));
assert.equal(typeof get('approvedRecoveryVideo').onended,'function');
get('approvedRecoveryVideo').onended();
assert.equal(get('approvedRecoveryVideo').hidden,true);
assert(run('recElapsed>=loadTime'));
run("character=7;stage='unload';startProRecovery('Test',4000)");
get('approvedRecoveryVideo').onended();
assert(run('recElapsed>=cameraTime+loadTime'));
assert(run('!!unloadBefore'));
assert(markup.includes('id="approvedFilm220"'));
const figure=get('testFilmFigure'),video=get('testFilmVideo');
figure.querySelector=()=>video;figure.dataset={filmSeconds:'7'};
const modal=get('modal');modal.querySelectorAll=()=>[figure];
run('bindApprovedModalFilms()');assert.equal(typeof video.onended,'function');
video.onended();assert.equal(figure.hidden,true);assert.equal(figure.dataset.finished,'yes');
console.log('PASS selected driver, no player controls, film-end transitions for loading and unloading; modal film hides on ended.');

const heroes=run("chars.map((ch,i)=>{character=i;return {name:ch.name,markup:filmHeroMarkup('s'),avatar:ch.legend?legendPortrait:rawCharPic(i)}})");
for(const hero of heroes){assert(hero.markup.includes(hero.name.replaceAll('&','&amp;')));assert(hero.markup.includes('approvedHero'));assert(hero.markup.includes('data-film-base="s"'));}
assert.equal(new Set(heroes.map(h=>h.avatar)).size,heroes.length);
assert.equal(run("filmCrop('crane-load')"),'crane');assert.equal(run("filmCrop('build')"),'build');assert.equal(run("filmCrop('grill')"),'grill');assert.equal(run("filmCrop('flatbed-load')"),'standard');
console.log('PASS all nine selected character identities and distinct avatars, including own player and legend; fixed movie portraits and timelines are cropped.');
