import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const c=vm.createContext({chars:Array.from({length:9},()=>({need:0}))});
vm.runInContext(src.slice(src.indexOf('const driverMilestones='),src.indexOf('let finalDriver=')),c);
for(let last=0;last<7;last++){
 const order=Array.from(vm.runInContext('driverOrderFor('+last+')',c));
 assert.equal(order[6],last);
 assert.equal(new Set(order).size,7);
 vm.runInContext('assignDriverMilestones('+last+')',c);
 assert.deepEqual(order.map(i=>c.chars[i].need),[20,40,60,80,100,125,150]);
 assert.equal(c.chars.slice(0,7).filter(x=>x.need<=19).length,0);
 assert.equal(c.chars.slice(0,7).filter(x=>x.need<=20).length,1);
}
assert.ok(src.includes('progressionVersion:2,finalDriver,legacyHeroAccess'));
assert.ok(src.includes('finalDriver=Math.floor(Math.random()*7);assignDriverMilestones(finalDriver)'));
assert.ok(src.includes('legacyHeroAccess.includes(i)'));
console.log('PASS randomized final employee, milestones, persistence, legacy access');
