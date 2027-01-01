import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const s=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const models=['compact','sedan','estate','suv','coupe','van','oldtimer','sport','electric'];
const calls=[];
const g={save(){},restore(){},translate(){},rotate(){},scale(){}};
const ctx=vm.createContext({job:{carModel:'compact',color:'#9c3739'},stage:'recover',customerModel:j=>j.carModel,
  sideCar:(...args)=>calls.push(args),extremeArt:{'lorry-side':{naturalWidth:300,naturalHeight:130},'build-camper-side':{naturalWidth:300,naturalHeight:130}},
  extremeSprite:(g,key)=>{calls.push(key);return true;},paintedRollingWheels(){}});
vm.runInContext(s.slice(s.indexOf('function matchedComicPhase('),s.indexOf('function matchedComicFrame(')),ctx);
for(const type of ['flatbed','crane','wheel'])for(const model of models){
  ctx.job.carModel=model;ctx.matchedComicVehicle(g,type,100,100,220,0);
  assert.equal(calls.pop()[6],model);
}
ctx.matchedComicVehicle(g,'heavy',100,100,300,0);assert.equal(calls.pop(),'lorry-side');
ctx.job.special='Wohnmobilbergung';ctx.matchedComicVehicle(g,'heavy',100,100,300,0);assert.equal(calls.pop(),'build-camper-side');
for(const type of ['flatbed','crane','wheel','heavy'])for(const q of [.1,.55,.95]){
  ctx.stage='recover';const phase=ctx.matchedComicPhase(type,q);
  ctx.stage='unload';assert.equal(ctx.matchedComicPhase(type,1-q),phase);
}
const p=s.slice(s.indexOf('function recoveryPresentation('),s.indexOf('function drawComicRecovery('));
assert(p.includes('matchedComicFrame(type,q)'));assert(p.includes('showComic?side:top'));
assert(p.includes('drawFullEmployee(g,605,357,146'));
console.log('PASS 27 matched customer-model combinations, lorry/camper selection, reverse pose phases, preserved comic/live split.');
