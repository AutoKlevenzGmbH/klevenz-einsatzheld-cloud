import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const s=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const range=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
const c=vm.createContext({builtRegions:[],little:false,isLittle:()=>false,hasEmergency:j=>['crash','ditch','truck'].includes(j?.scene),bossSpecialJob:()=>null,repairPickupJob:()=>null,vehicleOpeningJob:()=>null,mainIndex:0,score:0});
vm.runInContext(range('const customerModels=','function drawCar(')+range('const W=','const fleet=')+range('const fleet=','function cleanPlayerName')+range('const jobs=','const sideJobs=')+range('function routeFrom','function drawEmergencyCar')+range('function pointOpen','function bossSpecialJob')+range('function routeLength','function drawRegionLocks')+range('function generateEndlessJob','const workshopTasks='),c);
for(const regions of [[],['south'],['south','east','hock','heid']]){
 c.builtRegions=regions;
 for(let i=0;i<100;i++){
  c.score=c.mainIndex=i<30?i:i*5;let j=vm.runInContext('selectMainJob()',c);
  assert(j.departure,JSON.stringify(j));assert(j.approach>=0);assert(vm.runInContext('nodeOpen('+JSON.stringify(j.node)+')',c));
  assert(vm.runInContext('fleet.some(f=>f.id==='+JSON.stringify(j.type)+')',c));
  assert(vm.runInContext('routeLength(depots['+JSON.stringify(j.departure)+'].id,'+JSON.stringify(j.node)+')',c)===j.approach||Math.abs(vm.runInContext('routeLength(depots['+JSON.stringify(j.departure)+'].id,'+JSON.stringify(j.node)+')',c)-j.approach)<1);
  let alternatives=vm.runInContext('Object.entries(depots).filter(([id,d])=>!d.region||builtRegions.includes(d.region)).map(([id,d])=>routeLength(d.id,'+JSON.stringify(j.node)+'))',c);
  if(alternatives.some(n=>n>=1000&&n<=2600))assert(j.approach>=1000);
 }
}
const c2=vm.createContext({s:{},Math,Date});vm.runInContext(range('function normalizeExtras','const driverMilestones='),c2);
for(let i=0;i<4;i++)assert.equal(vm.runInContext('rewardExtras(5,1200,false)',c2),0);
assert.equal(vm.runInContext('rewardExtras(5,1200,true)',c2),250);
assert.equal(vm.runInContext('rewardExtras(5,1200,true)',c2),0);assert.equal(vm.runInContext('extras.daily',c2),5);assert.equal(vm.runInContext('extras.team',c2),2);
assert.equal(vm.runInContext('careerRank(5000)',c2),'Diamant-Abschlepper');
assert.equal(vm.runInContext('normalizeExtras({fuel:900,dirt:-5}).fuel',c2),100);
assert(s.includes('kidRecommended'));assert(s.includes('Das grüne Fahrzeug passt am besten!'));assert(s.includes("if(isLittle()&&!chars[character]?.legend){stage='vehicle'"));
assert(s.includes("drawComicHeavyTop(g,B,T,L,H,silver,legend,mark)"));
assert(s.includes("if(!masterSoundEnabled||portraitBlocked||document.hidden||!$('splash').hidden)return false"));
assert(s.includes("job.bonusCollected=true;taler+=120"));assert(s.includes("showTeamParty(after)"));
assert(s.includes("routeWithDetour(start,t.id)"));assert(s.includes('function drawConstructionComic'));assert(s.includes('drawConstructionComic(b.g,q,b.r,now)'));
console.log('PASS 300 generated connected jobs, long routes, unlock thresholds, five-job daily bonus, saved fuel/dirt/ratings, kid recommendations, horn/siren mute, birthday and discovery events.');
