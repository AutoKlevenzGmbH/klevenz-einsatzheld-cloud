import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
for(const edition of ['classic','comic']){
const html=readFileSync(new URL('../public/'+edition+'/index.html',import.meta.url),'utf8');
const code=html.match(/<script>\s*\(function\(\)\{\s*var root=document.documentElement[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g,'');
const w=new EventTarget(),d=new EventTarget(),vv=new EventTarget(),vars=new Map();let queue=[],changes=0;
d.documentElement={style:{setProperty:(k,v)=>vars.set(k,v)}};
Object.assign(w,{innerWidth:844,innerHeight:390,visualViewport:vv});
Object.assign(vv,{width:844,height:390,offsetLeft:0,offsetTop:0,scale:1});
w.addEventListener('ak-viewport-change',()=>changes++);
vm.runInNewContext(code,{window:w,document:d,visualViewport:vv,Event,Math,requestAnimationFrame:f=>queue.push(f),setTimeout:f=>queue.push(f)});
const flush=()=>{while(queue.length)queue.shift()();};
assert.equal(vars.get('--ak-vh'),'390px');
vv.height=290;vv.dispatchEvent(new Event('resize'));flush();assert.equal(vars.get('--ak-vh'),'290px');
vv.offsetTop=23;vv.dispatchEvent(new Event('scroll'));flush();assert.equal(vars.get('--ak-vy'),'23px');
vv.scale=1.5;vv.width=563;vv.height=190;vv.dispatchEvent(new Event('resize'));flush();assert.equal(vars.get('--ak-vh'),'390px');assert.equal(vars.get('--ak-vy'),'0px');
vv.scale=1;vv.width=390;vv.height=844;vv.offsetTop=0;w.dispatchEvent(new Event('orientationchange'));flush();assert.equal(vars.get('--ak-vw'),'390px');assert.equal(vars.get('--ak-vh'),'844px');
w.dispatchEvent(new Event('pageshow'));flush();assert.equal(changes,5);
assert(html.includes('black-translucent')&&html.includes('safe-area-inset-bottom')&&html.includes('pointer:coarse')&&html.includes('font-size:16px'));
console.log('PASS viewport updates: toolbar, keyboard/panning, pinch guard, rotation, unchanged size; safe area and Apple metadata.');

}
