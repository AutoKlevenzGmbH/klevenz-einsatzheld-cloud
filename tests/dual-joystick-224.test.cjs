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

const assert=require('node:assert/strict');
run(`
roadInfo=()=>({clearance:0,limit:100});pointOpen=()=>true;roadworkCollision=()=>false;near=()=>2500;sideDue=()=>false;traffic=[];character=7;ageBand='18+';bossSent=true;
function initDual(id='service',loaded=false,kid=false){
 truck=fleet.find(f=>f.id===id);stage=loaded?'return':'drive';ageBand=kid?'u6':'18+';job={...job,weather:'sunny',home:'k',loaded:loaded?8:0};bought=[];player={x:1000,y:1000,a:0,vx:0,vy:0};signedSpeed=0;keys={};touch={dualActive:true,steerAxis:0,driveAxis:0,steerHeld:true,driveHeld:true};
}
function ticks(n){for(let i=0;i<n;i++){proDrive(1/60,i*1000/60);player.x=1000;player.y=1000;}return signedSpeed;}
`);
for(const id of run('fleet.map(f=>f.id)')){
 for(const loaded of [false,true])for(const kid of [false,true]){
  const values=run(`initDual('${id}',${loaded},${kid});touch.driveAxis=1;(()=>{const full=ticks(600);touch.driveAxis=.5;const half=ticks(600);return [full,half]})()`);
  assert.ok(values[0]>0);assert.ok(Math.abs(values[0]/2-values[1])<.01);
 }
}
run('initDual();touch.driveAxis=1;ticks(60);touch.steerAxis=1;ticks(60)');
assert.ok(run('player.a')>0);
assert.ok(run('signedSpeed')>0);
run('releaseStick("steer")');
assert.equal(run('touch.steerAxis'),0);assert.equal(run('touch.driveAxis'),1);
run('touch.steerAxis=-1;touch.steerHeld=true;releaseStick("drive");ticks(120)');
assert.equal(run('signedSpeed'),0);assert.equal(run('touch.steerAxis'),-1);
run('touch.driveAxis=-1;touch.driveHeld=true;ticks(120)');
assert.equal(run('signedSpeed'),-48);
run('resetJoystick(true);ticks(120)');
assert.equal(run('signedSpeed'),0);assert.equal(run('touch.steerAxis'),0);
run('initDual();stickAxis("steer",{clientX:692,clientY:300});stickAxis("drive",{clientX:500,clientY:108})');
assert.equal(run('touch.steerAxis'),1);assert.equal(run('touch.driveAxis'),1);
assert.ok(markup.includes('id="steerJoystick"')&&markup.includes('id="joystick"'));
console.log('PASS dual analog axes, simultaneous operation, independent release, braking, reverse, all six vehicles, age modes, loaded/empty.');
