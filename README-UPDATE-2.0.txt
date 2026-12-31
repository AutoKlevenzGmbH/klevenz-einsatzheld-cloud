AUTO KLEVENZ – EINSATZHELD | DOPPELVERSION 2.0.7

1. ZIP entpacken. In GitHub Desktop das bestehende Cloudflare-Repository öffnen.
2. Inhalt (public, src, tests, wrangler.jsonc, package.json, schema.sql, README) in dessen Hauptordner kopieren und Dateien ersetzen. Den .git-Ordner nicht löschen!
3. Commit: Update 2.0.7 - E-Mail-Konto und Comic-Kran
4. Push origin. Cloudflare Deploy grün abwarten.
5. Unter https://klevenz-einsatzheld-cloud.dennisselecta.workers.dev/ beide Versionen starten.

Vor dem Update vorhandenes Repo sichern. D1-Bindung und ADMIN_TOKEN bleiben unverändert. Die neuen E-Mail-Tabellen werden beim ersten Login automatisch angelegt (schema.sql enthält auch die Definitionen). Keine Löschung oder Neuinitialisierung der bestehenden D1-Datenbank nötig: alte Classic-Spielstände werden automatisch im vorhandenen Datenbankfeld erhalten, Comic hat einen separaten Speicher. Der gemeinsame Spielercode bleibt. Admin-Statistik zählt weiterhin Spielerkonten.

Prüfung: Mit bisherigem Code Classic öffnen, Spielstand prüfen, Comic neu starten und danach Classic wieder öffnen. Alte Version: Build 0.9.33, Comic: Build 2.0.7. Neue Versionen wurden lokal getestet, Live-Deploy und Safari/Android bitte am Gerät prüfen.

Zoom-Update: Comic-Fahrkamera 14 % weiter herausgezoomt, Classic unverändert. Bereits vorhandene Worker-Datei nicht ersetzen, wenn nur das Zoom-Paket verwendet wird.

Neu 2.0.3: Lkw-Dachansicht passend zur Fahrkamera; Hubbrille mit festem Vorderachspunkt, gerade Ausrichtung auf gerader Strecke und Knickwinkel in Kurven. Beide Bergungsansichten werden live gezeichnet (Draufsicht + Seitenansicht); Classic und Worker bleiben unverändert.

Neu 2.0.3: Safari-Viewport-Ereignis in Comic korrigiert, iPhone/iPad Canvas-Auflösung begrenzt, 30 FPS Zielrate, Joystick-Fallback und Safe-Area-Layout. Echte Hardware bitte testen. Worker, Datenbank und Spielstände unverändert.

Neu 2.0.4: Comic-Fahransicht mit senkrechter Dachprojektion, keine perspektivischen Fahrzeug- oder Fassaden-Sprites während der Fahrt. Comic-Bergungsbilder, Spielstände, Worker und D1 bleiben erhalten.


Neu 2.0.5: Comic-Falschparker vor Einfahrten, neues kompaktes Pkw-Hubbrillenfahrzeug (gelb/silber), gelenkiger Transport, Aufnehmen/Absenken mit Hydraulikgeräusch, größere Bergungsdarstellung, neue orthografische Comic-Sprites und Dächer. Comic-Spielstand und Classic unverändert kompatibel. Die Konzeptgrafik ist kein 1:1-Spielscreen; bewegliche Sprite-Grafik verwendet die bestehende Straßenkarte.

Neu 2.0.6: Eigener Fahrer zum Start; Mitarbeiter nach 20, 40, 60, 80, 100, 125, 150 Abschleppungen, letzter Mitarbeiter pro neuem Spielstand zufällig. Geheime Legende C. Yanbul nach 250 Einsätzen, Goldregen, automatisch passende goldene Fahrzeugausführung, Bonus 20 %. Chef-Panne als Sonderauftrag, neue Hubbrillen-Fahrzeugbilder. Classic bleibt unverändert. Bestehende alte Freischaltungen bleiben erhalten.

Neu 2.0.7: Freiwillige E-Mail-Anmeldung mit Passwort (mindestens 10 Zeichen), alternativ unverändert Spielercode. Bestehende Konten können im Spielerkonto eine E-Mail verknüpfen, ohne ihren Fortschritt zu verlieren. Keine E-Mail-Bestätigung oder Passwort-Zurücksetzung per E-Mail ohne Maildienst; Spielercode sicher aufbewahren. Anmeldungen auf mehreren Geräten nutzen denselben Cloud-Spielstand. Comic: Hauptstützpunkte Kronau/St. Leon-Rot rund 880 statt 303 Karteneinheiten auseinander, alte Fahrzeugpositionen bei Bedarf auf die vorhandene Straße zurückgesetzt. Comic-Kranwagen als eigene orthografische Sprites in gelb, silber/rot und gold.

Neu 2.0.8: Gemeinsamer Ton-Schalter für beide Versionen im Versionsmenü, Ladebildschirm, HUD und Pausenmenü. Alle Audiokanäle werden sofort stummgeschaltet; die Einstellung bleibt lokal gespeichert. Einzelne Ton-Einstellungen bleiben erhalten. Classic Build 0.9.34, Comic Build 2.0.8. Worker und Datenbank unverändert.
