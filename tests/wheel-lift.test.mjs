import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const range=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+a.length));
const c=vm.createContext({Math});
vm.runInContext('function ease(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}'+range('function wheelTowGeometry','let wheelTowVisual')+range('function wheelRecoveryPose','function drawWheelLiftSide'),c);
for(const [a,b] of [[0,0],[.5,.1],[1,.5],[-1,-1.7],[Math.PI,Math.PI-.3]]){
 const z=vm.runInContext(`wheelTowGeometry(500,500,${a},${b})`,c);
 assert.ok(Math.abs(z.c.x+13*Math.cos(b)-z.pivot.x)<1e-8);
 assert.ok(Math.abs(z.c.y+13*Math.sin(b)-z.pivot.y)<1e-8);
 assert.ok(Math.abs(Math.hypot(z.pivot.x-z.rear.x,z.pivot.y-z.rear.y)-15)<1e-8);
}
const start=vm.runInContext('wheelRecoveryPose(0,600,3.1)',c),end=vm.runInContext('wheelRecoveryPose(1,600,3.1)',c);
assert.equal(start.deploy,0);assert.equal(start.lift,0);assert.equal(end.deploy,1);assert.equal(end.lift,1);
assert.ok(Math.abs(end.carX+13*2.4-end.pivot)<1e-9);
assert.ok(src.includes("scene==='park'?'wheel'"));assert.ok(src.includes("if(j.scene==='park'){const p=parkingScene(j)"));
assert.ok(src.includes("wheel:{load:")&&src.includes("'Hubbrille ausfahren'"));
assert.ok(src.includes("if(type==='wheel')drawWheelRecoveryPanel"));
assert.ok(src.includes("stage==='unload'?'recovery-wheel-yard':'recovery-wheel'"));
let sw=fs.readFileSync(new URL('../public/sw.js',import.meta.url),'utf8');for(const m of sw.matchAll(/'\/extreme\/([^']+)'/g))assert.ok(fs.existsSync(new URL('../public/extreme/'+m[1],import.meta.url)),m[1]);
console.log('PASS Pkw axle alignment, lift pose, illegal-parking mission mapping, wheel hydraulic audio and cache assets.');
