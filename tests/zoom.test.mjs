import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const comic=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const classic=fs.readFileSync(new URL('../public/classic/game.js',import.meta.url),'utf8');
const f=comic.match(/function comicCameraZoom\([^\n]+?\}/)[0];
const zoom=vm.runInNewContext(f+';comicCameraZoom');
for(const [compact,width,original] of [[true,844,1.12],[false,450,1],[false,1280,1.45]]){
 assert.ok(Math.abs(zoom(compact,width,false)-original*.86)<1e-10);
 assert.ok(Math.abs(zoom(compact,width,true)-original*.86*.76)<1e-10);
 assert.ok(width/zoom(compact,width,false)>width/original*1.16);
}
assert.ok(comic.includes('view.z=comicCameraZoom(compactLayout,width,heavyLoaded)'));
assert.ok(!classic.includes('comicCameraZoom'));
console.log('PASS Comic camera desktop / landscape mobile / small screen / heavy return; Classic unchanged.');
