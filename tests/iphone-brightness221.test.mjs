import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const s=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const code=s.slice(s.indexOf('const LANDSCAPE_BRIGHTNESS_KEY='),s.indexOf('function landscapeSettingsMarkup('));
for(const apple of [true,false]){
 const data=new Map([['ak-comic-pro-landscape-brightness-v2','90']]),calls=[];
 const c=vm.createContext({isAppleTouchDevice:()=>apple,localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},width:852,height:393,rect:(...a)=>calls.push(a),g:{save(){},restore(){}}});
 vm.runInContext(code,c);assert.equal(vm.runInContext('landscapeBrightness()',c),apple?74:90);
 vm.runInContext("correctLandscapeExposure(g,'day')",c);assert.deepEqual(calls[0].slice(1,5),[0,0,852,393]);assert.equal(calls[0][5],apple?'rgba(0,0,0,0.26)':'rgba(0,0,0,0.1)');
 vm.runInContext("correctLandscapeExposure(g,'night')",c);assert.equal(calls.length,1);
 vm.runInContext("setLandscapeBrightness(null)",c);assert.equal(vm.runInContext('landscapeBrightness()',c),apple?74:100);
}
assert(s.includes('drawWeather(c,time);correctLandscapeExposure(c,job.weather);drawNavigationMini(t)'));
console.log('PASS Apple v3 default, preserved non-Apple preference, full viewport day composite after vehicles, night excluded.');
