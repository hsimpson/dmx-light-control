# 2D-Ansicht und 3D-Ansicht

Der Tab **3D-Ansicht** zeigt Ihr Projekt als 3D-Szene: den Raum, Ihre gepatchten Fixtures und Objekte, die Sie hinzufügen, etwa Boxen und Lichtstative. Sie legen die Raumgröße fest, platzieren und richten die Fixtures aus und sehen ihre Lichtkegel mit den Live-DMX-Werten leuchten. Der Tab **2D-Ansicht** ist noch nicht verfügbar.

![Das Panel Umgebung in der 3D-Ansicht](images/views-environment.png)

## Inhalt

- [2D-Ansicht](#2d-ansicht)
- [3D-Ansicht](#3d-ansicht)
  - [Umgebung einrichten](#umgebung-einrichten)
  - [Fixtures platzieren](#fixtures-platzieren)
  - [Szenenobjekte hinzufügen](#szenenobjekte-hinzufügen)
  - [In der Szene auswählen, verschieben und drehen](#in-der-szene-auswählen-verschieben-und-drehen)
  - [Kamera](#kamera)
  - [Änderungen speichern](#änderungen-speichern)
  - [Live-Licht](#live-licht)
- [Einschränkungen](#einschränkungen)

## 2D-Ansicht

Der Tab **2D-Ansicht** zeigt nur die Meldung „Diese Ansicht ist noch nicht verfügbar.“ Zum Platzieren von Fixtures nutzen Sie die [3D-Ansicht](#3d-ansicht).

## 3D-Ansicht

Öffnen Sie den Tab **3D-Ansicht**. Links sehen Sie die Szene. Das Panel rechts hat drei Bereiche: **Umgebung**, **Szenenobjekte** und **Geräte**.

Positionen sind in Metern angegeben. X verläuft über die Breite des Raums, Y zeigt nach oben und Z verläuft entlang seiner Länge. Der Punkt (0, 0, 0) ist die Mitte des Bodens. Drehungen sind in Grad angegeben.

### Umgebung einrichten

Wählen Sie unter **Umgebung**, was Ihre Fixtures umgibt:

- **Einfacher Boden**: eine flache Bodenplatte und sonst nichts. Das ist die Vorgabe für neue Projekte.
- **Raum**: ein Boden mit linker, rechter und hinterer Wand. Die Vorderseite ist offen. Lichtkegel enden an den Wänden.

Legen Sie **Breite**, **Länge** und **Höhe** des Raums in Metern fest. Jeder Wert reicht von 0,1 bis 200 m; ein neues Projekt startet mit 10 m × 8 m × 5 m. Bei **Einfacher Boden** hat die **Höhe** keine Wirkung auf die Szene. Die Kamera fährt auf die ganze Umgebung, sobald Sie die Umgebung oder eine Größe ändern.

Klicken Sie auf **Speichern**, um Ihre Änderungen zu behalten, siehe [Änderungen speichern](#änderungen-speichern).

### Fixtures platzieren

Der Bereich **Geräte** listet alle Fixtures auf, die Sie im Tab [Geräte](fixtures.md) gepatcht haben. Fixtures hinzufügen oder entfernen können Sie hier nicht.

1. Wählen Sie unter **Ausgewähltes Gerät** ein Fixture. Die Zahl in eckigen Klammern ist die Nummer des Fixtures in der Reihenfolge der DMX-Startadresse, dieselbe wie in der [DMX-Ansicht](dmx-view.md).
2. Geben Sie seine Werte für **Position** und **Drehung** ein oder bewegen Sie es in der Szene, siehe [In der Szene auswählen, verschieben und drehen](#in-der-szene-auswählen-verschieben-und-drehen).
3. Klicken Sie unter **Umgebung** auf **Speichern**.

![Position und Drehung eines ausgewählten Fixtures](images/views-fixture.png)

Der Lichtkegel eines Fixtures zeigt in Richtung seiner Vorderseite. Drehen Sie das Fixture, bis der Lichtkegel dorthin zeigt, wo Sie ihn haben möchten. Mit **Auswahl aufheben** (dem Kreuz im Feld) wählen Sie nichts aus.

### Szenenobjekte hinzufügen

Szenenobjekte stehen für Dinge in Ihrer Location, zum Beispiel eine Bühnenbox oder ein Lichtstativ. Sie erscheinen nur in der 3D-Ansicht und ändern keine DMX-Ausgabe. Ein Lichtkegel endet dort, wo er auf ein Szenenobjekt trifft.

1. Wählen Sie unter **Szenenobjekte** einen **Objekttyp**:
   - „Box“: eine Box, deren Größe Sie ändern können. Sie startet mit 2 m Breite, 0,5 m Höhe und 1 m Länge.
   - „Light stand“: ein Stativ mit fester Größe.
2. Klicken Sie auf **Zur Szene hinzufügen**. Das Objekt steht auf dem Boden in der Mitte des Raums und ist ausgewählt. Es heißt nach seinem Typ: „Box 1“, „Box 2“ und so weiter.
3. Platzieren Sie es wie ein Fixture: Ändern Sie **Position** und **Drehung** oder bewegen Sie es in der Szene.

![Einstellungen eines ausgewählten Szenenobjekts](images/views-scene-object.png)

Ist unter **Ausgewähltes Objekt** ein Objekt gewählt, können Sie:

- Seinen **Name** ändern. Drücken Sie Enter oder verlassen Sie das Feld, um ihn zu übernehmen. Der Name muss im Projekt eindeutig sein und 1 bis 255 Zeichen lang; sonst erscheint „Dieser Name wird in diesem Projekt bereits verwendet“.
- Seine **Breite**, **Länge** und **Höhe** von 0,1 bis 200 m ändern. Nur eine Box lässt sich in der Größe ändern. Bei anderen Objekten steht im Panel „Dieses Objekt hat eine feste Größe.“
- **Skalieren** einschalten, um Griffe zum Ändern der Größe in der Szene zu bekommen. **Skalieren** erscheint nur bei Objekten, deren Größe sich ändern lässt.
- Mit **Löschen** das Objekt entfernen. Es wird sofort und ohne Rückfrage gelöscht.

Hinzufügen, Umbenennen und Löschen eines Objekts wirken sofort. Änderungen an Position, Drehung und Größe brauchen **Speichern**.

### In der Szene auswählen, verschieben und drehen

Klicken Sie in der Szene auf ein Fixture oder ein Objekt, um es auszuwählen. Ein ausgewähltes Element bekommt einen gelben Rahmen und einen Griff zum Verschieben.

- Halten Sie beim Klicken Shift, Strg oder Cmd gedrückt, um ein Element zur Auswahl hinzuzufügen oder wieder zu entfernen. Sie können Fixtures und Objekte gemeinsam auswählen.
- Klicken Sie auf eine leere Stelle, um die Auswahl aufzuheben.
- Die Szene zeigt oben links „T Verschieben“ und „R Drehen“. Klicken Sie in die Szene und drücken Sie dann T, um den Griff zum Verschieben anzuzeigen, oder R, um den Griff zum Drehen anzuzeigen. Ziehen Sie an den Pfeilen oder Ringen des Griffs.
- Sind mehrere Elemente ausgewählt, verschiebt oder dreht der Griff sie alle gemeinsam um ihren gemeinsamen Mittelpunkt.
- Das Seitenpanel zeigt immer das zuletzt ausgewählte Element: Die Felder für **Position**, **Drehung** und Größe ändern nur dieses Element, und **Löschen** entfernt nur dieses Objekt.

Änderungen in der Szene erscheinen in den Feldern des Seitenpanels und umgekehrt.

### Kamera

- Ziehen Sie mit der linken Maustaste, um die Ansicht um die Szene zu drehen.
- Ziehen Sie mit der rechten Maustaste, um die Ansicht seitlich zu verschieben.
- Drehen Sie das Mausrad, um zu zoomen.

Eine kleine Achsenanzeige in der Szene zeigt, wie die Ansicht gedreht ist.

### Änderungen speichern

Klicken Sie unter **Umgebung** auf **Speichern**, um die Umgebung, die Raumgröße sowie Position, Drehung und Größe jedes geänderten Fixtures und Objekts zu sichern. Eine Meldung bestätigt „Umgebung gespeichert“. Geht etwas schief, erscheint „Umgebung konnte nicht gespeichert werden“.

Nicht gespeicherte Änderungen gehen verloren, wenn Sie den Tab **3D-Ansicht** verlassen.

### Live-Licht

Jedes Fixture erscheint mit seinem 3D-Modell, oder mit einem allgemeinen Modell, wenn es keins hat, und einem Kegel für seinen Lichtstrahl. Die Lichtkegel folgen den Live-DMX-Werten, denselben, die Sie in der [DMX-Ansicht](dmx-view.md) sehen. Sie reagieren also, wenn eine Funktion, ein Konsolen-Control oder eine Show Licht sendet. Dafür müssen Sie nicht speichern.

- Farbe: Ein Fixture mit Rot-, Grün-, Blau-, Weiß-, Amber- oder UV-Kanälen mischt seinen Lichtkegel daraus. Ein Fixture mit Farbrad- oder Makrokanal nimmt die Farbe des Bereichs, in dem der Wert liegt, wenn der Bereich einen einfachen Farbnamen wie Red oder Warm white trägt.
- Helligkeit: Ein Dimmerkanal dimmt den Lichtkegel. Ein Fixture ohne Lichtausgabe zeigt keinen Lichtkegel.
- Shutter und Strobe: Ein geschlossener Shutter blendet den Lichtkegel aus. Ein Strobe-Kanal lässt ihn 1- bis 20-mal pro Sekunde blinken.
- Breite: Der Lichtkegel nutzt den Abstrahlwinkel des Fixtures.
- Länge: Ein Lichtkegel endet dort, wo er auf den Boden, eine Wand eines **Raums**, ein Szenenobjekt oder ein anderes Fixture trifft.

## Einschränkungen

- Änderungen an Positionen, Drehungen, Größen und der Umgebung gehen verloren, wenn Sie den Tab **3D-Ansicht** verlassen, ohne auf **Speichern** zu klicken.
- Die **2D-Ansicht** ist noch nicht verfügbar.
- Fixtures fügen Sie im Tab [Geräte](fixtures.md) hinzu und entfernen sie dort, nicht in der 3D-Ansicht.
