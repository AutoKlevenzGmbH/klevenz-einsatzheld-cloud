# Auto Klevenz PRO: verbindliche Grafikvorgaben
- Fahrkamera immer exakt 90° senkrecht von oben; freigestellte Fahrzeuge ohne rechteckige Hintergründe.
- Jede Auf- und Abladesimulation als sichtbare, durchgehend animierte Extreme-Comic-Szene mit plastischer Tiefenwirkung, große Seitenansicht plus Draufsicht. Kein Rückfall auf vereinfachte Fahrzeug-Platzhalter.
- Ausgewählten Comic-Fahrer als gut sichtbare Ganzkörperfigur im Einsatz und im zweiten Ansichtsbereich, Gesicht und Kleidung des ausgewählten Fahrers. Auto-Klevenz- und DK-Coding-Logo beibehalten.
- Kronau gelb, St. Leon-Rot silber mit roten Akzenten, Legende gold. Original-Logos, realistische Fahrzeugproportionen, Räder drehen beim Rollen, Hydraulik, niedrige Plattform und Hubbrillenachsen korrekt.
- Kein Update darf bestehende bestätigte Funktionen entfernen; bei neuen Gebäuden Straßenflächen frei halten.
- Vor Freigabe: alle Fahrzeugtypen beider Standorte mit mehreren Animationsphasen auf tatsächlichen gerenderten Bildern prüfen. Bestehende Kamera-, Geometrie-, Konto-, Audio-, Bau- und Speichertests ausführen.

## 2.2.0 – zusätzlicher Abnahmestandard
- Bildillustration wird als solche gekennzeichnet und hat drei Phasen; die tatsächliche Bergungsgeometrie läuft parallel. Wechsel in große kontinuierliche Live-Ansicht ohne Neustart. Beim Abladen am eigenen Hof, nachts oder bei Schnee wird zunächst die tatsächliche Live-Szene angezeigt.
- Seitenansicht darf nicht mit der Kartenkamera gekoppelt sein. Bei Pkw/Schwerlast ist der Mittelpunkt der Vorderachse ab Aufnahme identisch mit dem Hubbrillen-Pivot, inklusive Drehung um die Hinterachse. Kundenfahrzeug und Transportfahrzeug in plausibler Größe.
- 90 gerenderte Canvas-Phasen (fünf Fahrzeugarten, drei Farben, Aufladen/Abladen, jeweils drei Zeitpunkte). Weitere 40 gerenderte Vergleichsbilder beider Ansichtsmodi.
- Die Comic-Bilder sind exemplarische Illustrationen; tatsächlicher Fahrzeugtyp, Bewegung, Wetter und Betriebshof werden in Live-Simulation angezeigt.
- 27 automatisierte Tests einschließlich mehr als 300 numerischer Vorderachs-/Hubbrillen-Stützpunkte; Prüfung der vorhandenen Bauplatzregeln, Konten, Musik, Wetter, Alterslogik, Kamera, Fahrzeugmodelle und Speichermigration. Physischer iPhone-/Safari-Test und Live-Cloudflare-Deploy müssen noch vor Ort erfolgen.

## 2.2.1 – iPhone und Hubbrille
- Apple-Touch-Geräte starten einmalig mit 74 % Helligkeit. Tages-Fahransicht nach Wetter, Verkehr und eigenem Fahrzeug als einheitliche Ebene korrigieren; Nacht, Bergungs-Canvas und Menüs bleiben unverändert. Geräte-lokaler Regler unter Hilfe bleibt erhalten. Alte Apple-Landschaftseinstellung wird nicht weiterverwendet.
- Pkw/Lkw bleiben bei der Aufnahme am ursprünglichen Ort. Abschleppwagen setzt zurück, Radhalter der Hubbrille schließen um die Vorderräder, Sicherung wird sichtbar, danach wird angehoben; Abladen in umgekehrter Reihenfolge. Beide Ansichten synchron; aktuelle Live-Comic-Szene groß als Standard.
- 24 gerenderte Bergungsphasen (Kronau, St. Leon-Rot, Pkw/Lkw, Auf-/Abladen) sowie numerische Geometrietests. Ein echter iPhone-Test durch den Nutzer ist weiterhin erforderlich.

2.2.2: große Comic-Bergungsdarstellung und Rückkehrbutton in Freischaltungen; bestehende Fahrgrafik, Physik, Audio, Aufträge, Fortschrittsregeln und Spielstände bleiben unverändert. Künftige Updates nur an ausdrücklich beauftragten Funktionen.
