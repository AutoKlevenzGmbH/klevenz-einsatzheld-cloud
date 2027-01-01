import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
const s=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const range=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
const c=vm.createContext({});
vm.runInContext(range('const W=','const fleet='),c);
const sites=vm.runInContext('Object.values(depots)',c);
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
assert.ok(d(sites[0],sites[1])>=1000);
for(let i=0;i<sites.length;i++)for(let j=i+1;j<sites.length;j++)assert.ok(d(sites[i],sites[j])>=500);
assert.ok(vm.runInContext('nodes.kronau[1]-nodes.stleon[1]>800 && nodes.a5k[0]<nodes.kronau[0] && nodes.waghaeusel[0]<nodes.kronau[0] && nodes.mingolsheim[0]>nodes.kronau[0] && nodes.bruchsal[1]>nodes.kronau[1] && nodes.heidelberg[1]<nodes.stleon[1] && W>5000 && H>=5500',c));
for(const site of sites){assert.equal(vm.runInContext('endpoints.filter(e=>e.type!=="Hofzufahrt"&&segmentHitsDepot(e.A,e.B,depots[Object.keys(depots).find(k=>depots[k].id==="'+site.id+'")].x,depots[Object.keys(depots).find(k=>depots[k].id==="'+site.id+'")].y,depots[Object.keys(depots).find(k=>depots[k].id==="'+site.id+'")].rot,({A5:58,A6:58,B3:46,Kreisel:24,Ortsstraße:29}[e.type]||38)+12)).length',c),0,site.id);}
for(const site of sites)assert.ok(vm.runInContext('adj["'+site.id+'"].length>=2',c));
const calls=[];const img={complete:true,naturalWidth:768,naturalHeight:1152};const g={drawImage(...args){calls.push(args);}};
const art=vm.createContext({extremeArt:{'crane-atlas':img},g,cameraContexts:new WeakSet()});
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
assert.ok(s.includes('mapLayout:3'));assert.ok(s.includes('relocate(a.position)'));
assert.ok(fs.existsSync(new URL('../public/extreme/crane-atlas.webp',import.meta.url)));
console.log('PASS all six separated depots, connected driveways, map migration, correct yellow/silver/gold crane sprite rows.');
