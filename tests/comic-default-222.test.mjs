import {readFileSync,existsSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const js=readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const page=readFileSync(new URL('../public/comic/index.html',import.meta.url),'utf8');
const sw=readFileSync(new URL('../public/sw.js',import.meta.url),'utf8');
const piece=(start,end)=>js.slice(js.indexOf(start),js.indexOf(end,js.indexOf(start)+start.length));
test('Large comic default and correct loading / depot illustration for both locations',()=>{
 assert.match(piece('function startProRecovery(', 'function '),/recoveryPresentationMode\s*=\s*'comic'/);
 const assets={};
 for(const key of ['recovery-wheel','recovery-wheel-yard',...['flatbed','crane','heavy'].flatMap(t=>['recovery-cinema-'+t,'recovery-cinema-'+t+'-yard'])]){
  assert.ok(existsSync(new URL('../public/extreme/'+key+'.webp',import.meta.url)),key);assert.ok(sw.includes(key+'.webp'));assets[key]={complete:true,naturalWidth:1200,key};
 }
 const ctx=vm.createContext({extremeArt:assets,stage:'recover',chars:[{}, {legend:true}],character:0,job:{home:'k'},isSilverBase:x=>x==='s'});
 vm.runInContext(piece('function recoveryIllustration(', 'function recoveryPresentation('),ctx);
 for(const type of ['flatbed','crane','heavy','wheel'])for(const stage of ['recover','unload'])for(const base of ['k','s']){
  ctx.stage=stage;ctx.job.home=base;const expected=(type==='wheel'?'recovery-wheel':'recovery-cinema-'+type)+(stage==='unload'?'-yard':'');
  const r=ctx.recoveryIllustration(type,.1);assert.equal(r.art.key,expected);assert.equal(r.row,base==='s'?1:0);assert.equal(r.phase,stage==='unload'?2:0);
 }
 ctx.character=1;assert.equal(ctx.recoveryIllustration('wheel',.5),null);
});
test('Return button is first, one-shot, and unlock screens keep existing continuation',()=>{
 let html='',calls=0;const b={disabled:false};const ctx={openModal:s=>html=s,$:()=>b};
 vm.runInNewContext(piece('function openUnlockModal(', 'function closeModal('),ctx);
 ctx.openUnlockModal('<h2>Unlock</h2>',()=>calls++);
 assert.match(html,/^<div class="unlockReturnBar">/);b.onclick();b.onclick();assert.equal(calls,1);
 for(const name of ['showCareer','showBuildMenu','announceLegend','announceDk','maybeEnterpriseAward','showRegionOpening','completeJob','startRegionConstruction','enterpriseCareer']){
  assert.ok(piece('function '+name+'(', 'function ').includes('openUnlockModal('),name);
 }
 assert.match(piece('function startRegionConstruction(', 'function drawConstructionComic('),/builtRegions.push\(n.id\);save\(\);construction=null;routeAt=0;if\(skipOpening\)onReturn\(\);else showRegionOpening\(n,cb,onReturn\)/);
 assert.match(page,/\.modal \.unlockReturnBar\{[^}]*position:sticky/);
});
