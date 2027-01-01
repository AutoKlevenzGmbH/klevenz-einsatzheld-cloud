import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const s=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const models=['compact','sedan','estate','suv','coupe','van','oldtimer','sport','electric'];
const dims=[[354,139],[405,134],[427,141],[393,152],[402,131],[429,153],[398,128],[398,116],[423,125]];
const extremeArt=Object.fromEntries(models.map((id,i)=>['model-'+id+'-side',{complete:true,naturalWidth:dims[i][0],naturalHeight:dims[i][1]}]));
const ctx=vm.createContext({extremeArt,customerShape:id=>({id,roofH:37}),customerModel:()=> 'sedan',job:{}});
const section=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
vm.runInContext('function ease(v){v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}'+section('const paintedWheelAnchors','function paintedRollingWheels')+section('function flatbedPose','// Dedicated illustrated recovery stage'),ctx);
const run=x=>vm.runInContext(x,ctx);
for(const kind of models){
 let last=null;
 for(let i=0;i<=1000;i++){
  const q=i/1000,p=run(`flatbedGeometry(${q},false,'${kind}')`),u=run(`flatbedGeometry(${1-q},true,'${kind}')`);
  for(const key of ['carX','cy','angle','rear','head','ry','hy','rx','fx'])assert(Math.abs(p[key]-u[key])<1e-8,kind+' reverse '+key);
  assert(Math.abs(p.cy+p.wheel.rear*Math.sin(p.angle)+p.wheel.y*Math.cos(p.angle)-p.axleRear)<.00001);
  assert(Math.abs(p.cy+p.wheel.front*Math.sin(p.angle)+p.wheel.y*Math.cos(p.angle)-p.axleFront)<.00001);
  assert(p.axleRear<=p.ground+1e-6&&p.axleFront<=p.ground+1e-6);
  if(p.move===0)assert(p.fx<p.rear+1,kind+' parked clear of ramp');
  if(p.move===1){assert(p.carX-p.wheel.width/2>=p.rear+5);assert(p.carX+p.wheel.width/2<=p.head-5);}
  if(last){assert(Math.abs(p.carX-last.carX)<3);assert(Math.abs(p.cy-last.cy)<3);assert(Math.abs(p.angle-last.angle)<.02);}
  last=p;
 }
}
const presentation=section('function recoveryPresentation','function drawComicRecovery');assert(!presentation.includes('g.drawImage(art,phase'));assert(presentation.includes('g.drawImage(side,0,0,900,450,6,45,652,325)'));assert(presentation.includes('g.drawImage(showComic?side:top,0,0,900,450,668,45,226,111)')); assert(presentation.includes('matchedComicFrame(type,q)'));
assert(s.includes('truck.speed*(isLittle()?.48:.858)'));console.log('PASS 9009 plateau poses, identical reverse motion, synchronized live/comic art, retained preschool restriction.');
