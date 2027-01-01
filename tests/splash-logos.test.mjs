import fs from 'node:fs';import assert from 'node:assert/strict';
for(const edition of ['comic','classic']){
 const s=fs.readFileSync(new URL('../public/'+edition+'/index.html',import.meta.url),'utf8'),js=fs.readFileSync(new URL('../public/'+edition+'/game.js',import.meta.url),'utf8');
 const splash=s.slice(s.indexOf('id="splash"'),s.indexOf('</main>',s.indexOf('id="splash"')));
 assert(!splash.includes('class="splashLogos"'));assert(!splash.includes('id="splashlogo'));assert(splash.includes('class="splashart"'));assert(splash.includes('class="splashlights"'));assert(splash.includes('id="splashStart"'));assert(!js.includes("$('splashlogo')"));assert(js.includes('logoYellowData')&&js.includes('logoRedData'));
}
console.log('PASS additional splash logos removed from both editions; existing splash art, lights, start and gameplay branding remain.');
