import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for(const edition of ['classic','comic']){
 const g=readFileSync(new URL('../public/'+edition+'/game.js',import.meta.url),'utf8');
 const h=readFileSync(new URL('../public/'+edition+'/index.html',import.meta.url),'utf8');
 assert(g.includes("window.addEventListener('ak-viewport-change',resize)"));
 assert(g.includes("window.addEventListener('pageshow'"));
 assert(g.includes('if(appleMobile&&time-last<30)'));
 assert(g.includes('appleMobile?1.5:2'));
 assert(g.includes('if(!window.PointerEvent)'));
 assert(g.includes("window.addEventListener('pointercancel',end)"));
 assert(h.includes("new Event('ak-viewport-change')"));
 assert(h.includes('max-height:320px'));
}
const menu=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
assert(menu.includes('grid-template-columns:repeat(2,minmax(0,1fr))'));
assert(menu.includes('Update 2.0.29'));
console.log('PASS Safari viewport listener, performance settings, touch fallback integration, safe-area menu.');
