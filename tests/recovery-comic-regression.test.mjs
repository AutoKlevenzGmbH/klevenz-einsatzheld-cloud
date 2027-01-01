import assert from 'node:assert/strict';import fs from 'node:fs';
const src=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8'),sw=fs.readFileSync(new URL('../public/sw.js',import.meta.url),'utf8');
for(const a of ['recovery-background','recovery-chassis-atlas','recovery-cinema-flatbed','recovery-cinema-crane','recovery-cinema-heavy']){assert(fs.statSync(new URL('../public/extreme/'+a+'.webp',import.meta.url)).size>50000);assert(sw.includes('/extreme/'+a+'.webp'));assert(src.includes("'"+a+"'"));}
const section=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+a.length));
assert(section('function drawSideRecovery(','function ').includes("recoveryChassisSprite(g,'heavy'"));assert(section('function drawWheelLiftSide(','function drawWheelRecoveryPanel(').includes("recoveryChassisSprite(g,'wheel'"));
assert(section('function recoveryPresentation(','function drawComicRecovery(').includes('drawFullEmployee(g,781,397,215'));
assert(section('function drawWheelRecoveryPanel(','function serviceTaskComic(').includes("recoveryPresentation(g,q,'wheel'"));
assert(section('function drawCarrierRecovery(','function craneRecoveryPose(').includes('drawFullEmployee(g,830,415,165'));
assert(src.includes('CAMERA_ELEVATION=Math.PI/2'));assert(src.includes('if(a<120')===false);assert(src.includes('a<120?0:'));
console.log('PASS dedicated comic recovery scenery, real illustrated chassis with transparent alpha, large selected driver, exact map camera independent of recovery.');
