# Auto Klevenz – Einsatzheld · Update 2.0.7

Vollständiges Worker-Projekt inklusive bisheriger Spielgrafik, Mechanikern, DK-Coding und Update-Hinweis. Enthält Classic und Comic, freiwillige E-Mail-Anmeldung mit Passwort, Spielercodes, Cloud-Spielstand und geschützte Spielerstatistik. Bei bestehendem Projekt genügt das vollständige Hochladen per GitHub Desktop; die D1-Datenbank und den ADMIN_TOKEN nicht löschen.

## 1. D1-Datenbank für eine Neuinstallation anlegen
**Bestehendes Deployment:** Diesen Schritt überspringen. Die E-Mail-Tabellen werden beim ersten Login automatisch ergänzt; bestehende Spieler bleiben erhalten.
1. https://dash.cloudflare.com/ öffnen.
2. Storage & Databases → D1 → Create database.
3. Name: **klevenz-einsatzheld-db**. Eine eigene Datenbank verwenden, nicht die KlevenzOne-Datenbank.
4. Die bereitgestellte Database ID ist bereits in `wrangler.jsonc` eingetragen. Prüfen, ob sie zur neu angelegten Spiel-Datenbank gehört.
5. Im SQL-Editor der D1-Datenbank die Anweisungen aus `schema.sql` ausführen (bei Bedarf einzeln). Alternativ mit Wrangler: `npx wrangler d1 execute DB --remote --file=schema.sql`.

## 2. Neues GitHub-Repository
Empfohlen: ein separates Repository **klevenz-einsatzheld-cloud**, damit die bisherige GitHub-Pages-Webseite und ihr QR-Code unverändert bleiben.
Alle Dateien und Ordner aus diesem ZIP ins Stammverzeichnis des Repositorys hochladen. Die Root-Verzeichnisse sind `public`, `src`, `tests` und die Dateien `wrangler.jsonc`, `package.json`, `schema.sql`, `README.md`. Nicht das ZIP selbst hochladen.

## 3. Cloudflare Worker
Workers & Pages → neue Anwendung/Worker → GitHub-Repository verbinden. Worker-Name muss dem Namen in `wrangler.jsonc` entsprechen: `klevenz-einsatzheld-cloud`. Root: Repository-Hauptverzeichnis. Deploy-Befehl: `npx wrangler deploy`. Alternativ nach `npm install` und `npx wrangler login` lokal `npx wrangler deploy`.
Cloudflare stellt die öffentliche URL des Workers bereit. Erst nach erfolgreichem Deploy kann man die tatsächliche URL prüfen.

## 4. Geschäftsführer-Zugang
In den Worker-Einstellungen unter Variables and Secrets einen **Secret** erstellen:
- Name: `ADMIN_TOKEN`
- Wert: ein selbst erzeugter, zufälliger Zugangsschlüssel mit mindestens 32 Zeichen, z. B. aus einem Passwortmanager. Nicht ins GitHub-Repository oder in den Chat kopieren.
- Alternativ lokal: `npx wrangler secret put ADMIN_TOKEN`.
- Die Admin-Seite befindet sich unter `/admin` auf der tatsächlichen Worker-Adresse. Sie fragt diesen Schlüssel ab. Nur die aggregierten Statistiken sind zugriffsgeschützt, die Anmeldemaske ist öffentlich erreichbar.
- Für den produktiven Zugriff zusätzlich Cloudflare Access auf /admin und /api/admin/* oder andere geeignete Sicherheitsmaßnahmen prüfen. Der Admin-Schlüssel bleibt auch dann erforderlich.

## 5. Funktionstest
- /api/health → {"ok":true}; andernfalls D1-Bindung und schema.sql prüfen.
- Spiel öffnen, Konto ohne E-Mail erstellen. Spielercode sicher kopieren.
- Spiel starten und mindestens einen Einsatz abschließen. Beim Verlassen wird lokal gespeichert; Cloud-Sync erfolgt regelmäßig und beim regulären Verlassen, sofern Internet verfügbar ist.
- Im Spielerkonto eine E-Mail mit Passwort verknüpfen (Erwachsene bzw. Eltern). Auf einem zweiten Gerät oder in privatem Fenster mit dieser E-Mail und demselben Passwort anmelden; denselben Spielstand prüfen. Alternativ weiterhin den Spielercode eingeben. Spielstand sollte verfügbar sein. Bei konkurrierenden Änderungen wird beim nächsten Start nach dem gewünschten Spielstand gefragt.
- Mit Admin-Schlüssel /admin öffnen. Registrierung, Heute gespielt (Kalendertag in Berlin), Aktivität der letzten 5 Minuten, neue Konten in 24 h, Tagesstatistik kontrollieren.
- Wiederholte Anmeldung mit demselben Code zählt nicht als neues Konto.
- Aktualisierung ab 30 Sekunden, Anwesenheit per Heartbeat ungefähr alle 60 Sekunden. Nach Schließen des Spiels kann es bis zu fünf Minuten dauern, bis das Konto als inaktiv gilt.
- Die Statistik zählt Konten, keine eindeutig identifizierten Menschen. Mehrfachregistrierungen und automatisierte Anmeldungen sind möglich; vor öffentlicher Bewerbung ggf. Abuse-Schutz/Cloudflare Rate Limits konfigurieren.

## Datenschutz und Grenzen
Anmeldung ohne echten Namen, Geburtsdatum oder E-Mail bleibt möglich. Bei freiwilliger E-Mail-Anmeldung speichert die Datenbank zusätzlich den Hash der E-Mail, eine gesalzene Passwortableitung und zeitlich begrenzte Sitzungsschlüssel-Hashes. Keine E-Mail-Bestätigung oder E-Mail-Passwort-Zurücksetzung, da kein Maildienst eingerichtet ist. Persönlichen Spielercode als Backup sicher aufbewahren. Die Datenbank speichert außerdem Hash des Codes, zufällige Konto-ID, Spielstand und Aktivitätszeitpunkte. Spielname und Altersgruppe werden nicht synchronisiert. Konto-Löschung über Spielerkonto im Startmenü. Die Datenschutzinfoseite ist ein Entwurf, der vor öffentlicher Veröffentlichung insbesondere um vollständige Betreiber-/Kontakt-/Hosting-/Aufbewahrungsangaben ergänzt und geprüft werden muss.
Internet ist zum Anmelden erforderlich. Bei kurzzeitigem Ausfall während des Spiels bleibt der aktuelle Spielstand lokal gesichert. Zugriff auf den lokalen Spielstand von GitHub Pages ist auf der neuen Cloudflare-Domain technisch nicht automatisch möglich, da Browser-Speicher an die jeweilige Domain gebunden ist. Das alte Spiel bleibt unverändert; für eine Übernahme von dort wäre ein gesonderter Export/Import sinnvoll.
Der Admin-Zugangsschlüssel ist NICHT in den Dateien enthalten. Bei einem verknüpften Konto kann man sich auch per E-Mail und Passwort anmelden. Sind beide Zugänge verloren, gibt es derzeit keine automatische Wiederherstellung.

## Lokale Tests
Node 22+ (node:sqlite erforderlich): `node --test tests/*.test.mjs`. Diese verwenden lokale Testdaten und simulierte D1-/Browser-APIs; es wurde noch kein Live-Cloudflare-Deploy oder Smartphone-Browsertest durchgeführt.

Version 0.9.30: Die silbernen Fahrzeuge der roten Stützpunkte haben Comic-Fahrzeugkarten desselben Typs wie die gelben Fahrzeuge.

Version 0.9.31: Eigenständiger Lkw mit sichtbarer Hubbrille hinter dem Schwerlast-Abschleppwagen, visuelle Nachführung in Kurven und angepasste Kamera. Die Kollisions-/Fahrphysik bleibt die des Abschleppers.

Version 0.9.32: Safari-Viewport mit dynamischen Browserleisten, Safe Areas, Querformat auch auf Touch-Tablets, kleinere HUD-Elemente, scrollbare Dialoge und Hinweis auf Home-Bildschirm bei nicht verfügbarem Vollbild. Keine DB-Schemaänderung. Bei bestehendem Deployment genügt der Austausch von public/index.html, public/game.js und public/sw.js.

Neu 2.0.8: Gemeinsamer Ton-Schalter für beide Versionen im Versionsmenü, Ladebildschirm, HUD und Pausenmenü. Alle Audiokanäle werden sofort stummgeschaltet; die Einstellung bleibt lokal gespeichert. Einzelne Ton-Einstellungen bleiben erhalten. Classic Build 0.9.34, Comic Build 2.0.8. Worker und Datenbank unverändert.
