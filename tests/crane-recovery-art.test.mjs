import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const s=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const sw=fs.readFileSync(new URL('../public/sw.js',import.meta.url),'utf8');
for(const id of ['crane-boom','crane-jib','crane-base','crane-foot']){
 assert(fs.statSync(new URL('../public/extreme/'+id+'.webp',import.meta.url)).size>5000);
 assert(sw.includes('/extreme/'+id+'.webp'));
 assert(s.includes("'"+id+"'"));
}
const c=vm.createContext({ease:v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}});
vm.runInContext(s.slice(s.indexOf('function craneRecoveryPose('),s.indexOf('function cranePart(')),c);
const poses=Array.from({length:101},(_,i)=>vm.runInContext('craneRecoveryPose('+i/100+')',c));
assert.equal(poses[0].move,0);assert.equal(poses[100].move,1);assert.equal(poses[0].lift,0);assert.equal(poses[100].lift,0);
assert.equal(poses[50].lift,1);assert.equal(poses[50].spread,1);
assert(poses.every((p,i)=>i===0||p.move>=poses[i-1].move));
assert(s.includes('drawCraneRecoveryOverhead(g,stageQ,x,y,scale,color)'));
assert(s.includes("const p=craneRecoveryPose(q),legend="));
console.log('PASS detailed articulated crane sprites, cache, shared phase geometry and reverse unloading');
