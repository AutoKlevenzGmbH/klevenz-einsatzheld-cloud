Update 2.1.3 – Grillfest: Dennis mit schlanker, natürlicher Statur, schwarzem Firmenpolo und tätowiertem linkem Arm. Neue optionale WebGL-3D-Fahrgrafik mit echten XYZ-Modellen für Häuser, Stützpunkte und Fahrzeugkörper. 75°-Orthokamera, ursprüngliche 2D-Karte, Bergungen und Spiellogik bleiben; Fallback auf 2,5D bei fehlendem WebGL. Grafikmodus über Pause/Hilfe umschaltbar.

Update 2.1.2 – 75° orthografische 2.5D-Fahransicht mit sichtbaren Fassaden und Fahrzeugseiten; Joystick, Navigation, Wetter und Kamera-Grenzen angepasst. Keine Änderung an Straßen- oder Speicherkoordinaten, Classic und Bergungspanels behalten ihre Ansicht. Grillfest: Dennis mit normaler Statur und tätowiertem linkem Arm.

Team-Event: Der Chef D. Klevenz grillt selbst; alle gezeichneten Teammitglieder tragen rot/gelbe oder schwarze Auto-Klevenz-Arbeitskleidung mit Firmenlogos. Comic-Pizzaabend, Ehrung und Eröffnung ebenfalls mit Firmenkleidung.

Update 2.1.1 – Extreme Comic: neun Pkw mit 18 handillustrierten Sprites, Wohnmobil in zwei Ansichten, neue Bauwerk- und Eventgrafiken; 11 geprüfte Baugrundstücke abseits von Straßen und Hofzufahrten, iPhone-Landschaft 85% als neuer Standard, Hinweis nur bei neuer verfügbarer Freischaltung, Räder drehen beim Rollen auf und vom Plateau bzw. Transporter. Bestehende Spielstände und D1 bleiben erhalten.

Update 2.1.0 – Großes PRO-Unternehmensupdate: animierter vierstufiger Stützpunktbau mit Eröffnungsfeier und Team, neun eigenständige Pkw-Formen, Wohnmobil, Überraschungsaufträge, Team-Großeinsätze, Mietwagenübergabe, wiederkehrende Kunden, DK-Coding-Spieltraining, Betriebsausbau sowie Einsatzpokale für 100/250/500/1000 Einsätze. Achterzug: zwei wechselnde fiktive Touren im Elsass. Bestehende Spielstände, Classic, Radio und Cloudflare D1 bleiben erhalten. Keine D1-Migration.

Update 2.0.31 – PRO: Bau & Freischaltungen mit Comic-Vorschau, Fortschrittsanzeige und fehlenden Einsätzen/KT; sechs generische Pkw-Klassen, konstante Fahrzeugform bei Bergung und Transport; wiederholte Fahrzeugwahl korrigiert. Classic, bestehende Datenbank, Spielstände und iPhone-Helligkeit unverändert.

Update 2.0.30 – PRO: iPhone/iPad-Karte standardmäßig 55 % Helligkeit, lokal einstellbar von 25 bis 100 % über das Fragezeichen (Pause/Hilfe). Fahrzeuge, HUD und Nacht bleiben unverändert. Alle bisherigen Werkstattparkplätze bleiben erhalten.

Update 2.0.29 – PRO: Vereinbarte DK-Coding- und Werkstattabholungen auf Kundenparkplätzen, inklusive Zufahrt, Ladezone, Navigation und Auftragsvorschau. Echte Pannen und Unfälle bleiben unverändert.

Update 2.0.28 – PRO: iPhone/iPad-Landschaftskorrektur für Tag und Winter, Nacht unverändert. Fahrzeuge, HUD, Menüs und andere Geräte bleiben unverändert.

Update 2.0.27 – PRO: Werkstatt-Schnellverladung, normale Übergabe, sichtbare Quizkarten, Audio-Wiederaufnahme, Schnee auf Dächern und klare Tagesansicht. Klassik und bestehende Spielstände bleiben kompatibel.

2.0.26 – PRO: Radio-Hinweis mit großem Verstanden-Button; kein automatisches Ausblenden, nach Menü und Drehung erneut sichtbar bis ausdrücklich bestätigt. Keine D1-Migration.

2.0.25 – PRO: dezente instrumentale Hintergrundmusik bei Radio aus; Radio an schaltet diese sofort aus. Eigener Regler, Hauptton, Funk/Genuschel und Motor-/Arbeitsgeräusche bleiben getrennt. Keine D1-Migration.

2.0.24 – Reifen- und Batterie-Werkstatttransporte mit M. Beinlich und T. Fieser, kurze Werkstattsimulation, Kundenabholung, mehr Abwechslung ab Einsatz 6, Leistungs- und Freischaltungsübersicht beim Start. Keine D1-Migration.

2.0.23 – Beide Ladebildschirme ohne die zwei zusätzlich eingefügten Standortlogos. Das Comic-Ladebild, Warnlichter und Unternehmenslogos im Spiel bleiben erhalten.

2.0.22 – Karriere & Abenteuer: verschiedene Einstiegsaufträge, echte zwei Pkw-Transporte, saisonale Ereignisse, Sammelalbum, Mini-Aufgaben, freiwillige anonyme Bestenliste für 18+, leisere Effekte bei Radio an. Cloud-Speicherprüfung für alle PRO-Zusatzfelder korrigiert. Keine D1-Migration.

2.0.21 – Comic-Genuschel bei ausgeschaltetem Radio; kurze Funkzeichen bei Musik, kein Genuschel bei eingeschaltetem Radio. Getrennte Lautstärke und Gesamtton bleiben erhalten.

2.0.20 – Update-Prüfung in beiden Editionen, mit Jetzt aktualisieren/Später und vorheriger Sicherung des Spielstands. Comic-Radio startet ausgeschaltet; einmaliger Sprechblasen-Tipp beim Fahren.

2.0.19 – Radio: Button „Unsere Songs herunterladen“ mit vier separaten MP3-Downloads. Alle Songs sind auch ohne aktivierten Ton herunterladbar.

2.0.18 – Comic-Kranbergung: separat animierte Kransegmente, Stützfüße, synchronisierte Drauf- und Seitenansicht, niedrigeres Plateau.

AUTO KLEVENZ PRO | Vollständiges Cloudflare-Update 2.0.24
1. ZIP entpacken. In GitHub Desktop das bestehende Repository für klevenz-einsatzheld-cloud öffnen.
2. Inhalt des ZIP (public, src, tests, wrangler.jsonc, package.json, schema.sql, README-Dateien, .gitignore) in den Repository-Hauptordner kopieren. Vorhandene Dateien ersetzen. Den .git-Ordner nicht löschen.
3. Summary: Update 2.0.24 - Werkstatt und Karriereübersicht
4. Commit to main, Push origin. Cloudflare Deploy grün abwarten.
5. Spiel starten: https://klevenz-einsatzheld-cloud.dennisselecta.workers.dev/
6. PRO auswählen. Im Ladebildschirm mit Ton starten, Motorstart prüfen. Im Spiel ♫ öffnen und 4 Titel, Lautstärke und Radio AUS testen. Auf- und Abladen: Musik läuft leiser weiter. Classic mit bisherigem Konto prüfen.
Keine D1-Neuinitialisierung! Die vorhandene Datenbank und ADMIN_TOKEN in Cloudflare bleiben unverändert. Kein neuer Worker nötig.
Hinweis: Die vier Musikdateien werden nicht beim ersten Laden des Service Workers vorab heruntergeladen; sie laden bei Wiedergabe. Die ZIP-Datei enthält die Originaldateien.
Neue PRO-Version: 2.0.24. Classic unverändert. Online-Konten, Admin-Statistik und bestehende Spielstände unverändert im Code.
21 lokale automatisierte Tests prüfen Programmlogik und API mit Testdaten (alle bestanden). Kein Live-Deploy und kein Browser- oder Mobilgerät-Praxistest.

NEU seit 2.0.12:
- Neue Comic-Grafiken: detailliertere Dächer/Bäume, Stützpunkte, Fahrzeuge in Draufsicht, 12 Comic-Fahrzeugauswahlbilder, freigestellte Logos.
- Vier vom Betreiber bereitgestellte Radiosongs, Titelwahl, Mix, vorher/nachher, gespeicherte Einstellungen, separates Radio Aus.
- Lauterer Musikmix, gezielte Lautstärkeregelung für Motor, Arbeitsgeräusche, Funk, Musik, Hupe/Sirene. Automatische Absenkung bei Meldungen und Warnsignalen.
- Intro mit 4,5 Sekunden LKW-Motorstart, überspringbar. Lautloser Start möglich.
- Radio spielt bei Verladung weiter; etwas leiser als bei Fahrt.
- Ladebildschirm erklärt ♫ Radio, 🔊 Gesamtton und ? einzelne Geräuschregler.

BISHERIGE ENTWICKLUNG:
AUTO KLEVENZ – EINSATZHELD | DOPPELVERSION 2.0.12

1. ZIP entpacken. In GitHub Desktop das bestehende Cloudflare-Repository öffnen.
2. Inhalt (public, src, tests, wrangler.jsonc, package.json, schema.sql, README) in dessen Hauptordner kopieren und Dateien ersetzen. Den .git-Ordner nicht löschen!
3. Commit: Update 2.0.12 - Auto Klevenz PRO
4. Push origin. Cloudflare Deploy grün abwarten.
5. Unter https://klevenz-einsatzheld-cloud.dennisselecta.workers.dev/ beide Versionen starten.

Vor dem Update vorhandenes Repo sichern. D1-Bindung und ADMIN_TOKEN bleiben unverändert. Die neuen E-Mail-Tabellen werden beim ersten Login automatisch angelegt (schema.sql enthält auch die Definitionen). Keine Löschung oder Neuinitialisierung der bestehenden D1-Datenbank nötig: alte Classic-Spielstände werden automatisch im vorhandenen Datenbankfeld erhalten, Comic hat einen separaten Speicher. Der gemeinsame Spielercode bleibt. Admin-Statistik zählt weiterhin Spielerkonten.

Prüfung: Mit bisherigem Code Classic öffnen, Spielstand prüfen, Comic neu starten und danach Classic wieder öffnen. Alte Version: Build 0.9.33, PRO: Build 2.0.12. Neue Versionen wurden lokal getestet, Live-Deploy und Safari/Android bitte am Gerät prüfen.

Zoom-Update: Comic-Fahrkamera 14 % weiter herausgezoomt, Classic unverändert. Bereits vorhandene Worker-Datei nicht ersetzen, wenn nur das Zoom-Paket verwendet wird.

Neu 2.0.3: Lkw-Dachansicht passend zur Fahrkamera; Hubbrille mit festem Vorderachspunkt, gerade Ausrichtung auf gerader Strecke und Knickwinkel in Kurven. Beide Bergungsansichten werden live gezeichnet (Draufsicht + Seitenansicht); Classic und Worker bleiben unverändert.

Neu 2.0.3: Safari-Viewport-Ereignis in Comic korrigiert, iPhone/iPad Canvas-Auflösung begrenzt, 30 FPS Zielrate, Joystick-Fallback und Safe-Area-Layout. Echte Hardware bitte testen. Worker, Datenbank und Spielstände unverändert.

Neu 2.0.4: Comic-Fahransicht mit senkrechter Dachprojektion, keine perspektivischen Fahrzeug- oder Fassaden-Sprites während der Fahrt. Comic-Bergungsbilder, Spielstände, Worker und D1 bleiben erhalten.


Neu 2.0.5: Comic-Falschparker vor Einfahrten, neues kompaktes Pkw-Hubbrillenfahrzeug (gelb/silber), gelenkiger Transport, Aufnehmen/Absenken mit Hydraulikgeräusch, größere Bergungsdarstellung, neue orthografische Comic-Sprites und Dächer. Comic-Spielstand und Classic unverändert kompatibel. Die Konzeptgrafik ist kein 1:1-Spielscreen; bewegliche Sprite-Grafik verwendet die bestehende Straßenkarte.

Neu 2.0.6: Eigener Fahrer zum Start; Mitarbeiter nach 20, 40, 60, 80, 100, 125, 150 Abschleppungen, letzter Mitarbeiter pro neuem Spielstand zufällig. Geheime Legende C. Yanbul nach 250 Einsätzen, Goldregen, automatisch passende goldene Fahrzeugausführung, Bonus 20 %. Chef-Panne als Sonderauftrag, neue Hubbrillen-Fahrzeugbilder. Classic bleibt unverändert. Bestehende alte Freischaltungen bleiben erhalten.

Neu 2.0.7: Freiwillige E-Mail-Anmeldung mit Passwort (mindestens 10 Zeichen), alternativ unverändert Spielercode. Bestehende Konten können im Spielerkonto eine E-Mail verknüpfen, ohne ihren Fortschritt zu verlieren. Keine E-Mail-Bestätigung oder Passwort-Zurücksetzung per E-Mail ohne Maildienst; Spielercode sicher aufbewahren. Anmeldungen auf mehreren Geräten nutzen denselben Cloud-Spielstand. Comic: Hauptstützpunkte Kronau/St. Leon-Rot rund 880 statt 303 Karteneinheiten auseinander, alte Fahrzeugpositionen bei Bedarf auf die vorhandene Straße zurückgesetzt. Comic-Kranwagen als eigene orthografische Sprites in gelb, silber/rot und gold.

Neu 2.0.8: Gemeinsamer Ton-Schalter für beide Versionen im Versionsmenü, Ladebildschirm, HUD und Pausenmenü. Alle Audiokanäle werden sofort stummgeschaltet; die Einstellung bleibt lokal gespeichert. Einzelne Ton-Einstellungen bleiben erhalten. Classic Build 0.9.34, Comic Build 2.0.8. Worker und Datenbank unverändert.

Neu 2.0.9 (nur Comic): längere Anfahrt mit routenbasiertem Abfahrtsstützpunkt, illustriertes Schwerlastfahrzeug und Lkw-Dachdetails, Hupe H/Knopf und Unfall-Sirene am Auftrag und Einsatzort (Ton-Schalter gilt), grün markierte Fahrzeugwahl U6 ohne Strafe, Wetter/Nacht, fiktive Baustellenumleitungen, Teamfahrzeug, neue Auftragsvarianten, Tank/Pflege, Sterne, Tagesziel, langfristige Karrierestufen und Fahrzeug-Upgrades. Zusatzwerte im bisherigen Cloud-Spielstand; kein D1-Schemawechsel. Version 1.0 unverändert.


Neu 2.0.10 – AUTO KLEVENZ PRO:
- Comic-Version umbenannt; Classic 1.0, Worker und D1 bleiben identisch zur 2.0.9.
- Kompakte Auftragsübersicht mit Vorschau und sichtbaren Aktionen. Auf sehr kleinen Displays notfalls scrollfähig.
- Acht-Wagen-Autotransporter ab 120 Einsätzen und freigeschaltetem Südgebiet: fiktive Auslandsmission, vier Abladestellen mit je zwei Pkw und gespeichertem Zwischenstand. Beide Decks in Seitenansicht, obere Ebene und Fahrzeuganzahl während der Fahrt in Draufsicht. Stilisiert.
- Fahrzeugöffnungen nach Berechtigungsprüfung als abstrahierte Spielanimation ohne Öffnungstechniken. Verlorene Schlüssel, Elektronikfehler, Ersatzschlüssel, Steuergeräte und Zündschlösser führen zur gemeinsamen Auto Klevenz Werkstatt mit DK-Coding. Bestehende DK-Coding-Stufen Kronau 45 / St. Leon-Rot 90 Hauptaufträge bleiben.
- Kunden bedanken sich persönlich per Comic-Sprechblase. Werkstatt-Rückmeldungen, Abholbonus und Weitertransport bei nicht reparablen Fahrzeugen bleiben.
- Empfang ab 30, Buchhaltung ab 55, Mietwagen, Teilebestellung, Bonusaufgaben, Teamfeiern (u.a. Grillfest). Neu ergänzte Bürofiguren sind stilisierte Platzhalter, keine Originalporträts.
- Hydraulik, Seilwinde, Sicherungen und Foto-Geräusch variieren je Arbeitsschritt (synthetische Spielgeräusche, keine Originalaufnahmen); leiser Funk, kurzes Genuschel optional und standardmäßig aus, getrennte Lautstärken, Hauptschalter.
- Vorhandene Comic-Art plus neu gezeichnete, vereinfachte animierte Szenen. Kein echtes Navigationsmaterial.
- 16 lokale automatisierte Tests bestanden. Kein Live-Deploy und kein Test auf echten iPhone-/Android-Geräten erfolgt. Nach Upload auf Geräten prüfen; Datenbank nicht neu initialisieren.

Neu 2.0.12 – Comic-Fahrzeug-Grafikupdate:
- 17 eigenständig generierte Fahrzeug-Sprites (Achterzug gelb/silber, getrennte Zugmaschine/Anhänger in Dachansicht, Pkw-Seitenansichten, gelbe/silberne Fahrgestelle, Lkw, Schwerlast, Pannenhilfe, Wohnmobil).
- Fahrzeugwahl und Fahrmodus nutzen die illustrierten Spielgrafiken, keine Original-Fahrzeugfotos in der PRO-Auswahl.
- Beide Verladefenster zeigen Comic-Grafiken. Bewegliches Plateau/Kran/Hydraulik weiterhin live aus dem Spiel.
- Neutral gezeichnete Fahrzeuge, keine bewusst hinzugefügten Fremdmarken; marken- oder designrechtliche Freigabe wurde nicht geprüft.
- Keine Änderung an Classic, Worker, Datenbank oder Spielständen; keine D1-Neuinitialisierung. Für den Live-Test Safari/Android bitte am Gerät prüfen.

2.0.12: Flacheres, nach hinten gleitendes Plateau mit Bodenkontakt; Auf- und Abladen in zwei synchronen Live-Ansichten in der Farbe des Einsatzfahrzeugs (Kronau gelb, St. Leon-Rot silber/rot). Goldene Legende bleibt gold. Original-Logos auch auf Hubbrille, Pannenhilfe und Achterzug. Keine Datenbankmigration.
