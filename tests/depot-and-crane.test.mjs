import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const range=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
const c=vm.createContext({});
vm.runInContext(range('const W=','const fleet='),c);
const sites=vm.runInContext('Object.values(depots)',c);
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
assert.ok(d(sites[0],sites[1])>=800);
for(let i=0;i<sites.length;i++)for(let j=i+1;j<sites.length;j++)assert.ok(d(sites[i],sites[j])>=500);
for(const site of sites)assert.ok(vm.runInContext('adj["'+site.id+'"].length>=2',c));
const calls=[];const img={complete:true,naturalWidth:768,naturalHeight:1152};const g={drawImage(...args){calls.push(args);}};
const art=vm.createContext({extremeArt:{'crane-atlas':img},g});
vm.runInContext(range('function extremeSprite','function carSprite'),art);
vm.runInContext(range('function drawCraneSprite','function drawDetailedTruck'),art);
for(const [silver,legend,row] of [[false,false,0],[true,false,1],[true,true,2]]){
 assert.equal(vm.runInContext('drawCraneSprite(g,'+silver+','+legend+',0,0,81,31)',art),true);
 assert.equal(calls.at(-1)[2],row*384);assert.equal(calls.at(-1)[4],384);
}
for(const [id,silver,legend] of [['crane-yellow',false,false],['crane-silver',true,false],['crane-gold',true,true]]){
 const sprite={complete:true,naturalWidth:128,naturalHeight:64};art.extremeArt[id]=sprite;
 assert.equal(vm.runInContext('drawCraneSprite(g,'+silver+','+legend+',0,0,81,31)',art),true);
 assert.equal(calls.at(-1)[0],sprite);assert.equal(calls.at(-1).length,5);
 assert.ok(fs.existsSync(new URL('../public/extreme/'+id+'.webp',import.meta.url)));
}
assert.ok(s.includes("type==='crane'&&drawCraneSprite(g,silver,legend"));
assert.ok(s.includes('mapLayout:2'));assert.ok(s.includes('revisedMapPosition(a.position)'));
assert.ok(fs.existsSync(new URL('../public/extreme/crane-atlas.webp',import.meta.url)));
console.log('PASS all six separated depots, connected driveways, map migration, correct yellow/silver/gold crane sprite rows.');
