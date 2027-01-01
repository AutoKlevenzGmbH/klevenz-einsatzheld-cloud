import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const js=readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const page=readFileSync(new URL('../public/comic/index.html',import.meta.url),'utf8');
const block=js.slice(js.indexOf('let audioWakePending=false,'),js.indexOf('bindRadioUI();',js.indexOf('let audioWakePending=false,')));
function make({radio=true,allowAfter=3}={}){
 let time=1000,attempt=0,gestures=0,workStops=0,mediaAttempts=0;
 const els={audioWakeResume:{hidden:true},splash:{hidden:true}},events={};
 const c={state:'running',resume(){attempt++;if(attempt>=allowAfter)this.state='running';return Promise.resolve();}};
 const r={paused:false,currentTime:47,pause(){this.paused=true;}};
 const b={paused:radio,currentTime:12,pause(){this.paused=true;}};
 const env={document:{hidden:false,addEventListener:(k,v)=>events[k]=v},window:{addEventListener:(k,v)=>events[k]=v},performance:{now:()=>time},$:k=>els[k],
  masterSoundEnabled:true,portraitBlocked:false,rotationPaused:false,rotationExit:false,musicEnabled:radio,musicContext:c,backgroundContext:c,engineSoundEnabled:true,engineContext:c,dialogueContext:c,hydraulicContext:c,dialogueEnabled:true,dialogueUnlocked:true,
  radioStarted:radio,radioPlayer:r,radioBlocked:false,radioHadPermission:radio,radioPending:false,radioPlayTicket:0,radioVolumeTarget:0,
  backgroundAllowed:!radio,backgroundPlayer:b,backgroundBlocked:false,backgroundPending:false,backgroundPlayTicket:0,backgroundTarget:0,engineSource:{},
  setMusicGain:()=>{},pauseBackground:()=>b.pause(),stopHydraulics:()=>workStops++,resumeGameContext:k=>k.resume(),flushDialogue:()=>{},saveRadio:()=>{},activateEngine:()=>{},unlockDialogue:()=>{},backgroundCanPlay:()=>!env.musicEnabled&&env.masterSoundEnabled&&!env.document.hidden,
  activateMusic:gesture=>{mediaAttempts++;if(gesture)gestures++;if(c.state==='running'||gesture){r.paused=false;env.radioBlocked=false;}else env.radioBlocked=true;},
  syncBackground:gesture=>{mediaAttempts++;if(gesture)gestures++;if(c.state==='running'||gesture){b.paused=false;env.backgroundBlocked=false;}else env.backgroundBlocked=true;}
 };
 vm.createContext(env);vm.runInContext(block,env);
 return {env,r,b,c,els,events,advance:n=>{time+=n;env.monitorAudioWake(time)},get attempts(){return attempt},get mediaAttempts(){return mediaAttempts},get workStops(){return workStops},get gestures(){return gestures},pending:()=>vm.runInContext('audioWakePending',env)};
}
test('iOS resumes after delayed context release; same track, same position; no extra touch required',()=>{
 const x=make();
 x.env.document.hidden=true;x.events.visibilitychange();assert(x.r.paused);assert.equal(x.workStops,1);
 x.c.state='interrupted';x.env.document.hidden=false;x.events.visibilitychange();assert(x.pending());assert.equal(x.attempts,1);
 x.advance(300);assert(x.pending());x.advance(600);assert(!x.pending());assert(!x.r.paused);assert.equal(x.r.currentTime,47);assert.equal(x.attempts,3);assert(x.els.audioWakeResume.hidden);assert(x.b.paused);
});
test('blocked Safari exposes explicit button and preserves mute / radio settings',()=>{
 const x=make({allowAfter:999});x.env.document.hidden=true;x.events.visibilitychange();x.c.state='interrupted';x.env.document.hidden=false;x.events.pageshow();
 for(const ms of [300,600,1000,1500,2000,3000])x.advance(ms);
 assert.equal(x.attempts,5);assert(!x.els.audioWakeResume.hidden);assert(x.pending());assert(x.r.paused);
 x.c.state='running';x.els.audioWakeResume.onclick();assert(!x.pending());assert(!x.r.paused);assert.equal(x.r.currentTime,47);assert.equal(x.gestures,1);
 x.env.masterSoundEnabled=false;x.env.document.hidden=true;x.events.visibilitychange();x.env.document.hidden=false;x.events.focus();x.advance(10000);assert(x.r.paused);assert(x.els.audioWakeResume.hidden);assert.equal(x.env.musicEnabled,true);
});
test('radio-off resumes only the quiet background, including a late WebKit interruption',()=>{
 const x=make({radio:false,allowAfter:1});x.env.document.hidden=true;x.events.visibilitychange();x.env.document.hidden=false;x.events.visibilitychange();
 assert(!x.pending());assert(x.r.paused);assert(!x.b.paused);assert.equal(x.b.currentTime,12);
 x.c.state='interrupted';x.advance(500);assert.equal(x.c.state,'running');assert(!x.pending());assert(x.r.paused);assert.equal(x.b.currentTime,12);
});
test('new button is hidden normally, has 44px target and no changes to original data',()=>{
 assert.match(page,/<button id="audioWakeResume" type="button" hidden/);
 assert.match(page,/#audioWakeResume\{[^}]*min-height:44px/);
 assert.match(js,/monitorAudioWake\(time\)/);
 assert.match(js,/\+\+radioPlayTicket;radioPending=false/);
});
