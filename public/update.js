(()=>{'use strict';
const build=document.currentScript?.dataset.build;
if(!build||location.protocol==='file:'||window.AK_PREVIEW_ASSETS)return;
const $=id=>document.getElementById(id);
const box=$('akUpdateNotice'),title=$('akUpdateTitle'),note=$('akUpdateNote'),now=$('akUpdateNow'),later=$('akUpdateLater'),status=$('akUpdateStatus');
if(!box||!title||!note||!now||!later||!status)return;
let available=null,dismissed='',checking=false,updating=false;
function newer(a,b){if(!/^\d+\.\d+\.\d+$/.test(a)||!/^\d+\.\d+\.\d+$/.test(b))return false;
 const x=a.split('.').map(Number),y=b.split('.').map(Number);
 for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]>y[i];}return false;}
async function check(){
 if(checking||updating||document.hidden)return;checking=true;
 try{
  const response=await fetch('/version.json?t='+Date.now(),{cache:'no-store',credentials:'same-origin'});
  if(!response.ok)return;const data=await response.json();
  if(!newer(data.version,build)||data.version===dismissed)return;
  available=data.version;title.textContent='Neues Update verfügbar · '+available;
  note.textContent=String(data.note||'Eine neue Spielversion steht bereit.').slice(0,200);
  status.hidden=true;box.hidden=false;
 }catch{}finally{checking=false;}
}
later.onclick=()=>{dismissed=available;box.hidden=true;};
now.onclick=async()=>{
 if(updating||!available)return;updating=true;now.disabled=later.disabled=true;status.hidden=false;status.textContent='Spielstand wird gesichert …';
 let resume=null;
 try{
  if(typeof window.GamePrepareUpdate==='function'){const result=window.GamePrepareUpdate();if(result===false)throw Error('local');if(typeof result==='function')resume=result;}
  if(window.GameAccount?.prepareUpdate&&!(await window.GameAccount.prepareUpdate()))throw Error('cloud');
  status.textContent='Neue Version wird geladen …';
  // The service worker uses network-first delivery; bust the HTML cache without deleting player storage.
  const target=new URL(location.href);target.searchParams.set('ak_update',available);location.replace(target.href);
 }catch{resume?.();status.textContent='Aktualisierung noch nicht möglich. Bitte Verbindung prüfen und erneut versuchen. Dein Spiel läuft weiter.';now.disabled=later.disabled=false;updating=false;}
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)check();});
window.addEventListener('online',check);window.addEventListener('focus',check);
setInterval(check,60000);check();
})();
