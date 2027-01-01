const vm=require('vm'),fs=require('fs');
const src=fs.readFileSync(require('path').join(__dirname,'../public/comic/game.js'),'utf8');
const markup=fs.readFileSync(require('path').join(__dirname,'../public/comic/index.html'),'utf8');
const nodes=new Map();
const gradient={addColorStop(){}};
const gfx=new Proxy({}, {get(o,k){if(k in o)return o[k];if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;if(k==='measureText')return ()=>({width:50});if(k==='getImageData')return ()=>({data:new Uint8ClampedArray(16)});return ()=>{};},set(o,k,v){o[k]=v;return true;}});
class Node{constructor(id){this.id=id;this.width=900;this.height=450;this.clientWidth=1000;this.clientHeight=600;this.offsetWidth=1000;this.offsetHeight=600;this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.style={setProperty(){}};this.hidden=id==='splash'?false:true;this.dataset={};}getContext(){return gfx;}getBoundingClientRect(){return {width:1000,height:600,x:0,y:0,left:0,top:0};}querySelector(q){return get(q);}querySelectorAll(){return [];}setAttribute(){}addEventListener(){}appendChild(){}insertBefore(){}remove(){}focus(){}closest(){return null;}matches(){return false;}set innerHTML(x){this.html=x;for(const m of x.matchAll(/id="([^"]+)"/g))get(m[1]);}get innerHTML(){return this.html||'';}}
function get(id){if(!nodes.has(id))nodes.set(id,new Node(id));return nodes.get(id);}
for(const x of markup.matchAll(/id="([^"]+)"/g))get(x[1]);
const local=new Map(),storage={getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)};
const doc={getElementById:get,createElement:t=>new Node(t),querySelector:get,querySelectorAll:()=>[],body:get('body'),documentElement:get('html'),addEventListener(){},hidden:false};
function Image(){this.complete=false;this.naturalWidth=0;}
class FakeAudio{constructor(){this.paused=true;this.events={};this.volume=1;this.src='';this.muted=false;}setAttribute(){}addEventListener(k,f){this.events[k]=f;}play(){this.paused=false;this.events.play?.();return Promise.resolve();}pause(){this.paused=true;this.events.pause?.();}}
let callback;const env={Audio:FakeAudio,document:doc,window:null,screen:{width:1000,height:600,orientation:{type:'landscape-primary'}},navigator:{userAgent:'test',maxTouchPoints:0},localStorage:storage,sessionStorage:storage,Image,performance:{now:()=>1000},requestAnimationFrame:cb=>{callback=cb},cancelAnimationFrame(){},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},innerWidth:1000,innerHeight:600,devicePixelRatio:1,HTMLElement:Node,HTMLButtonElement:Node,matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},removeEventListener(){},URL,console};
env.window=env;vm.createContext(env);
vm.runInContext(src,env,{timeout:15000});


const assert=require('node:assert/strict');
const run=x=>vm.runInContext(x,env);
(async()=>{
 assert.equal(run('musicEnabled'),false);assert.equal(run('radioPlayer'),null);
 // Station changes from the always-visible toolbar even when music is off.
 assert.equal(get('quickStationName').textContent,'Klevenz FM');
 run("$('radioStationQuick').onclick()");assert.equal(run('radioStation'),'balkan');assert.equal(run('radioIndex'),4);assert(!run('musicEnabled'));assert.equal(get('quickStationName').textContent,'Balkan FM');
 run("$('radioStationQuick').onclick()");assert.equal(run('radioStation'),'anadolu');assert.equal(run('radioIndex'),7);assert(!run('musicEnabled'));run("$('radioStationQuick').onclick()");assert.equal(run('radioStation'),'carpati');assert.equal(run('radioIndex'),10);run("$('radioStationQuick').onclick()");assert.equal(run('radioStation'),'bella');assert.equal(run('radioIndex'),14);run("$('radioStationQuick').onclick()");assert.equal(run('radioStation'),'klevenz');assert.equal(run('radioIndex'),0);
 // Opening cannot jump past the station picker; no programmatic focus/scroll.
 run("radioHintAcknowledged=false;radioUpdateAcknowledged=false;$('radioPanel').hidden=true;$('radioBody').scrollTop=123;$('radioPanel').scrollTop=22;$('radioToggle').onclick()");
 assert.equal(get('radioBody').scrollTop,0);assert.equal(get('radioPanel').scrollTop,0);
 run("closeRadioPanel();radioHintShown=false");

 run("portraitBlocked=false;rotationPaused=false;rotationExit=false;paused=false;$('splash').hidden=true;$('radioPanel').hidden=true;stage='drive';showRadioHint()");
 assert.equal(run('radioHintShown'),true);assert.equal(get('radioHeroHint').hidden,false);
 run("hideRadioHint();showRadioHint()");assert.equal(get('radioHeroHint').hidden,false);
 run("$('radioToggle').onclick()");assert.equal(get('radioHeroHint').hidden,true);
 run("closeRadioPanel()");assert.equal(get('radioHeroHint').hidden,false);
 run("$('radioHintClose').onclick();showRadioHint()");assert.equal(get('radioHeroHint').hidden,true);assert(run('radioHintAcknowledged'));
 assert(!src.includes('setTimeout(hideRadioHint'));assert(markup.includes('✓ Verstanden'));
 assert(markup.includes('Auch bei Einsatzhelden darf Musik nicht fehlen!'));
 run("portraitBlocked=false;rotationPaused=false;rotationExit=false;document.hidden=false;$('splash').hidden=true;stage='drive';paused=false;masterSoundEnabled=true;musicEnabled=true;activateMusic()");
 await new Promise(r=>setImmediate(r));
 assert.equal(run('radioTracks.length'),18);assert.equal(run('radioStation'), 'klevenz');
 assert.equal(run('radioPlayer.paused'),false);
 assert.equal(run('radioPlayer.src'),'/audio/radio/track-1.mp3');
 run('radioNext(1)');await new Promise(r=>setImmediate(r));assert.equal(run('radioIndex'),1);
 run('radioNext(-1)');await new Promise(r=>setImmediate(r));assert.equal(run('radioIndex'),0);
 run('radioPlayer.events.ended()');await new Promise(r=>setImmediate(r));assert.equal(run('radioIndex'),1);
 run('radioShuffle=true;radioNext(1)');await new Promise(r=>setImmediate(r));assert.notEqual(run('radioIndex'),1);
 run("stage='drive';updateMusic(1100)");const drive=run('radioPlayer.volume');
 run("stage='recover';updateMusic(1300)");assert(!run('radioPlayer.paused'));assert(run('radioPlayer.volume')>0&&run('radioPlayer.volume')<drive);
 run("stage='unload';updateMusic(1500)");assert(!run('radioPlayer.paused'));
 run("stage='return';updateMusic(1700)");assert.equal(run('radioPlayer.volume'),drive);
 run("dialogueSource={};updateMusic(1900)");assert(run('radioPlayer.volume')<drive);
 run("dialogueSource=null;toggleMusic()");assert(run('radioPlayer.paused'));
 run("toggleMusic()");await new Promise(r=>setImmediate(r));assert(!run('radioPlayer.paused'));
 // The radio toggle is exclusive; no simultaneous music, even after an async play.
 run("toggleMusic()");await new Promise(r=>setImmediate(r));
 assert(run('radioPlayer.paused'));assert(!run('backgroundPlayer.paused'));
 assert.equal(run('backgroundPlayer.src'),'/audio/background.mp3');assert(run('backgroundPlayer.loop'));
 run("dialogueSource=null;stage='drive';paused=false;syncBackground(false)");const quiet=run('backgroundPlayer.volume');
 assert(quiet>0&&quiet<drive/3);
 run("stage='recover';syncBackground(false)");assert(run('backgroundPlayer.volume')<quiet);
 assert(!run('backgroundPlayer.paused'));
 run("stage='unload';syncBackground(false)");assert(!run('backgroundPlayer.paused'));
 run("stage='drive';dialogueSource={};syncBackground(false)");assert(run('backgroundPlayer.volume')<quiet);
 run("dialogueSource=null;document.hidden=true;syncBackground(false)");assert(run('backgroundPlayer.paused'));
 run("document.hidden=false;syncBackground(false)");await new Promise(r=>setImmediate(r));assert(!run('backgroundPlayer.paused'));
 run("proAudio.background=0;syncBackground(false)");assert(run('backgroundPlayer.paused'));
 run("proAudio.background=.55;syncBackground(true)");await new Promise(r=>setImmediate(r));assert(!run('backgroundPlayer.paused'));
 run("toggleMusic()");await new Promise(r=>setImmediate(r));assert(run('backgroundPlayer.paused'));assert(!run('radioPlayer.paused'));
 run("toggleMusic()");await new Promise(r=>setImmediate(r));assert(!run('backgroundPlayer.paused'));
 run("toggleMusic()");await new Promise(r=>setImmediate(r));
 run("radioPlayer.currentTime=47;musicContext={state:'interrupted',resume(){this.state='running';return Promise.resolve()}};document.hidden=true;suspendAudioForWake()");assert(run('radioPlayer.paused'));
 run("document.hidden=false;resumeAudioAfterWake(false)");await new Promise(r=>setImmediate(r));assert.equal(run('musicContext.state'),'running');assert.equal(run('radioPlayer.currentTime'),47);assert(!run('radioPlayer.paused'));assert(run('backgroundPlayer.paused'));
 run("musicContext.state='interrupted';resumeAudioAfterWake(true)");assert.equal(run('musicContext.state'),'running');assert(!run('audioWakePending'));
 run("musicContext=null;toggleMusic()");await new Promise(r=>setImmediate(r));run("backgroundPlayer.currentTime=12;document.hidden=true;suspendAudioForWake();document.hidden=false;resumeAudioAfterWake(false)");await new Promise(r=>setImmediate(r));assert.equal(run('backgroundPlayer.currentTime'),12);assert(run('radioPlayer.paused'));assert(!run('backgroundPlayer.paused'));
 // Switch in both directions, keep shuffle/next/repeat within the chosen station.
 run("masterSoundEnabled=true;document.hidden=false;stage='recover';musicEnabled=true;activateMusic(true);selectRadioStation('balkan')");
 await new Promise(r=>setImmediate(r));assert.equal(run('radioStation'),'balkan');assert.equal(run('radioIndex'),4);assert.equal(run('radioPlayer.src'),'/audio/radio/balkan-1.mp3');assert(!run('radioPlayer.paused'));
 run("radioShuffle=false;radioNext(1);radioNext(1);radioNext(1)");await new Promise(r=>setImmediate(r));assert.equal(run('radioIndex'),4);assert.equal(run('radioPlayer.src'),'/audio/radio/balkan-1.mp3');
 run("radioHistory=[];radioNext(-1)");assert.equal(run('radioIndex'),6);
 for(let i=0;i<8;i++){run('radioShuffle=true;radioNext(1)');assert(run('radioIndex>=4&&radioIndex<=6'));}
 run("stage='unload';selectRadioStation('klevenz')");await new Promise(r=>setImmediate(r));assert.equal(run('radioIndex'),0);assert(!run('radioPlayer.paused'));
 run("selectRadioStation('balkan');resetRadioAtGameStart()");assert.equal(run('radioStation'),'klevenz');assert.equal(run('radioIndex'),0);assert(!run('musicEnabled'));assert(run('radioPlayer.paused'));
 assert.equal(storage.getItem('ak-comic-radio-five-stations-ack'),'1');
 for(const [lang,station,index] of [['hr','balkan',4],['tr','anadolu',7],['ro','carpati',10],['it','bella',14],['de','klevenz',0]]){
   run("akLanguage="+JSON.stringify(lang)+";resetRadioAtGameStart()");
   assert.equal(run('radioStation'),station);assert.equal(run('radioIndex'),index);assert(!run('musicEnabled'));
   run('radioNext(-1)');assert(run('radioStations[radioStation].indices.includes(radioIndex)'));
 }
 run("radioShuffle=false;selectRadioStation('anadolu');radioNext(1)");assert.equal(run('radioIndex'),8);assert.equal(run('radioPlayer.src'),'/audio/radio/anadolu-2.mp3');
 run("resetRadioAtGameStart()");assert.equal(run('radioStation'),'klevenz');
 // Real language setter, with presentation-only DOM rendering stubbed.
 run("akPlaceLanguageChoices=()=>{};akTranslateTree=()=>{};setAkLanguage('hr')");assert.equal(run('radioStation'),'balkan');assert(!run('musicEnabled'));
 run("setAkLanguage('tr')");assert.equal(run('radioStation'),'anadolu');assert.equal(run('radioIndex'),7);assert.equal(storage.getItem('ak-pro-language'),'tr');
 run("selectRadioStation('klevenz')");assert.equal(run('akLanguage'),'tr');assert.equal(run('radioStation'),'klevenz');
 run("setAkLanguage('de')");assert.equal(run('radioStation'),'klevenz');
 run("setMasterSound(false)");assert(run('radioPlayer.paused'));assert(run('backgroundPlayer.paused'));
 
 run("masterSoundEnabled=true;engineSoundEnabled=true;splashClosing=false;$('splash').hidden=false;startIntroIgnition({})");await new Promise(r=>setImmediate(r));
 assert(run('introIgnitionActive'));assert.equal(run('introIgnition.src'),'/audio/truck-ignition.mp3');assert.equal(run('musicLevel()'),0);
 run('introIgnition.events.ended()');assert(!run('introIgnitionActive'));assert(run('splashClosing'));
 run("splashClosing=false;$('splash').hidden=false;masterSoundEnabled=false;startIntroIgnition({})");assert(!run('introIgnitionActive'));assert(run('splashClosing'));
 const path=require('path');for(let i=1;i<=4;i++)assert(fs.statSync(path.join(__dirname,'../public/audio/radio/track-'+i+'.mp3')).size>100000);
 assert(fs.statSync(path.join(__dirname,'../public/audio/truck-ignition.mp3')).size>10000);
 assert(markup.includes('splashAudioHint'));assert(markup.includes('id="radioToggle"'));assert(markup.includes('id="soundToggle"'));
 console.log('PASS ten tracks, separated radio stations, radio controls, continuous recovery/unload, adaptive volume, master mute, ignition, startup audio guide');
})().catch(e=>{console.error(e);process.exit(1)});
