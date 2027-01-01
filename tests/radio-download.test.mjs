import assert from 'node:assert/strict';import fs from 'node:fs';
const get=p=>fs.readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
const html=get('comic/index.html'),js=get('comic/game.js'),sw=get('sw.js');
assert(html.includes('id="radioDownloads"'));assert(html.includes('aria-controls="radioDownloadList"'));
for(let i=1;i<=4;i++){const file='audio/radio/track-'+i+'.mp3';assert(html.includes('href="/'+file+'" download='));assert(fs.statSync(new URL('../public/'+file,import.meta.url)).size>1000000);assert(!sw.includes('/'+file))}
for(let i=1;i<=3;i++){const file='audio/radio/balkan-'+i+'.mp3';assert(html.includes('href="/'+file+'" download='));assert(fs.statSync(new URL('../public/'+file,import.meta.url)).size>1000000);assert(!sw.includes('/'+file))}
for(let i=1;i<=3;i++){const file='audio/radio/anadolu-'+i+'.mp3';assert(html.includes('href="/'+file+'" download='));assert(fs.statSync(new URL('../public/'+file,import.meta.url)).size>1000000);assert(!sw.includes('/'+file))}
assert(html.includes('id="station-anadolu"'));assert(html.includes('id="radioDownload10"'));
assert(html.includes('id="radioStationQuick"'));assert(html.includes('SENDER WECHSELN'));assert(html.includes('id="mobileRadio227"'));assert(html.indexOf('id="station-balkan"')<html.indexOf('id="radioBody"'));assert.match(html,/\.akRadioFixed\{flex:0 0 auto/);assert.match(html,/\.akRadioBody\{min-height:0;overflow-y:auto/);assert(!js.includes("$('radioPower').focus?.()"));assert(html.includes('id="station-klevenz"'));assert(html.includes('id="station-balkan"'));assert(html.includes('id="recoveryRadio"'));
assert(js.includes('a.href=previewAsset(track.path)'));assert(js.includes('downloadList.hidden=!downloadList.hidden'));console.log('PASS ten local MP3 download links, offline routing and accessible expandable button');
for(const station of ['carpati','bella'])for(let i=1;i<=4;i++){const file='audio/radio/'+station+'-'+i+'.mp3';assert(html.includes('href="/'+file+'" download='));assert(fs.statSync(new URL('../public/'+file,import.meta.url)).size>1000000);assert(!sw.includes('/'+file))}
for(const station of ['carpati','bella'])assert(html.includes('id="station-'+station+'"'));
assert(html.includes('id="radioDownload18"'));assert(html.includes('Alle Songs herunterladen (18)'));
console.log('PASS all 18 tracks and five station buttons');
