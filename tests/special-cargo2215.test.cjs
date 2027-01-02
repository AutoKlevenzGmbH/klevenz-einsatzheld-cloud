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
console.log('Full game startup:',vm.runInContext('job.title+" / "+job.departure+" / "+job.approach',env));
vm.runInContext("ageBand='u6';stage='vehicle';kidVehiclePrompt()",env);
if(!get('modal').html.includes('kidRecommended'))throw Error('kid selection absent');
vm.runInContext("dispatchSelected();$('splash').hidden=true;",env);
callback(1100);
console.log('Full startup, kid selection and first drive render passed.');

vm.runInContext("showCareer('game');drawConstructionComic(c,.45,regions[0],1100);drawConstructionComic(c,1,regions[1],1600);drawWeather(c,1100);",env);
console.log('Career menu and both construction phases render without JavaScript errors (simulated canvas).');
const assert=require('node:assert/strict');
const run=s=>vm.runInContext(s,env);
run("ageBand='18+';score=30;tows=30;character=7;builtRegions=['south','east','hock','heid'];");
assert.equal(run('traffic.filter(v=>v.tractor).length'),3);
assert.equal(run('specialCargoDefinitions.length'),8);
for(const id of run('specialCargoDefinitions.map(d=>d[0])')){
 run(`job=paceJob(specialCargoMission(130,'${id}'),130);stage='vehicle';selected=job.type;truck=fleet.find(f=>f.id===job.type);`);
 assert(run('validJob(job) && !!destinationOfJob(job) && !!locationOf(job)'));
 assert(run('customerModel(job)===job.carModel'));
 run('dispatchSelected();sceneModal();');
 assert(get('modal').html.includes('SONDEREINSATZ'));
 run("stage='recover';drawRecoveryScene(.5);stage='unload';drawRecoveryScene(.5);");
}
run('previewTesting=true;taler=1234;');
const before=local.size;run('save();saveCheckpoint(true)');
assert.equal(local.size,before);
console.log('PASS 8 special cargo assignments, valid destinations, selected equipment, loading/unloading canvas paths, 3 tractors, save isolation.');
