import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const s=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const range=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
const c={getTransform(){return {a:1,b:0,c:0,d:1}}},ctx=vm.createContext({c});
vm.runInContext(range('const CAMERA_ELEVATION','const W='),ctx);
const run=x=>vm.runInContext(x,ctx);
assert(Math.abs(run('CAMERA_ELEVATION*180/Math.PI')-90)<1e-10);
assert(Math.abs(run('cameraPoint(100,50,0,0,1,1000,600).y')-(300+50*1))<1e-10);
for(const a of [-3,-2,-1,0,1,2,3])assert(Math.abs(run('cameraWorldHeading(Math.cos('+a+'),Math.sin('+a+')*CAMERA_GROUND_Y)')-a)<1e-10);
for(const [b,d] of [[0,1],[1,0],[-1,0],[.707,.707],[0,-1]]){c.getTransform=()=>({a:1,b,c:0,d});const r=run('cameraRoofRect(c,10,20,60,55,2,false)');assert(r.x>=10&&r.y>=20&&r.x+r.w<=70.00001&&r.y+r.h<=75.00001);assert.equal(r.w,60);assert.equal(r.h,55);assert.equal(r.dx,0);assert.equal(r.dy,0);}
const ortho=run('cameraRoofRect({},10,20,60,55,2,false)');assert.equal(ortho.w,60);assert.equal(ortho.h,55);
assert(s.includes('c.scale(view.z,view.z*CAMERA_GROUND_Y)'));assert(s.includes('cameraPoint(t.x,t.y)'));assert(s.includes('cameraPoint(d.x,d.y)'));assert(s.includes('cameraWorldHeading(joystick.x,joystick.y)'));assert(s.includes('my=Math.min(height/(2*view.z*CAMERA_GROUND_Y),H/2)'));
console.log('PASS exactly 90° orthographic projection, screen/world steering roundtrip, facades inside approved footprints, overhead recovery unchanged, matched route indicator and night lights.');
