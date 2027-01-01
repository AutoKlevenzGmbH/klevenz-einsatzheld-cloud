import assert from 'node:assert/strict';import fs from 'node:fs';
const get=p=>fs.readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
const html=get('comic/index.html'),js=get('comic/game.js'),sw=get('sw.js');
assert(html.includes('id="radioDownloads"'));assert(html.includes('aria-controls="radioDownloadList"'));
for(let i=1;i<=4;i++){const file='audio/radio/track-'+i+'.mp3';assert(html.includes('href="/'+file+'" download='));assert(fs.statSync(new URL('../public/'+file,import.meta.url)).size>1000000);assert(!sw.includes('/'+file))}
assert(js.includes('a.href=previewAsset(track.path)'));assert(js.includes('downloadList.hidden=!downloadList.hidden'));console.log('PASS four local MP3 download links, offline routing and accessible expandable button');
