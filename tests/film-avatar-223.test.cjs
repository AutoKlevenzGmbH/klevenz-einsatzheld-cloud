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

const assert=require('node:assert/strict'),run=x=>vm.runInContext(x,env);
const calls=[];gfx.drawImage=(img,...args)=>calls.push({src:img.src,args});
run("for(const im of filmActorImgs.values()){im.complete=true;im.naturalWidth=120}");
const video=get('testActorVideo');video.parentElement=get('testActorContainer');video.hidden=false;video.ended=false;video.readyState=3;
for(let i=0;i<9;i++){
 video.src='/comic-films/flatbed-load-yellow.mp4';video.currentTime=2;
 run("character="+i+";attachFilmActor($('testActorVideo'),'k',$('testActorVideo').src)");
 calls.length=0;callback(2000);assert.equal(video.akActor.id,i);
 if(i!==2)assert(calls.some(c=>c.src==='/film-avatars/head-'+i+'.webp'));
 else assert.equal(calls.length,0); // Approved Tempel original face is the chosen one.
 run("stopFilmActor($('testActorVideo'))");assert.equal(video.akActor,null);
}
for(const v of ['yellow','silver'])for(const [key,t] of [['crane-load',2],['crane-unload',2],['flatbed-load',2],['flatbed-unload',2],['wheel-load',2],['wheel-unload',2],['wheel-sport',2],['heavy-load',2],['heavy-unload',2],['jump-a',3],['jump-b',3],['jump-c',3],['tyre',3],['opening',9],['lostkey',2],['ecu',2],['dpf',2],['lock',2],['elv',2],['return',35],['multi',9],['tractor',5],['carrier',7]]){
 const k=key+'-'+v,track=run("filmActorTrack('"+k+"',"+t+")");assert(track,k);assert(track[2]>0&&track[3]>0,k);
 video.src='/comic-films/'+k+'.mp4';video.currentTime=t;run("character=4;attachFilmActor($('testActorVideo'),'"+(v==='silver'?'s':'k')+"',$('testActorVideo').src)");calls.length=0;callback(4000);assert(calls.some(c=>c.src==='/film-avatars/head-4.webp'),k);run("stopFilmActor($('testActorVideo'))");
}
run("ageBand='6-12';showQuickQuiz(()=>{})");assert(get('modal').html.includes('data-compact-quiz'));assert(get('modal').html.includes('compactAnswers'));assert.equal((get('modal').html.match(/id="quickAnswer/g)||[]).length,3);
run("ageBand='u6';showQuickQuiz(()=>{})");assert(get('modal').html.includes('factConfirm'));assert(!get('modal').html.includes('quickAnswer'));
assert(markup.includes('.compactQuizModal .compactAnswers{grid-template-columns:repeat(3,minmax(0,1fr))'));
console.log('PASS selected action-layer image for 8 selectable replacements + original Tempel, 46 motion tracks in both liveries, child and standard quiz markup');
