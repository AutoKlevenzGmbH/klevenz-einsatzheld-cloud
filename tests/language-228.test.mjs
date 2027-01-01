import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
const source=fs.readFileSync(new URL('../public/comic/game.js',import.meta.url),'utf8');
const lang=source.slice(source.indexOf('// AUTO KLEVENZ PRO: presentation-only'),source.indexOf('// Bump the version'));
const saved=new Map();const context=vm.createContext({localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)}, profileName:'Dennis'});
vm.runInContext(lang,context);
const t=s=>vm.runInContext('akTranslate('+JSON.stringify(s)+')',context);
assert.equal(t('Auftrag annehmen'),'Auftrag annehmen');
vm.runInContext("akLanguage='hr'",context);
for (const [input,expected] of [
 ['Mit Ton starten','Pokreni sa zvukom'],['Wie alt bist du?','Koliko imaš godina?'],['Auftrag annehmen','Prihvati nalog'],
 ['Kran-Abschleppwagen','Vučno vozilo s dizalicom'],['Wie heißt die digitale Mitarbeiter-App-Marke?','Kako se zove digitalna aplikacija za zaposlenike?'],
 ['Auto Klevenz, uz tebe smo','Auto Klevenz, uz tebe smo'],['Kropu Balkan FM','Kropu Balkan FM'],
 ['Batterieprüfung','Provjera akumulatora'],['PLATEAU ABSENKEN','SPUSTI PLATFORMU'],['Ziel: Kronau','Odredište: Kronau'],['Dennis','Dennis'],
 ['Sender wechseln','Promijeni postaju'],['Fahrzeug erfolgreich repariert!','Vozilo uspješno popravljeno!']
])assert.equal(t(input),expected,input);
const fake={nodeType:3,parentElement:{closest:()=>null},data:'Auftrag annehmen'};context.fake=fake;
vm.runInContext('akTranslateText(fake)',context);assert.equal(fake.data,'Prihvati nalog');
vm.runInContext("akLanguage='de';akTranslateText(fake)",context);assert.equal(fake.data,'Auftrag annehmen');
vm.runInContext("akLanguage='hr';akTranslateText(fake)",context);fake.data='Fahrzeug aufladen';
vm.runInContext('akTranslateText(fake)',context);assert.equal(fake.data,'Utovari vozilo');
vm.runInContext("akLanguage='de';akTranslateText(fake)",context);assert.equal(fake.data,'Fahrzeug aufladen');
assert(source.includes('target.insertBefore(box,target.firstChild)'));assert(source.includes("g.fillText(akTranslate(value),x,y)"));
assert(source.includes('const GAME_RELEASE={version:\'2.2.13\''));
console.log('PASS Croatian UI, quiz, vehicle, radio, canvas labels, dynamic text, reversible translation and preserved song titles.');
vm.runInContext("akLanguage='tr'",context);
for (const [input,expected] of [
 ['Mit Ton starten','Sesli başlat'],['Wie alt bist du?','Kaç yaşındasın?'],['Auftrag annehmen','İş emrini kabul et'],
 ['Kran-Abschleppwagen','Vinçli çekici'],['Auto Klevenz, uz tebe smo','Auto Klevenz, uz tebe smo'],['Kropu Balkan FM','Kropu Balkan FM'],
 ['Batterieprüfung','Akü kontrolü'],['PLATEAU ABSENKEN','PLATFORMU İNDİR'],['Ziel: Kronau','Hedef: Kronau'],['Dennis','Dennis'],
 ['Sender wechseln','Kanal değiştir'],['Fahrzeug erfolgreich repariert!','Araç başarıyla onarıldı!']
])assert.equal(t(input),expected,input);
fake.data='Auftrag annehmen';vm.runInContext('akTranslateText(fake)',context);assert.equal(fake.data,'İş emrini kabul et');
vm.runInContext("akLanguage='hr';akTranslateText(fake)",context);assert.equal(fake.data,'Prihvati nalog');
vm.runInContext("akLanguage='de';akTranslateText(fake)",context);assert.equal(fake.data,'Auftrag annehmen');
vm.runInContext("akLanguage='tr';akTranslateText(fake)",context);assert.equal(fake.data,'İş emrini kabul et');
assert(source.includes('data-ak-lang="tr"'));
console.log('PASS Turkish UI, canvas labels, independent locale cache and reversible DE/HR/TR switching.');

for(const [locale,checks] of [
 ['ro',[['Mit Ton starten','Pornește cu sunet'],['Auftrag annehmen','Acceptă comanda'],['Wie alt bist du?','Câți ani ai?'],['Kran-Abschleppwagen','Autospecială cu macara'],['Welche Karte zeigt die erteilte Spielfreigabe?','Ce card arată autorizarea acordată în joc?'],['Plecăm la Mare','Plecăm la Mare'],['Getunte Abschlepper','Autospeciale personalizate']]],
 ['it',[['Mit Ton starten','Avvia con audio'],['Auftrag annehmen','Accetta incarico'],['Wie alt bist du?','Quanti anni hai?'],['Kran-Abschleppwagen','Carro attrezzi con gru'],['Welche Karte zeigt die erteilte Spielfreigabe?','Quale scheda indica l’autorizzazione concessa nel gioco?'],['Un Sorriso sulla Strada','Un Sorriso sulla Strada'],['Getunte Abschlepper','Carri attrezzi personalizzati']]]
]){
 vm.runInContext('akLanguage='+JSON.stringify(locale),context);
 for(const [input,expected] of checks)assert.equal(t(input),expected,input);
}
assert(source.includes('data-ak-lang="ro"'));assert(source.includes('data-ak-lang="it"'));
console.log('PASS Romanian and Italian core menus, quiz, tuning, and title preservation');
