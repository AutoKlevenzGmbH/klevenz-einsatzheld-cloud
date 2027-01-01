import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const storage=new Map();
for(const edition of ['classic/','comic/','']){
 const source=readFileSync(new URL('../public/'+edition+'game.js',import.meta.url),'utf8');
 const block=source.slice(source.indexOf('const masterOutputs='),source.indexOf('let engineSoundEnabled='));
 const log={dialogue:0,hydraulics:0,unlock:0,buttons:0};
 const env=vm.createContext({introIgnitionActive:false,finishIntroIgnition:()=>{},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},stopDialogue:()=>log.dialogue++,stopHydraulics:()=>log.hydraulics++,unlockGameAudio:()=>log.unlock++,engineButtons:()=>log.buttons++});
 vm.runInContext(block,env);
 function ctx(){return {state:'running',destination:{},createGain(){return {gain:{value:1},connect:dest=>assert.equal(dest,this.destination)};}};}
 const a=ctx(),b=ctx();
 const outA=env.masterOutput(a);
 assert.equal(outA.gain.value,storage.get('ak-master-sound-v1')==='off'?0:1);
 assert.equal(env.masterOutput(a),outA);
 env.setMasterSound(false);assert.equal(outA.gain.value,0);assert.equal(log.dialogue,1);assert.equal(log.hydraulics,1);
 const outB=env.masterOutput(b);assert.equal(outB.gain.value,0);
 env.toggleMasterSound();assert.equal(outA.gain.value,1);assert.equal(outB.gain.value,1);assert.equal(log.unlock,1);
 env.toggleMasterSound();assert.equal(storage.get('ak-master-sound-v1'),'off');assert.equal(outA.gain.value,0);
 assert.equal([...source.matchAll(/\.connect\(\w+\.destination\)/g)].length,1,'only master output connects directly to speakers');
 assert.equal([...source.matchAll(/\.connect\(masterOutput\(/g)].length,edition==='comic/'?11:6);
 assert(source.includes("if(!masterSoundEnabled||portraitBlocked"));
 assert(source.includes("unlockGameAudio();autoFullscreen(e);closeSplash();"));
 assert(source.includes("$('soundToggle').onclick=toggleMasterSound"));
 assert(source.includes("$('splashSound').onclick=toggleMasterSound"));
 assert(source.includes("$('masterSoundMenu').onclick=toggleMasterSound"));
}
console.log('PASS master mute: shared audio paths, immediate mute, new channels muted, shared preference and start controls.');
