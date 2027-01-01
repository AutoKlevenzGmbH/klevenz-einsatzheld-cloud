import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const s=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const range=(start,end)=>s.slice(s.indexOf(start),s.indexOf(end,s.indexOf(start)+start.length));
const c=vm.createContext({});vm.runInContext('function ease(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}'+range('function recoveryAxlePose(','function visibleHubbrille('),c);
for(const [mount,w,rear,front,initial,lift,travel] of [[490,118*2.35,.17,.80,245,30,115],[435,355,.285,.805,295,31,87],[435,355,.26,.85,295,31,87]]){
 for(let q=0;q<1.01;q+=.01){
  const p=vm.runInContext(`recoveryAxlePose(${q},${mount},${w},${rear},${front},${initial},${lift},${travel})`,c);
  assert(Math.abs(p.rearX+p.base*Math.cos(p.angle)-p.frontX)<1e-8);
  assert(Math.abs(p.base*Math.sin(p.angle)+p.lift)<1e-8);
  if(q>.58)assert(Math.abs(p.frontX-p.pivot)<1e-8);
  assert(p.rearX-rear*w>=-10);assert.equal(p.frontX,initial);if(p.lift>0)assert.equal(p.capture,1);if(p.capture>0)assert(Math.abs(p.frontX-p.pivot)<1e-8);
 }
}
assert(s.includes("recoveryPresentationMode==='comic'"));assert(s.includes('visibleHubbrille(g,p.mountX,ground,p,accent,true,true)'));assert(s.includes('visibleHubbrille(g,p.mountX,ground,p,accent,false,true)'));
console.log('PASS 300+ exact axle/pivot/tilt samples; both recovery display modes.');
