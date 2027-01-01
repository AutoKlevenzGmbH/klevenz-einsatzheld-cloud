import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
function fn(start,end){return src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)+start.length));}
const geometry=fn('function heavyTowGeometry','let heavyTowVisual');
const pose=fn('function heavyRecoveryPose','function drawRecoveryScene');
const env=vm.createContext({Math});vm.runInContext('const clamp01=v=>Math.max(0,Math.min(1,v));function ease(v){v=clamp01(v);return v*v*(3-2*v);}'+geometry+pose,env);
for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const z=vm.runInContext(`heavyTowGeometry(500,500,${a})`,env);
  assert.ok(Math.abs((z.c.x+39*Math.cos(a))-z.pivot.x)<1e-8);
  assert.ok(Math.abs((z.c.y+39*Math.sin(a))-z.pivot.y)<1e-8);
  assert.ok(Math.abs(z.angle-a)<1e-8);
}
const turn=vm.runInContext('heavyTowGeometry(500,500,.7,.25)',env);assert.equal(turn.angle,.25);
assert.ok(Math.abs(turn.c.x+39*Math.cos(turn.angle)-turn.pivot.x)<1e-8);
const a=vm.runInContext('heavyRecoveryPose(0,600,3.1)',env),b=vm.runInContext('heavyRecoveryPose(1,600,3.1)',env);
assert.equal(a.deploy,0);assert.equal(b.deploy,1);assert.equal(b.tip,b.pivot);assert.ok(Math.abs(b.lorryX+39*2.15-b.pivot)<1e-8);assert.equal(a.lorryX,b.lorryX);assert.ok(a.truck>b.truck);assert.equal(b.capture,1);
const lorry=fn('function drawLorryTop','const wrapAngle');assert.ok(!lorry.includes('drawTrafficSprite'));assert.ok(lorry.includes('g.rotate(a)'));
assert.ok(src.includes('top.drawImage(recCV,0,0)'));assert.ok(src.includes('g.drawImage(recoveryHeavyTop,0,0,900,450'));assert.ok(src.includes('SEITENANSICHT · HUBBRILLE'));
console.log('PASS orthographic lorry, articulation geometry, exact front axle alignment and separate overhead/side recovery views.');
