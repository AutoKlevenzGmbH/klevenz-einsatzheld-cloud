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

const run=x=>vm.runInContext(x,env);
run(`
roadInfo=()=>({clearance:0,limit:100});pointOpen=()=>true;roadworkCollision=()=>false;near=()=>2500;sideDue=()=>false;traffic=[];character=7;ageBand='18+';bossSent=true;
function testSpeed(id,{loaded=false,joy=false,weather='sunny',motor=false,tuned=false,kid=false,legend=false,base='k'}={}){
 truck=fleet.find(f=>f.id===id);stage=loaded?'return':'drive';ageBand=kid?'u6':'18+';character=legend?8:7;job={...job,weather,home:base,loaded:loaded?8:0};bought=motor?['motor']:[];if(tuned)bought.push(tuningPartKey(id,'engine'),tuningActiveKey(id,'engine'));
 player={x:1000,y:1000,a:0,vx:0,vy:0};signedSpeed=0;keys=joy?{}:{ArrowUp:true};touch=joy?{joy:{x:1,y:0,mag:1}}:{};bossSent=true;let speeds=[];let elapsed=0;
 for(let i=0;i<600;i++){proDrive(1/60,i*1000/60);speeds.push(Math.abs(signedSpeed)*.31);player.x=1000;player.y=1000}
 const max=Math.max(...speeds);return {max:Math.round(max),t90:Math.round(speeds.findIndex(s=>s>=max*.90)/60*10)/10};
}
`);
const rows=run(`fleet.map(f=>({type:f.id,keyboard:testSpeed(f.id),keyboardLoaded:testSpeed(f.id,{loaded:true}),joystick:testSpeed(f.id,{joy:true}),joystickLoaded:testSpeed(f.id,{joy:true,loaded:true}),upgrade:testSpeed(f.id,{motor:true,tuned:true,joy:true}),snow:testSpeed(f.id,{weather:'snow',joy:true}),kid:testSpeed(f.id,{kid:true,joy:true}),silver:testSpeed(f.id,{base:'s',joy:true}),legend:testSpeed(f.id,{legend:true,joy:true})}))`);
const assert=require('node:assert/strict');
const expected={service:[85,85,34],flatbed:[75,60,30],wheel:[80,55,27],crane:[70,55,26],heavy:[65,45,22],carrier:[65,45,19]};
for(const r of rows){
 const [oldEmpty,oldLoaded,kid]=expected[r.type],empty=oldEmpty*.95,loaded=oldLoaded*.95;
 assert.equal(r.keyboard.max,Math.round(empty));assert.equal(r.joystick.max,Math.round(empty));assert.equal(r.keyboardLoaded.max,Math.round(loaded));assert.equal(r.joystickLoaded.max,Math.round(loaded));assert.equal(r.silver.max,Math.round(empty));
 assert.equal(r.snow.max,Math.round(empty*.8));assert.equal(r.kid.max,kid);assert(Math.abs(r.legend.max-empty*1.05)<=1);
 assert(r.upgrade.max>empty&&r.upgrade.max<=Math.ceil(empty*1.12));assert(r.upgrade.t90<r.joystick.t90);
}
assert(rows.find(r=>r.type==='service').joystick.t90<rows.find(r=>r.type==='heavy').joystick.t90);
assert(rows.find(r=>r.type==='heavy').joystick.t90<rows.find(r=>r.type==='carrier').joystick.t90);
const extras=run(`
 fleet.map(f=>{character=7;ageBand='18+';bought=[];job.weather='rain';const wet=driveSetup(f,false,true,100).cap*DRIVE_KMH;job.weather='sunny';
 const yard=driveSetup(f,false,true,15).cap*DRIVE_KMH,offroad=driveSetup(f,false,false,70).cap*DRIVE_KMH;
 const a=driveSetup(f,false,true,100),b=driveSetup(f,true,true,100);
 return {id:f.id,wet,yard,offroad,curve:a.curve*DRIVE_KMH,loadedCurve:b.curve*DRIVE_KMH};
 })
`);
for(const e of extras){assert(Math.abs(e.wet-expected[e.id][0]*.95*.9)<1e-8);assert.equal(e.yard,16.5);assert(Math.abs(e.offroad-expected[e.id][0]*.95*.52)<1e-8);assert(e.loadedCurve<=e.curve);}
const actualCurve=run(`
 fleet.filter(f=>f.id!=='service').map(f=>{
 truck=f;character=7;ageBand='18+';bought=[];job.weather='sunny';stage='return';player={x:1000,y:1000,a:0,vx:0,vy:0};
 signedSpeed=driveSetup(f,true,true,100).cap;keys={ArrowUp:true,ArrowRight:true};touch={};bossSent=true;
 for(let i=0;i<100;i++){proDrive(1/60,i*1000/60);player.x=1000;player.y=1000}
 return {id:f.id,speed:signedSpeed*DRIVE_KMH,cap:driveSetup(f,true,true,100).curve*DRIVE_KMH};
 })
`);
for(const e of actualCurve)assert(Math.abs(e.speed-e.cap)<1e-8);
const npc=run(`(()=>{job.weather='sunny';const pos={x:-10000,y:-10000};const base={e:{type:'B3'},wanted:108};return [
 trafficTargetSpeed({...base,tractor:true,wanted:35},pos),
 trafficTargetSpeed({...base,truck:true},pos),
 trafficTargetSpeed({...base,van:true},pos),
 trafficTargetSpeed(base,pos),
 trafficTargetSpeed({...base,e:{type:'A5'}},pos)
 ].map(v=>Math.round(v*DRIVE_KMH))})()`);
assert(npc.every((v,i)=>!i||v>npc[i-1]));
for(const a of ['6-12','13-17']){const c=run(`(()=>{ageBand='${a}';character=7;bought=[];job.weather='sunny';return [driveSetup(fleet.find(f=>f.id==='service'),false,true,100).cap*DRIVE_KMH,driveSetup(fleet.find(f=>f.id==='service'),false,true,15).cap*DRIVE_KMH]})()`);assert.equal(c[0],85);assert.equal(c[1],15);}
console.log('PASS all six, identical keyboard/joystick, both sites, loaded, tuning, gold, snow/rain, age mode, yard, off-road, loaded curves, differentiated NPC speeds',npc);

