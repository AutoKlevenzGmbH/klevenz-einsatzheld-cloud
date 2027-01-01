import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const s=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const range=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
const calls=[];const gradient={addColorStop(){}};const g=new Proxy({}, {get(o,k){if(k==='createLinearGradient')return ()=>gradient;return o[k]||(()=>{});},set(o,k,v){o[k]=v;return true;}});
const el={getContext:()=>g};const c=vm.createContext({chars:Array.from({length:9},(_,i)=>({name:i===8?'C. Yanbul · Auto Klevenz-Legende':'Fahrer',legend:i===8,need:i===8?250:0})),character:8,score:249,tows:150,legacyHeroAccess:[],legendAnnounced:false,isLittle:()=>false,poly:()=>{},platformBadge:()=>{},
 fleet:['flatbed','crane','heavy','service','wheel'].map(id=>({id,name:id,detail:id})),job:{type:'flatbed',home:'s'},selected:null,g,logo:{},logoRed:{},performance:{now:()=>0},isSilverBase:()=>true,
 round:(...a)=>calls.push(a.at(-1)),rect:()=>{},line:()=>{},circle:()=>{},cabLettering:()=>{},platformBrand:()=>{},drawCar:()=>{},extremeSprite:(g,name)=>{calls.push(name);return false;},openModal:html=>calls.push(html),$:()=>el,dispatchSelected:()=>{}});
vm.runInContext(range('function drawComicHeavyTop','function drawWeather')+range('function goldMetal','function wheelTowGeometry')+range('function drawTruck','const appleMobile=')+range('function heroAvailable','function launchSelectedHero')+range('function goldVehiclePrompt','function kidVehiclePrompt'),c);
assert.equal(vm.runInContext('heroAvailable(8)',c),false);c.score=250;assert.equal(vm.runInContext('heroAvailable(8)',c),true);
for(const type of ['flatbed','crane','heavy','service','wheel']){
 c.job.type=type;calls.length=0;vm.runInContext('goldVehiclePrompt()',c);assert.equal(c.selected,type);assert.ok(calls.some(v=>typeof v==='string'&&v.includes('Automatisch ausgerüstet')));assert.ok(calls.includes(gradient),'gold paint '+type);
 if(type==='flatbed')assert.ok(calls.includes('flat-gold'));
}
assert.ok(s.includes("(i===finalDriver||ch.legend)&&!heroAvailable(i)"));assert.ok(s.includes("!heroAvailable(i)&&ch.legend?'Geheime Legende'"));
assert.ok(s.includes('if(chars[character]?.legend)selected=job.type;'));
assert.ok(s.includes('drawLegendRecoveryPanel(g,q,type)'));
assert.ok(s.includes('legendVictory')&&s.includes('playApplause();bossSay('));
console.log('PASS secret legend unlock, appropriate mission equipment in all vehicle modes, gold coating, celebration');
