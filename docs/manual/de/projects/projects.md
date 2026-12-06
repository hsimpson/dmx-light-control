# Projekte

Ein Projekt enthält alles für ein Lichtsetup: die gepatchten Fixtures, Funktionen, die virtuelle Konsole, Shows und Ein-/Ausgabe-Geräte. In der Projektliste legen Sie Projekte an, benennen sie um, löschen und öffnen sie. Dort bringen Sie auch alle Projekte als eine Datei auf einen anderen Computer.

![Die Projektliste mit drei Projekten und den Schaltflächen zum Hinzufügen, Importieren und Exportieren von Projekten](images/projects-list.png)

## Inhalt

- [Projekt anlegen](#projekt-anlegen)
- [Projekt umbenennen](#projekt-umbenennen)
- [Projekt löschen](#projekt-löschen)
- [Projekt öffnen](#projekt-öffnen)
  - [Tabs eines Projekts](#tabs-eines-projekts)
- [Export und Import](#export-und-import)
  - [Projekte exportieren](#projekte-exportieren)
  - [Projekte importieren](#projekte-importieren)
- [Einschränkungen](#einschränkungen)

## Projekt anlegen

1. Klicken Sie auf **Projekt hinzufügen**.
2. Geben Sie einen **Name** ein.
3. Klicken Sie im Dialog auf **Projekt hinzufügen** oder drücken Sie die Eingabetaste.

![Der Dialog zum Hinzufügen eines Projekts](images/projects-create.png)

Das neue Projekt erscheint am Ende der Liste mit Erstellungs- und Änderungszeit (**Erstellt am**, **Aktualisiert am**). Die Schaltfläche bleibt deaktiviert, solange der Name leer ist.

## Projekt umbenennen

1. Klicken Sie am Ende der Zeile des Projekts auf das Stift-Symbol (**Projekt umbenennen**).
2. Ändern Sie den **Name**.
3. Klicken Sie auf **Speichern** oder drücken Sie die Eingabetaste.

**Speichern** bleibt deaktiviert, bis sich der Name vom bisherigen unterscheidet.

## Projekt löschen

1. Klicken Sie am Ende der Zeile des Projekts auf das Papierkorb-Symbol (**Projekt löschen**).
2. Bestätigen Sie **Projekt löschen?** mit **Projekt löschen**. **Abbrechen** behält das Projekt.

Beim Löschen eines Projekts werden auch seine Fixtures, Szenenobjekte, Funktionen und Shows gelöscht. Das lässt sich nicht rückgängig machen. Möchten Sie vorher eine Kopie behalten, nutzen Sie [Projekte exportieren](#projekte-exportieren).

## Projekt öffnen

Klicken Sie auf die Zeile eines Projekts. Das Projekt öffnet sich im Tab **Geräte**, mit dem Projektnamen als Überschrift. Jeder Tab hat eine eigene Adresse, Sie können also einen Tab als Lesezeichen speichern.

Mit dem Öffnen wird das Projekt auf dem Server zum aktiven Projekt: Seine virtuelle Konsole spielt, und seine Ein-/Ausgabe-Geräte verbinden sich. Es ist immer nur ein Projekt aktiv.

### Tabs eines Projekts

Die Tabs liegen von links nach rechts oben im Projekt:

- **Geräte**: Fixtures mit Kanalmodus und DMX-Adresse patchen. Siehe [Geräte](fixtures.md).
- **Funktionen**: die Funktionen des Projekts bauen und bearbeiten. Siehe [Sequenz](../functions/sequence.md) und [RGB-Matrix](../functions/rgb-matrix.md).
- **Universumsansicht**: sehen, welche DMX-Adressen gepatcht und welche frei sind. Siehe [DMX-Ansicht und Universumsansicht](dmx-view.md).
- **DMX-Ansicht**: dieselben Live-Werte, pro Gerät dargestellt. Siehe [DMX-Ansicht und Universumsansicht](dmx-view.md).
- **2D-Ansicht**: zeigt „Diese Ansicht ist noch nicht verfügbar.“
- **3D-Ansicht**: den Raum einrichten und Fixtures und Szenenobjekte platzieren. Siehe [2D-Ansicht und 3D-Ansicht](views.md).
- **Virtuelle Konsole**: die Bedienoberfläche, die Sie live spielen. Siehe [Virtuelle Konsole](../virtual-console/virtual-console.md).
- **Show-Manager**: Funktionen auf einer Zeitleiste zur Musik timen. Siehe [Show-Manager](../show-manager/show-manager.md).
- **Ein-/Ausgabe**: DMX-Interfaces, MIDI-Controller, einen Audioeingang und einen Audioausgang verbinden. Siehe [Ein-/Ausgabe](input-output.md).

![Der Projektname über den Tabs des Projekts](images/projects-tabs.png)

## Export und Import

Export und Import arbeiten immer mit allen Projekten auf einmal. Damit sichern Sie Ihre Projekte oder bringen sie auf einen anderen Computer.

### Projekte exportieren

Klicken Sie auf **Projekte exportieren**. Ihr Browser lädt `projects.zip` herunter. Die Datei enthält jedes Projekt mit seinen Fixtures, Szenenobjekten, Funktionen, der virtuellen Konsole, den Ein-/Ausgabe-Einstellungen und Shows sowie das Audio der Shows. Die Datei kann groß werden: Eine Stunde Show-Audio braucht etwa 690 MB.

Die Datei enthält weder den Fixture-Katalog noch die MIDI-Mappings, nur Verweise darauf. Um Projekte auf einen anderen Computer zu bringen, exportieren Sie die [Fixtures](../catalog/fixtures.md) und die [MIDI-Mappings](../catalog/midi-mappings.md) und importieren sie dort zuerst. Sonst schlägt der Projektimport für jedes Fixture fehl, das im Katalog fehlt, und MIDI-Controller verlieren ein Mapping, das es dort nicht gibt.

### Projekte importieren

1. Klicken Sie auf **Projekte importieren**.
2. Wählen Sie eine `projects.zip`, die die App exportiert hat.

Während die Datei hochgeladen und importiert wird, zeigt die Schaltfläche eine Ladeanzeige. Danach aktualisiert sich die Liste, und **Projekte importiert** erscheint mit dem Dateinamen.

Ein Import ordnet jedes Projekt der Datei einem vorhandenen Projekt über seine ID oder seinen Namen zu:

- Ein passendes Projekt wird aktualisiert. Seine Fixtures, Szenenobjekte, Funktionen, die virtuelle Konsole und die Ein-/Ausgabe-Geräte werden durch die der Datei ersetzt, ebenso seine Shows samt Audio. Shows, die nicht in der Datei stehen, werden gelöscht.
- Ein Projekt ohne Treffer wird hinzugefügt.
- Projekte, die nicht in der Datei stehen, bleiben unverändert.
- Gehört die ID eines Projekts in der Datei zu einem Projekt und sein Name zu einem anderen, bricht der Import mit einem Fehler ab und ändert nichts.

Schlägt der Import fehl, nennt eine rote Meldung den Grund, zum Beispiel dass die Datei keine gültige Zip-Datei ist.

## Einschränkungen

- Projektnamen müssen eindeutig sein. **Projekt hinzufügen** und **Projekt umbenennen** schlagen fehl, wenn ein anderes Projekt den Namen trägt.
- Ein Import akzeptiert nur `.zip`-Dateien bis 5 GB. Ältere Exporte als `.json` lassen sich nicht mehr importieren.
- Export und Import betreffen immer alle Projekte; einzelne Projekte lassen sich nicht auswählen.
