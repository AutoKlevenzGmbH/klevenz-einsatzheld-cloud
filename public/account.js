(()=>{
'use strict';
const $=id=>document.getElementById(id);
const edition=(location.pathname||'/').startsWith('/comic/')?'comic':'classic',prefix=edition==='comic'?'ak-comic-':'ak-';
const CODE='ak-cloud-code-v1',AUTHMODE='ak-cloud-auth-mode-v1',META=prefix+'cloud-meta-v1',CAREER=prefix+'towing-pro',CP=prefix+'towing-pro-active-v1';
const privateKeys=['pro-player-name','pro-age-band','pro-docs','pro-boss'].map(k=>prefix+k);
let code='',account=null,emailRegisterMode=false,linkReturn='accountManage',active=false,started=false,timer=null,interval=null,busy=false,conflict=false,scriptReady=false;
const get=k=>{try{return localStorage.getItem(k);}catch{return null;}};
const set=(k,v)=>{try{localStorage.setItem(k,v);return true;}catch{return false;}};
const del=k=>{try{localStorage.removeItem(k);}catch{}};
const parse=v=>{try{return JSON.parse(v);}catch{return null;}};
const normalize=s=>String(s||'').replace(/[\s-]/g,'').toLowerCase();
const valid=s=>/^[0-9a-f]{32}$/.test(s);
const formatted=s=>s.match(/.{1,4}/g).join('-').toUpperCase();
function snapshot(){const career=parse(get(CAREER));if(!career||!Number.isInteger(career.score))return null;let checkpoint=parse(get(CP));if(!checkpoint||checkpoint.score!==career.score||checkpoint.mainIndex!==career.mainIndex||checkpoint.sideCount!==career.sideCount)checkpoint=null;return {career,checkpoint};}
function apply(state){if(state){set(CAREER,JSON.stringify(state.career));if(state.checkpoint)set(CP,JSON.stringify(state.checkpoint));else del(CP);}else{del(CAREER);del(CP);} }
function storeMeta(revision,last){set(META,JSON.stringify({id:account.id,revision,last}));}
async function request(path,data={},key=code,keepalive=false){const headers={'Content-Type':'application/json'};if(key)headers.Authorization='Bearer '+key;const response=await fetch('/api/'+path+'?edition='+edition,{method:'POST',headers,body:JSON.stringify(data),cache:'no-store',keepalive});const result=await response.json();if(!response.ok)throw Object.assign(new Error(result.error||'Dienst nicht verfügbar.'),{status:response.status});return result;}
function notice(text){$('accountMessage').textContent=text||'';}
function status(text){const e=$('cloudSyncStatus');if(e){e.hidden=!text;e.textContent=text;}}
function gate(show=true){$('accountGate').hidden=!show;}
function btn(id,on){$(id).onclick=on;}
function view(mode){for(const id of ['accountLogin','accountEmail','accountCodePanel','accountManage','accountEmailLink','accountConflict'])$(id).hidden=id!==mode;notice('');}
function disable(v){for(const id of ['createAccount','loginAccount','accountUseDevice','accountUseCloud','openEmailLogin','openEmailRegister','submitEmail','linkSubmit'])$(id).disabled=v;}
function showCode(){view('accountCodePanel');$('accountCodeValue').value=formatted(code);$('codeLinkEmail').hidden=!!account?.emailLinked;gate();}
function loadGame(){if(scriptReady)return;gate(false);scriptReady=true;active=true;const el=document.createElement('script');el.src=(location.pathname||'/').startsWith('/classic/')?'/classic/game.js':edition==='comic'?'/comic/game.js':'/game.js';el.onerror=()=>{gate();view('accountLogin');notice('Das Spiel konnte nicht geladen werden. Bitte Seite neu laden.');};el.onload=()=>{window.addEventListener('pagehide',()=>{if(timer)clearTimeout(timer);flush(true);});document.addEventListener('visibilitychange',()=>{if(document.hidden)flush(true);else if(started){heartbeat();flush();}});};document.body.appendChild(el);}
function localBackup(id,state){if(id&&state)set(prefix+'cloud-backup-'+id,JSON.stringify(state));}
async function connect(a,newAccount=false){
 account=a;if(!a.authMode)a.authMode='code';const meta=parse(get(META)),local=snapshot(),remote=a.state;
 const same=meta?.id===a.id;
 if(!same&&meta?.id){localBackup(meta.id,local);for(const k of privateKeys)del(k);}
 let chosen=remote;
 if(newAccount&&!meta?.id&&local)chosen=local; // Same-origin legacy progress.
 else if(same&&local){const changed=JSON.stringify(local)!==meta.last;
  if(changed&&a.revision===meta.revision)chosen=local;
  else if(changed&&a.revision!==meta.revision&&JSON.stringify(local)!==JSON.stringify(remote)){
   gate();view('accountConflict');$('deviceScore').textContent=String(local.career.score);$('cloudScore').textContent=String(remote?.career?.score||0);
   chosen=await new Promise(resolve=>{btn('accountUseDevice',()=>resolve(local));btn('accountUseCloud',()=>resolve(remote));});
  }
 }else if(!remote){chosen=parse(get(prefix+'cloud-backup-'+a.id))||null;}
 if(same&&!local&&remote)chosen=remote;
 if(!set(CODE,code))throw new Error('Lokaler Browserspeicher ist deaktiviert.');
 set(AUTHMODE,a.authMode);apply(chosen);storeMeta(a.revision,JSON.stringify(remote));
 if(newAccount)showCode();else loadGame();
}
async function login(raw,auto=false){code=normalize(raw);if(!valid(code)){notice('Bitte den vollständigen Spielercode eingeben.');return;}disable(true);notice('Anmeldung läuft …');try{const a=await request('session');disable(false);await connect(a);}catch(e){if(auto&&e.status===401){del(CODE);del(AUTHMODE);}view('accountLogin');notice('Anmeldung nicht möglich. '+(e.status===401?'Bitte erneut mit E-Mail oder Spielercode anmelden.':'Bitte Internetverbindung prüfen.'));disable(false);}}
async function register(){disable(true);notice('Spielerkonto wird erstellt …');try{const a=await request('register',{},'');code=a.code;disable(false);await connect(a,true);}catch(e){view('accountLogin');notice('Anmeldung nicht möglich. Bitte versuche es erneut.');disable(false);}}
function openEmail(registerMode){emailRegisterMode=registerMode;view('accountEmail');$('emailHeading').textContent=registerMode?'Neues E-Mail-Konto':'Mit E-Mail anmelden';$('emailRegisterExtra').hidden=!registerMode;$('submitEmail').textContent=registerMode?'Konto erstellen':'Anmelden';$('emailPassword').autocomplete=registerMode?'new-password':'current-password';$('emailPassword').value='';$('emailRepeat').value='';$('emailAdult').checked=false;gate();}
async function submitEmail(){
 const email=$('emailInput').value.trim(),password=$('emailPassword').value,adult=$('emailAdult').checked===true;
 if(emailRegisterMode&&(password!==$('emailRepeat').value||!adult)){notice('Bitte Passwort wiederholen und die Eltern-/Erwachsenen-Bestätigung setzen.');return;}
 disable(true);notice('Anmeldung läuft …');
 try{const a=await request(emailRegisterMode?'email-register':'email-login',{email,password,adult},'');code=a.code;$('emailPassword').value='';$('emailRepeat').value='';disable(false);await connect(a,emailRegisterMode);}
 catch(e){notice(e.message||'Anmeldung nicht möglich.');disable(false);}
}
function openLink(from){linkReturn=from;view('accountEmailLink');$('linkPassword').value='';$('linkRepeat').value='';$('linkAdult').checked=false;}
let pendingManualSave=null;
function closeLink(){if(linkReturn==='manualSave'){gate(false);const pending=pendingManualSave;pendingManualSave=null;pending?.resolve({ok:false,cancelled:true});}else if(linkReturn==='accountCodePanel')showCode();else manage();}
async function finishManualSave(checkpoint){
 if(!account?.emailLinked)return {ok:false,reason:'email'};
 if(!checkpoint())return {ok:false,reason:'local'};
 const ok=await prepareUpdate();return {ok,reason:ok?'':'cloud'};
}
function saveWithEmail(checkpoint){
 if(!account||!active||typeof checkpoint!=='function')return Promise.resolve({ok:false,reason:'offline'});
 if(account.emailLinked)return finishManualSave(checkpoint);
 if(pendingManualSave)return Promise.resolve({ok:false,cancelled:true});
 return new Promise(resolve=>{pendingManualSave={checkpoint,resolve};gate();openLink('manualSave');notice('Zum geräteübergreifenden Speichern bitte E-Mail und Passwort verknüpfen.');});
}
async function linkEmail(){
 const email=$('linkEmailInput').value.trim(),password=$('linkPassword').value,adult=$('linkAdult').checked===true;
 if(password!==$('linkRepeat').value||!adult){notice('Bitte Passwort wiederholen und Bestätigung setzen.');return;}
 disable(true);notice('E-Mail wird verknüpft …');
 try{await request('email-link',{email,password,adult});account.emailLinked=true;$('linkPassword').value='';$('linkRepeat').value='';if(linkReturn==='manualSave'){const pending=pendingManualSave;pendingManualSave=null;gate(false);if(pending)pending.resolve(await finishManualSave(pending.checkpoint));}else{closeLink();notice('E-Mail verknüpft. Dein Spielstand bleibt erhalten.');}}
 catch(e){notice(e.message||'Verknüpfung nicht möglich.');}finally{disable(false);}
}
async function flush(keepalive=false){if(!active||!started||busy||conflict||!account)return false;const state=snapshot();if(!state)return true;const meta=parse(get(META));if(!meta||meta.id!==account.id)return false;const serial=JSON.stringify(state);if(serial===meta.last)return true;busy=true;try{const result=await request('save',{revision:meta.revision,state},code,keepalive);storeMeta(result.revision,serial);status('');return true;}catch(e){if(e.status===409){conflict=true;status('Cloud-Speicher: anderes Gerät hat gespeichert. Lokal gesichert – bitte beim nächsten Start auswählen.');}else status('Cloud-Speicher vorübergehend offline · lokal gespeichert');return false;}finally{busy=false;}}
function queueSave(){if(!started||conflict)return;if(timer)return;timer=setTimeout(()=>{timer=null;flush();},15000);}
async function heartbeat(){if(!started||!active||document.hidden)return;try{await request('presence');}catch{}}
function begin(){if(started)return;started=true;heartbeat();queueSave();interval=setInterval(()=>{if(!document.hidden){heartbeat();flush();}},60000);}
function manage(){if(!account)return;gate();view('accountManage');$('manageCodeValue').value=account.authMode==='email'?'':formatted(code);$('manageCodeBlock').hidden=account.authMode==='email';$('manageLinkEmail').hidden=!!account.emailLinked;$('emailLinkStatus').textContent=account.emailLinked?'E-Mail ist verknüpft. Du kannst dich auf anderen Geräten mit E-Mail und Passwort anmelden.':'Melde dich mit deinem Spielercode an oder verknüpfe eine E-Mail.';}
async function signout(){if(!confirm('Spielerkonto wechseln? Der zuletzt gespeicherte Spielstand bleibt in der Cloud.'))return;if(started&&!await flush()){notice('Bitte erst den Cloud-Spielstand synchronisieren. Bei einem Konflikt die Seite neu laden.');return;}localBackup(account?.id,snapshot());try{await request('logout');}catch{}del(CODE);del(AUTHMODE);del(META);del(CAREER);del(CP);for(const k of privateKeys)del(k);location.reload();}
async function erase(){if(!confirm('Spielerkonto und Cloud-Spielstand wirklich dauerhaft löschen?'))return;try{await request('delete',{confirm:'DELETE'});del(prefix+'cloud-backup-'+account.id);del(CODE);del(AUTHMODE);for(const px of ['ak-','ak-comic-']){for(const key of ['cloud-meta-v1','towing-pro','towing-pro-active-v1','pro-player-name','pro-age-band','pro-docs','pro-boss','cloud-backup-'+account.id])del(px+key);}location.reload();}catch{notice('Löschen momentan nicht möglich. Bitte erneut versuchen.');}}
async function copy(input){input.select();try{await navigator.clipboard.writeText(input.value);notice('Spielercode kopiert.');}catch{notice('Bitte den markierten Code kopieren.');}}
async function prepareUpdate(){
 if(!started||!active)return true;
 // An existing autosave must finish before the final checkpoint is uploaded.
 for(let i=0;busy&&i<50;i++)await new Promise(r=>setTimeout(r,100));
 if(busy||conflict)return false;
 return flush();
}
window.GameAccount={started:begin,queueSave,manage,flush,prepareUpdate,saveWithEmail,hasEmail:()=>!!account?.emailLinked,ranking:()=>request("ranking")};
btn('openEmailLogin',()=>openEmail(false));btn('openEmailRegister',()=>openEmail(true));btn('submitEmail',submitEmail);btn('emailBack',()=>view('accountLogin'));btn('codeLinkEmail',()=>openLink('accountCodePanel'));btn('manageLinkEmail',()=>openLink('accountManage'));btn('linkSubmit',linkEmail);btn('linkBack',closeLink);
btn('createAccount',register);btn('loginAccount',()=>login($('accountCodeInput').value));btn('copyAccountCode',()=>copy($('accountCodeValue')));btn('accountPlay',loadGame);btn('accountClose',()=>gate(false));btn('accountLogout',signout);btn('accountDelete',erase);btn('manageCopy',()=>copy($('manageCodeValue')));
$('accountCodeInput').addEventListener('keydown',e=>{if(e.key==='Enter')login(e.target.value);});
$('emailPassword').addEventListener('keydown',e=>{if(e.key==='Enter'&&!emailRegisterMode)submitEmail();});
const saved=get(CODE);if(valid(normalize(saved)))login(saved,true);
})();
