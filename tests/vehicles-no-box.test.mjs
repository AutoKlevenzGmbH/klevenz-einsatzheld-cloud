import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const s=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const range=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
const calls=[];const img={complete:true,naturalWidth:455,naturalHeight:182};const g={drawImage(...a){calls.push(a)}};
const env=vm.createContext({extremeArt:{},g});
vm.runInContext(range('function extremeSprite(','function carSprite('),env);
for(const id of ['flat-yellow','flat-silver','flat-gold','crane-yellow','crane-silver','crane-gold','heavy-top-yellow','heavy-top-silver','service-top-yellow','service-top-silver','pickup-yellow','pickup-silver','carrier-top-truck','carrier-top-trailer','lorry-top','model-sedan-top']){
 env.extremeArt[id]=img;let before=calls.length;assert.equal(vm.runInContext("extremeSprite(g,'"+id+"',0,0,81,31)",env),true);assert.equal(calls.length,before+1);assert.deepEqual(calls.at(-1),[img,0,0,81,31]);
}
assert(!/mesh3D|createMesh3DRenderer|getContext\('webgl'/.test(s));
for(const shadow of ["round(c,-40,-16,81,32","round(g,B+3,T+4,L,H","round(g,-35+3,-14+4,72,29","round(g,-21+3,-11+4,45,24","round(g,-53+3,-17+4,108,37"])assert(!s.includes(shadow),shadow);
assert(s.includes('mapLayout:3'));assert(s.includes('constructionSiteReady'));assert(s.includes('const W=5012,H=5600'));
console.log('PASS all transparent vehicle classes render once with no 3D boxes or rectangular ground shadows; enlarged map and construction protection retained.');
