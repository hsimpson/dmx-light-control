# Virtuelle Konsole

Der Tab **Virtuelle Konsole** ist die Bedienoberfläche Ihrer Show. Sie platzieren Taster, die Funktionen starten oder Kanäle schalten, Regler, die Kanalpegel setzen, und Rahmen, die sie gruppieren. Sie können alles auf mehrere Seiten verteilen, im ausgekoppelten Fenster mit Maus oder Touch bedienen und an die Pads und Fader eines MIDI-Controllers binden.

![Die Konsole im Wiedergabemodus: ein Rahmen mit zwei Reglern und zwei Tastern sowie zwei Taster, die Funktionen starten](images/console-play.png)

## Inhalt

- [Bearbeitungsmodus und Wiedergabemodus](#bearbeitungsmodus-und-wiedergabemodus)
  - [Ausgekoppeltes Fenster](#ausgekoppeltes-fenster)
- [Änderungen speichern](#änderungen-speichern)
- [Seiten](#seiten)
- [Steuerelemente hinzufügen und anordnen](#steuerelemente-hinzufügen-und-anordnen)
  - [Arten von Steuerelementen](#arten-von-steuerelementen)
  - [Auswählen, verschieben und skalieren](#auswählen-verschieben-und-skalieren)
  - [Kopieren und löschen](#kopieren-und-löschen)
- [Eigenschaften eines Steuerelements](#eigenschaften-eines-steuerelements)
  - [Farben](#farben)
  - [Schrift](#schrift)
- [Rahmen](#rahmen)
  - [Solo-Rahmen](#solo-rahmen)
- [Taster](#taster)
  - [Funktions-Taster](#funktions-taster)
  - [Alles-stoppen-Taster](#alles-stoppen-taster)
  - [Blackout-Taster](#blackout-taster)
  - [Kanal-Taster](#kanal-taster)
- [Regler](#regler)
- [Kanäle eines Steuerelements wählen](#kanäle-eines-steuerelements-wählen)
- [Kanäle und laufende Funktionen](#kanäle-und-laufende-funktionen)
- [MIDI](#midi)
  - [Steuerelement binden](#steuerelement-binden)
  - [Mehrere Controller](#mehrere-controller)
  - [LED-Feedback](#led-feedback)
- [Fehlerbehebung](#fehlerbehebung)
- [Einschränkungen](#einschränkungen)

## Bearbeitungsmodus und Wiedergabemodus

Der Tab **Virtuelle Konsole** ist der Editor. Hier ordnen Sie Steuerelemente an und ändern ihre Einstellungen, aber die Steuerelemente reagieren nicht auf Klicks: Im Editor lässt sich kein Taster drücken und kein Regler bewegen.

Zum Bedienen öffnen Sie das ausgekoppelte Fenster. Es zeigt die Konsole im Wiedergabemodus: dieselben Seiten und Steuerelemente, aber ohne den Bereich **Konsole** und ohne die Symbole zum Hinzufügen und Löschen von Seiten. Jedes Steuerelement reagiert auf Maus und Touch; MIDI funktioniert mit oder ohne Fenster.

Die Werte liegen auf dem Server, nicht im Fenster. Ein Regler, den Sie bewegen, ein Pad, das Sie an einem MIDI-Controller drücken, und eine Funktion, die anderswo startet, erscheinen in jedem offenen Konsolenfenster. Wenn Sie das Fenster schließen, wird nichts ausgeschaltet; das Licht behält seine Werte. Flash-Taster, die Sie halten, wenn das Fenster die Verbindung verliert, werden losgelassen.

### Ausgekoppeltes Fenster

1. Öffnen Sie den Tab **Virtuelle Konsole**.
2. Klicken Sie im Bereich **Konsole** auf das Symbol **Auskoppeln**. Die Konsole öffnet sich in einem eigenen Fenster.
3. Wechseln Sie die Seiten mit den Tabs oben. Mit dem Symbol **Vollbild** rechts neben den Tabs füllt die Konsole den Bildschirm.

Das Fenster spielt nur die gespeicherte Konsole, siehe [Änderungen speichern](#änderungen-speichern). Wenn Sie ein Projekt öffnen, wird es zum aktiven Projekt auf dem Server, und nur die Konsole des aktiven Projekts spielt, siehe [Projekte](../projects/projects.md).

## Änderungen speichern

Änderungen im Editor sind Entwürfe. Klicken Sie unten im Bereich **Konsole** auf **Speichern**, um die ganze Konsole mit allen Seiten zu sichern. Die Schaltfläche ist ausgegraut, solange es nichts zu speichern gibt.

- Das Licht verwendet nur gespeicherte Einstellungen. Nach dem Speichern erscheint die Meldung **Virtuelle Konsole gespeichert**. Der Server lädt die neue Konsole sofort; nichts muss neu gestartet werden. Offene ausgekoppelte Fenster laden sich selbst neu.
- Schlägt das Speichern fehl, erscheint die Meldung **Virtuelle Konsole konnte nicht gespeichert werden**. Eine Seite ohne Namen oder ein Regler, dessen **Untergrenze** über seiner **Obergrenze** liegt, lässt sich nicht speichern.
- Steuerelemente, die Sie entfernt haben, werden losgelassen: Die Kanäle, die sie gesetzt haben, gehen auf 0 zurück.
- Ungespeicherte Änderungen gehen verloren, wenn Sie den Tab verlassen oder die Seite neu laden.

## Seiten

Ein neues Projekt beginnt mit einer Seite, `Page 1`. Mit Seiten trennen Sie Teile einer Show, zum Beispiel eine Seite pro Szene oder je eine für Effekte und für Dimmer.

- Klicken Sie auf das Symbol **Seite hinzufügen** (das Plus) neben den Seiten-Tabs, um eine Seite anzulegen. Sie heißt `Page 2`, `Page 3` und so weiter und ist ausgewählt.
- Klicken Sie auf einen Tab, um diese Seite anzuzeigen.
- Um eine Seite umzubenennen, klicken Sie auf ihren Tab und ändern Sie im Bereich **Konsole** den **Seitenname**.
- Um eine Seite zu löschen, klicken Sie auf das Symbol **Seite löschen** (das Kreuz) auf ihrem Tab. Die Seite und alle ihre Steuerelemente werden ohne Rückfrage gelöscht; das gilt, sobald Sie speichern. Das Kreuz erscheint nur, solange die Konsole mehr als eine Seite hat.

Alle Seiten teilen sich eine **Breite** und **Höhe** des Canvas (1 bis 4096, Standard 1280 mal 720). Klicken Sie auf eine leere Stelle des Canvas oder auf einen Seiten-Tab, um sie im Bereich **Konsole** zu ändern. Ist der Canvas größer als das Fenster, lässt er sich scrollen.

## Steuerelemente hinzufügen und anordnen

### Arten von Steuerelementen

Die Liste **Steuerelement hinzufügen** im Bereich **Konsole** enthält diese Steuerelemente:

| Steuerelement         | Was es tut                                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Rahmen**            | Gruppiert andere Steuerelemente unter einem Titel, siehe [Rahmen](#rahmen).                                               |
| **Taster**            | Startet eine Funktion oder setzt Kanäle, solange Sie ihn halten oder bis Sie ihn erneut drücken, siehe [Taster](#taster). |
| **Regler**            | Setzt den Pegel von Kanälen, siehe [Regler](#regler).                                                                     |
| **Audio-Trigger**     | Lässt Ton Kanäle und Funktionen steuern, siehe [Audio-Trigger](audio-trigger.md).                                         |
| **Globaler Tap**      | Tappt das Tempo für alle laufenden Funktionen, siehe [Globaler Tap](global-tap.md).                                       |
| **Globale Fade-Zeit** | Legt eine Fade-Zeit für jeden Schritt fest, siehe [Globale Fade-Zeit](global-fade.md).                                    |
| **Master-Dimmer**     | Dimmt alle Lichter oder die seines Rahmens, siehe [Master-Dimmer](master-dimmer.md).                                      |
| **Show**              | Startet und stoppt eine Show, siehe [Show](show-control.md).                                                              |

Ziehen Sie einen Eintrag auf den Canvas oder auf einen Rahmen, um ihn darin zu platzieren. Das neue Steuerelement ist ausgewählt, Sie können es also gleich einrichten.

### Auswählen, verschieben und skalieren

- Klicken Sie auf ein Steuerelement, um es auszuwählen. Ein ausgewähltes Steuerelement hat eine Umrandung und acht Griffe. Klicken Sie auf eine leere Stelle des Canvas, um nichts auszuwählen.
- Ziehen Sie ein Steuerelement, um es zu verschieben. Ziehen Sie es über einen Rahmen, wird der Rahmen hervorgehoben: Lassen Sie es dort los, kommt das Steuerelement in den Rahmen. Ziehen Sie es aus dem Rahmen auf den Canvas, um es wieder herauszunehmen.
- Ziehen Sie an einem Griff, um das Steuerelement zu skalieren. Ein Steuerelement ist mindestens 8 px breit und hoch.
- Um ein Steuerelement genau zu platzieren, geben Sie im Bereich **Konsole** **X**, **Y**, **Breite** und **Höhe** (in Pixeln) ein.

**Einrasten** im Bereich **Konsole** legt das Raster in Pixeln fest (1 bis 128, Standard 1). Beim Ziehen, Skalieren und Ablegen eines neuen Steuerelements rasten Positionen und Größen auf Vielfache dieses Werts ein. Werte, die Sie eingeben, werden so übernommen, wie Sie sie eingeben.

### Kopieren und löschen

- Wählen Sie ein Steuerelement aus und drücken Sie Strg+C (Cmd+C auf macOS), bewegen Sie den Zeiger an die Zielstelle und drücken Sie Strg+V. Die Kopie behält alle Einstellungen, auch Kanal- und MIDI-Bindungen, und an ihre Beschriftung wird ` (1)` angehängt. Ist ein Rahmen ausgewählt, kommt die Kopie in diesen Rahmen. Kopieren Sie einen Rahmen, wird sein Inhalt mitkopiert.
- Um ein Steuerelement zu löschen, klicken Sie im Bereich **Konsole** auf **Steuerelement löschen** oder drücken Sie Entf oder die Rücktaste. Beim Löschen eines Rahmens werden auch die Steuerelemente darin gelöscht.

Die Tastenkürzel funktionieren nicht, solange der Cursor in einem Textfeld steht.

## Eigenschaften eines Steuerelements

Wählen Sie ein Steuerelement aus, um seine Eigenschaften im Bereich **Konsole** zu ändern. Welche Felder Sie sehen, hängt vom Steuerelement ab:

- **Beschriftung**: der Text auf dem Steuerelement. Ein Rahmen zeigt ihn als Titel.
- **Schrift**: öffnet die Schrifteinstellungen, siehe [Schrift](#schrift).
- **X**, **Y**, **Breite** und **Höhe**: Position und Größe in Pixeln. In einem Rahmen zählt die Position von der oberen linken Ecke des Bereichs unter dem Titel des Rahmens.
- **Hintergrund** und **Vordergrund**: siehe [Farben](#farben). Ein Rahmen hat keinen **Vordergrund**.
- **Rahmenbreite** (0 bis 32) und **Rahmenfarbe**: nur bei Rahmen.
- **Titelleiste anzeigen**: nur bei Rahmen, siehe [Rahmen](#rahmen).
- **Solo**: nur bei Rahmen, siehe [Solo-Rahmen](#solo-rahmen).
- Die Einstellungen der jeweiligen Art von Steuerelement, beschrieben in den folgenden Abschnitten.
- **MIDI-Eingang** und seine Felder bei jedem Steuerelement außer Rahmen, siehe [MIDI](#midi).

### Farben

Klicken Sie auf ein Farbfeld, um eine Farbe zu wählen, oder geben Sie einen Hex-Wert wie `#228be6` ein. Die Liste bietet zehn Farbfelder mit gängigen Lichtfarben. **Vordergrund** ist die Farbe der Beschriftung eines Tasters sowie der Füllung und des Griffs eines Reglers.

### Schrift

Klicken Sie auf das Feld **Schrift**, um den Dialog **Schrift** zu öffnen. Das Feld zeigt die aktuelle Auswahl, zum Beispiel `System UI · 16px · Halbfett`.

- **Schriftart**: eine von zehn Schriften, zum Beispiel System UI, Arial oder Roboto Condensed. Roboto Condensed, die Schrift von QLC+, gehört zur App und wird auf jedem Computer angezeigt. Die anderen werden nur angezeigt, wenn sie auf dem Computer installiert sind, der die Konsole zeigt; sonst nimmt der Browser eine ähnliche.
- **Schriftgröße**: von 8 px bis 72 px.
- **Schriftstärke**: **Normal**, **Medium**, **Halbfett** oder **Fett**.

Eine Vorschau zeigt Ihre Beschriftung in der gewählten Schrift. **Übernehmen** übernimmt die Auswahl, **Abbrechen** verwirft sie.

## Rahmen

Ein **Rahmen** gruppiert Steuerelemente, damit sie auf der Seite zusammenbleiben. Ein Rahmen hat selbst keine Funktion, keine Kanäle und keinen MIDI-Eingang.

- Ziehen Sie Steuerelemente in den Rahmen oder legen Sie neue Steuerelemente aus **Steuerelement hinzufügen** darauf ab. Legen Sie sie unterhalb der Titelleiste ab.
- Verschieben Sie einen Rahmen, verschieben Sie alles darin mit. Skalieren Sie einen Rahmen, werden seine Steuerelemente nicht mitskaliert.
- Rahmen können Rahmen enthalten, bis zu acht Ebenen tief.
- **Beschriftung** ist der Titel, **Hintergrund** die Füllung, und **Rahmenbreite** und **Rahmenfarbe** zeichnen den Rand.
- Schalten Sie **Titelleiste anzeigen** aus, um den Titel auszublenden, beim Bearbeiten und beim Spielen. Der Inhalt beginnt dann am oberen Rand des Rahmens, die Steuerelemente darin rücken also um die Höhe der Titelleiste nach oben.

### Solo-Rahmen

Schalten Sie **Solo** ein, damit in dem Rahmen nur ein Taster aktiv sein kann, zum Beispiel für eine Reihe von Farben. Schalten Sie einen Taster ein, gehen die anderen aus, mit der Maus, per Touch und über einen MIDI-Controller.

![Die Einstellungen eines Rahmens mit eingeschaltetem Solo](images/console-frame-settings.png)

Ein Solo-Rahmen hat immer einen roten Rand, beim Bearbeiten und beim Spielen, auch bei **Rahmenbreite** 0. Die eingestellte **Rahmenfarbe** lässt sich währenddessen nicht ändern und gilt wieder, wenn Sie **Solo** ausschalten.

![Ein Solo-Rahmen mit rotem Rand](images/console-solo-frame.png)

- Ein Druck auf den aktiven Taster schaltet ihn aus. Dann ist kein Taster an.
- Auch ein Taster im Modus **Flash** schaltet die anderen aus. Sie gehen nicht wieder an, wenn Sie loslassen.
- Eine Funktion, die beide Taster verwenden, läuft weiter.
- Eine Funktion mit **Ausblenden beim Stopp** blendet aus, während die neue startet.
- Ein Taster gilt auch dann als an, wenn etwas anderes alle seine Funktionen laufen lässt, zum Beispiel eine [Show](show-control.md). Ein Druck auf einen anderen Taster des Rahmens stoppt auch diese Funktionen, selbst während der Show.
- Taster in einem normalen Rahmen innerhalb des Solo-Rahmens gehören dazu. Ein Solo-Rahmen in einem Solo-Rahmen ist eine eigene Gruppe.
- Regler, Shows, Audio-Trigger, Globaler Tap, Globale Fade-Zeit und **Blackout**-Taster in dem Rahmen sind nicht betroffen.
- Sind beim Speichern von **Solo** mehrere Taster an, bleiben sie an, bis Sie den nächsten einschalten.

## Taster

Ein Taster startet eine oder mehrere Funktionen, setzt Kanäle, [stoppt alles](#alles-stoppen-taster) oder [macht das Licht dunkel](#blackout-taster). Für die ersten beiden wählen Sie den Taster aus und legen Sie dann unter **Bindung** in dem Bereich neben dem Bereich **Konsole** fest:

- **Funktion**: ein Funktions-Taster.
- **Kanäle**: ein Kanal-Taster.

Ein Taster bindet entweder Kanäle oder Funktionen, nie beides. Wechseln Sie die **Bindung**, wird die andere entfernt.

Der **Tastenmodus** legt fest, wie ein Druck wirkt:

- **Flash** (Standard): Der Taster ist aktiv, solange Sie ihn halten.
- **Umschalten**: Jeder Druck schaltet den Taster ein oder aus.
- **Alles stoppen**: Ein Druck beendet alles, was läuft, siehe [Alles-stoppen-Taster](#alles-stoppen-taster). Dieser Modus hat keine **Bindung** und keine **Obergrenze**.
- **Blackout**: Ein Druck macht das ganze Licht dunkel, der nächste holt es zurück, siehe [Blackout-Taster](#blackout-taster). Auch dieser Modus hat keine **Bindung** und keine **Obergrenze**.

Ein Taster sieht gedrückt aus, solange er aktiv ist. Ein Taster im Modus **Flash** oder **Umschalten** ohne Kanäle und ohne Funktionen tut nichts.

### Funktions-Taster

Wählen Sie unter **Funktionen** eine oder mehrere Funktionen, höchstens 32; tippen Sie, um zu suchen. Die Liste enthält alle Funktionen des Projekts: [Sequenzen](../functions/sequence.md) und [RGB-Matrizen](../functions/rgb-matrix.md). Wechseln Sie die **Bindung** auf **Funktion**, wird die erste Funktion vorausgewählt.

![Ein Taster, der zwei Funktionen zusammen startet](images/console-function-binding.png)

- **Flash**: Alle Funktionen laufen, solange Sie den Taster halten, und stoppen, wenn Sie loslassen. Eine Funktion, die inzwischen ein anderer Taster gestartet hat, läuft weiter.
- **Umschalten**: Ein Druck startet die Funktionen, der nächste stoppt sie. Loslassen bewirkt nichts.

Bei mehreren Funktionen auf einem Taster im Modus **Umschalten** gilt:

- Einschalten startet nur die Funktionen, die noch nicht laufen. Eine Funktion, die schon läuft, zum Beispiel durch einen anderen Taster, läuft ohne Neustart weiter.
- Ausschalten stoppt nur die Funktionen, die dieser Taster gestartet hat. Die anderen laufen weiter.
- Der Taster bleibt an, bis die letzte Funktion geendet hat, die er gestartet hat, zum Beispiel wenn eine davon eine Sequenz mit **Einmal** ist.
- Laufen alle seine Funktionen, aber etwas anderes hat sie gestartet, zum Beispiel ein anderer Taster oder eine [Show](show-control.md), sieht der Taster ebenfalls gedrückt aus, und ein Druck stoppt sie alle.

Entfernen Sie eine Funktion von einem Taster, der sie gestartet hat, und klicken auf **Speichern**, stoppt diese Funktion. Die Funktionen eines Tasters starten zusammen, aber ohne feste Reihenfolge: Setzen zwei davon denselben Shutter- oder Strobe-Kanal, kann jede der beiden gewinnen. **Obergrenze** hat bei einem Funktions-Taster keine Wirkung.

### Alles-stoppen-Taster

Stellen Sie den **Tastenmodus** auf **Alles stoppen**, wenn ein Taster alles auf einmal beenden und nur das Licht Ihrer Wahl übrig lassen soll. Wählen Sie unter **Nach dem Stopp starten** die Funktionen, die danach laufen, höchstens 32, zum Beispiel ein Grundlicht. Ohne Auswahl stoppt der Taster nur.

![Ein Alles-stoppen-Taster mit den Funktionen, die nach dem Stopp starten](images/console-stop-all.png)

Ein Druck stoppt:

- Die [Show](show-control.md), auch eine pausierte. Ihre Funktionen unter **Beim Ende der Show starten** starten nicht.
- Alle laufenden Funktionen, egal wo sie gestartet wurden. Eine Funktion mit **Ausblenden beim Stopp** blendet aus.
- Alle Kanal-Taster; ihre Kanäle gehen auf 0. Steht die Zeit einer [Globalen Fade-Zeit](global-fade.md) über **Aus**, blendet ein gehaltener **Flash**-Taster in dieser Zeit aus.
- Alle [Audio-Trigger](audio-trigger.md). Sie bleiben aus, bis Sie sie wieder einschalten.

Regler, Master-Dimmer, die **Globale Fade-Zeit** und ein getapptes Tempo bleiben, wie sie sind, ebenso die Werte, die **Live** im Sequenz-Editor sendet. Ein Regler über 0 hält seine Kanäle also weiter an, und ein Master-Dimmer auf 0 hält das Licht dunkel, auch für die Funktionen, die nach dem Stopp starten. Auch ein [Blackout](#blackout-taster) bleibt an.

- Die Funktionen unter **Nach dem Stopp starten** übernehmen vom Licht der Show und der laufenden Funktionen, ohne dass es dazwischen dunkel wird. Licht von Kanal-Tastern und Audio-Triggern geht sofort aus.
- Läuft eine davon schon, läuft sie ohne Neustart weiter, außer die Show oder ein Audio-Trigger hat sie gestartet: Dann beginnt sie wieder bei ihrem ersten Schritt.
- Ein weiterer Druck stoppt erneut alles andere; die eigenen Funktionen des Tasters laufen weiter. Loslassen bewirkt nichts. Um auch sie zu stoppen, nutzen Sie einen anderen Taster oder einen Alles-stoppen-Taster ohne Funktionen.
- Der Taster sieht gedrückt aus und sein Pad leuchtet, solange seine Funktionen laufen. Ohne Funktionen nur, solange Sie ihn halten.
- Shutter- und Strobe-Kanäle können den letzten Wert einer gestoppten Funktion behalten, siehe [DMX-Ansicht](../projects/dmx-view.md#wie-sich-manuelle-werte-und-laufende-funktionen-mischen). Läuft ein Strobe weiter, fügen Sie eine Funktion hinzu, die den Kanal auf seinen Ruhewert setzt.

Stellen Sie einen Taster auf **Alles stoppen** um, werden seine Kanäle entfernt. Seine Funktionen bleiben und starten dann nach dem Stopp.

### Blackout-Taster

Stellen Sie den **Tastenmodus** auf **Blackout**, wenn ein Taster das ganze Licht sofort dunkel machen und mit dem nächsten Druck zurückholen soll.

![Tastenmodus auf Blackout](images/console-blackout.png)

- Während eines Blackouts stehen alle Intensitätskanäle (Dimmer, Farben, Weiß, UV und Ähnliches) der gepatchten Fixtures auf 0. Andere Kanäle, zum Beispiel Shutter oder Bewegung, behalten ihre Werte, ebenso Kanäle ohne gepatchtes Fixture.
- Shows, Musik, Funktionen und Audio-Trigger laufen im Dunkeln weiter, und Sie können Regler bewegen und Funktionen starten. Nach dem Blackout sehen Sie das Licht so, wie es dann ist.
- Ein [Grandmaster](master-dimmer.md), den Sie während eines Blackouts bewegen, wirkt, sobald der Blackout endet.
- Es gibt einen Blackout für das ganze Licht. Solange er an ist, sehen alle Blackout-Taster gedrückt aus und ihre Pads leuchten, und jeder von ihnen beendet ihn.
- Loslassen bewirkt nichts. Das Licht geht sofort aus und sofort wieder an, auch wenn die Zeit einer [Globalen Fade-Zeit](global-fade.md) über **Aus** steht.
- Ein [Alles-stoppen-Taster](#alles-stoppen-taster) beendet einen Blackout nicht.
- Ein Blackout endet, wenn Sie in ein anderes Projekt wechseln, den Server neu starten oder die Konsole ohne Blackout-Taster speichern.

Stellen Sie einen Taster auf **Blackout** um, werden seine Kanäle und Funktionen entfernt.

### Kanal-Taster

Setzen Sie ein Häkchen bei den Kanälen, die der Taster setzt, siehe [Kanäle eines Steuerelements wählen](#kanäle-eines-steuerelements-wählen).

![Die Kanäle eines Tasters: die Liste Bindung, die Fixtures und ihre Kanäle](images/console-channel-binding.png)

- **Flash**: Die Kanäle stehen auf **Obergrenze**, solange Sie den Taster halten, und gehen auf 0 zurück, wenn Sie loslassen.
- **Umschalten**: Jeder Druck schaltet die Kanäle zwischen **Obergrenze** und 0 um.

**Obergrenze** ist ein DMX-Wert von 0 bis 255 (Standard 255). Steht die Zeit einer [Globalen Fade-Zeit](global-fade.md) über **Aus**, blendet ein **Flash**-Taster seine Kanäle in dieser Zeit ein und aus.

![Tastenmodus und Obergrenze eines Tasters](images/console-button-settings.png)

## Regler

Ein Regler setzt den Pegel der Kanäle, bei denen Sie für ihn ein Häkchen setzen, siehe [Kanäle eines Steuerelements wählen](#kanäle-eines-steuerelements-wählen). Regler haben keine **Bindung**: Sie setzen nur Kanäle.

- **Ausrichtung**: **Vertikal** (Standard) oder **Horizontal**.
- **Werttyp**: **DMX** zeigt den DMX-Wert; **Prozent** zeigt 0 bis 100 %.
- **Untergrenze** und **Obergrenze**: die DMX-Werte (0 bis 255) an den beiden Enden des Reglers. Bei **DMX** bewegt sich der Regler zwischen diesen beiden Werten. Bei **Prozent** ist 0 % die Untergrenze und 100 % die Obergrenze. Die Untergrenze darf nicht über der Obergrenze liegen.

Im ausgekoppelten Fenster ziehen Sie den Regler oder klicken auf seine Schiene, um dorthin zu springen. Hat der Regler den Fokus, ändern die Pfeiltasten den Wert um 1.

Ein Regler, dessen niedrigste Stellung noch einen Wert über 0 ergibt, zum Beispiel mit **Untergrenze** 50, hält seine Kanäle auf diesem Wert, sobald die gespeicherte Konsole geladen ist, auch bevor Sie ihn berühren. Auf Shutter-, Strobe- und anderen Kanälen, die weder Dimmer noch Farbe sind, gewinnt eine laufende Funktion gegen diesen niedrigsten Wert, siehe [DMX-Ansicht](../projects/dmx-view.md#wie-sich-manuelle-werte-und-laufende-funktionen-mischen). Begrenzen Sie den Bereich, damit ein Dimmer nicht versehentlich ganz dunkel oder ganz hell wird.

## Kanäle eines Steuerelements wählen

Wählen Sie einen Taster mit der Bindung **Kanäle** oder einen Regler aus, öffnet sich zwischen Canvas und Bereich **Konsole** ein Bereich. Er listet die Fixtures auf, die im Projekt gepatcht sind, siehe [Geräte](../projects/fixtures.md).

- Jedes Fixture ist eine Zeile mit seinem Namen, seiner Nummer in Klammern und einer Zahl wie `1/4` für die Kanäle, die das Steuerelement nutzt. Klicken Sie auf die Zeile, um sie zu öffnen.
- Jeder Kanal zeigt seine DMX-Adresse und seinen Namen, zum Beispiel `1 · Dimmer`. Setzen Sie ein Häkchen bei den Kanälen, die das Steuerelement setzt. Ein Steuerelement kann Kanäle mehrerer Fixtures gleichzeitig setzen.
- **Zuweisungen löschen** entfernt alle Häkchen.
- Ohne gepatchte Fixtures steht im Bereich **Keine gepatchten Fixtures**.

Steuerelemente binden an ein Fixture und seinen Kanal, nicht an eine DMX-Adresse. Ändern Sie die Adresse eines Fixtures, folgt das Steuerelement ihr.

Ein Kanal, den es nicht mehr gibt, zum Beispiel weil Sie das Fixture entfernt oder seinen Kanalmodus geändert haben, zeigt **Nicht verfügbar** mit einer Schaltfläche **Entfernen**. Das Steuerelement ignoriert einen solchen Kanal.

## Kanäle und laufende Funktionen

Die Steuerelemente der Konsole setzen manuelle Werte. Auf Intensitätskanälen (Dimmer, Farben, Weiß, UV und ähnliche) nimmt der Server den höchsten Wert aus den manuellen Werten und allen laufenden Funktionen: Der höchste Wert gewinnt (HTP). Auf allen anderen Kanälen, etwa Shutter oder Strobe, gewinnt ein manueller Wert über 0 gegen jede Funktion: Der letzte Wert gewinnt (LTP). Die vollständigen Regeln stehen auf der Seite [DMX-Ansicht](../projects/dmx-view.md#wie-sich-manuelle-werte-und-laufende-funktionen-mischen).

- Auf einem Intensitätskanal hebt ein Regler den Kanal über das, was eine Funktion setzt, senkt ihn aber nicht. Ein Regler auf 0 dunkelt einen Kanal nicht ab, den eine Funktion hält; stoppen Sie dafür die Funktion.
- Auf anderen Kanälen übersteuert ein Steuerelement über 0 laufende Funktionen; zurück auf 0 gibt es den Kanal an sie zurück.
- Ein manueller Wert bleibt auf seinem Kanal, bis dasselbe oder ein anderes Steuerelement ihn erneut setzt oder bis Sie das Steuerelement löschen.
- Bei mehreren Steuerelementen der Konsole auf einem Kanal zählt die letzte Änderung. Lassen Sie einen Flash-Taster los oder schalten Sie einen Taster im Modus Umschalten aus, fällt der Kanal auf den höchsten Wert zurück, den ein anderes Steuerelement noch hält.

Um zu sehen, was Ihre Steuerelemente senden, öffnen Sie die [DMX-Ansicht](../projects/dmx-view.md).

## MIDI

Sie können Taster und Regler von einem MIDI-Controller aus bedienen. MIDI läuft auf dem Server, es braucht also kein offenes Konsolenfenster, nutzt aber nur die gespeicherte Konsole.

### Steuerelement binden

1. Schließen Sie den Controller an und weisen Sie ihm im Tab **Ein-/Ausgabe** ein MIDI-Mapping zu, siehe [Ein-/Ausgabe](../projects/input-output.md). Mappings sind auf der Seite [MIDI-Mappings](../catalog/midi-mappings.md) beschrieben.
2. Wählen Sie das Steuerelement im Editor aus.
3. Wählen Sie unter **MIDI-Eingang** einen Eintrag. Die Liste gruppiert die Einträge nach Mapping und zeigt jeden mit Name und Adresse, zum Beispiel `Pad 1 (Note 0 / 56)`. Sie listet nur Mappings, die Sie einem Controller dieses Projekts zugewiesen haben; ohne eines steht dort **Weise zuerst im IO-Tab einem Controller ein MIDI-Mapping zu**. Mit dem Kreuz nehmen Sie die Auswahl zurück, zusammen mit dem Controller-Filter und Ihrem eigenen LED-Feedback.
4. Klicken Sie auf **Speichern**.

Statt zu wählen, klicken Sie auf **Anlernen** und drücken das Pad oder bewegen den Fader am Controller. Die Schaltfläche zeigt **Bedienelement betätigen…**, und der passende Eintrag wird ausgewählt, sobald die Nachricht ankommt. **Anlernen** findet nur Einträge des Mappings, das dem Controller zugewiesen ist, den Sie betätigt haben.

![Die MIDI-Felder eines Tasters: MIDI-Eingang, MIDI-Controller und eigenes LED-Feedback](images/console-midi-binding.png)

- Ein Taster gilt als gedrückt, solange der Wert vom Pad über 0 liegt. **Flash** und **Umschalten** verhalten sich wie mit der Maus.
- Ein Regler übernimmt den Wert des Faders oder Drehreglers (0 bis 127) über seinen ganzen Bereich: von seiner Untergrenze bis zu seiner Obergrenze oder von 0 bis 100 %.
- Mehrere Steuerelemente dürfen denselben Eintrag verwenden.

### Mehrere Controller

Verwenden mehrere Controller dasselbe Mapping, erscheint das Feld **MIDI-Controller**, sobald ein Eintrag gewählt ist. Wählen Sie die Controller aus, auf die das Steuerelement hört. Ist keiner ausgewählt, steht im Feld **Alle Controller**, und das Steuerelement reagiert auf alle. Mit **Anlernen** wird das Feld, wenn sich mehrere Controller das Mapping teilen, mit dem Controller gefüllt, den Sie betätigt haben. Die Controller sind mit ihrem eigenen Namen oder mit Name und Seriennummer aufgeführt. Ein Controller ohne Seriennummer lässt sich nicht auswählen.

### LED-Feedback

Ein Mapping-Eintrag kann das Pad beleuchten. Das Pad zeigt den Zustand seines Steuerelements:

- **Aus**: Das Steuerelement ist nicht aktiv.
- **An**: Das Steuerelement hat einen Wert über 0, zum Beispiel ein Taster, der gedrückt oder eingeschaltet ist.
- **Monitor**: nur bei Funktions-Tastern. Alle Funktionen des Tasters laufen, aber etwas anderes als dieser Taster hat sie gestartet.

Standardmäßig nutzt das Steuerelement die LED-Farben des Mapping-Eintrags. Schalten Sie **Eigenes LED-Feedback** ein, um für dieses Steuerelement eigene festzulegen. Stellen Sie für **Aus** und **An** das **Verhalten (Kanal 0-15)** und die **Farbe (Velocity 0-127)** ein; die Listen zeigen Namen, wenn das Mapping sie definiert, sonst geben Sie Zahlen ein. Wie ein Mapping sie definiert, steht auf der Seite [MIDI-Mappings](../catalog/midi-mappings.md). Schalten Sie **Monitor-Zustand: Die Funktion läuft, wurde aber woanders gestartet** ein, um ein drittes Aussehen festzulegen. Die LED leuchtet an den Controllern, die unter **MIDI-Controller** ausgewählt sind; ohne Auswahl an allen Controllern, die das Mapping verwenden.

## Fehlerbehebung

| Problem                                                 | Was Sie prüfen können                                                                                                                                                        |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Taster und Regler reagieren nicht                       | Sie sind im Editor. Öffnen Sie das ausgekoppelte Fenster mit dem Symbol **Auskoppeln**.                                                                                      |
| Eine Änderung hat keine Wirkung                         | Haben Sie auf **Speichern** geklickt? Nur die gespeicherte Konsole spielt.                                                                                                   |
| Der Regler bewegt sich, aber das Fixture bleibt dunkel  | Das Fixture braucht vielleicht auch eine Farbe oder seinen Master-Dimmer. Öffnen Sie die [DMX-Ansicht](../projects/dmx-view.md), um die gesendeten Werte zu sehen.           |
| Alles ist dunkel, obwohl Funktionen laufen              | Ist ein [Blackout](#blackout-taster) an oder steht ein [Master-Dimmer](master-dimmer.md) auf 0?                                                                              |
| Ein Regler dunkelt einen Kanal nicht ab                 | Eine laufende Funktion hält den Kanal. Stoppen Sie die Funktion.                                                                                                             |
| Ein Funktions-Taster bleibt gedrückt                    | Eine Funktion, die er gestartet hat, läuft noch, oder alle seine Funktionen laufen von woanders. Drücken Sie einen Taster im Modus **Umschalten** erneut, um sie zu stoppen. |
| Ein Pad tut nichts                                      | Wird der Controller verwendet und ist ihm im Tab **Ein-/Ausgabe** ein Mapping zugewiesen? Ist ein Eintrag gewählt und die Konsole gespeichert?                               |
| Ein Pad steuert das falsche oder mehrere Steuerelemente | Prüfen Sie **MIDI-Controller**: Ist keiner ausgewählt, löst jeder Controller mit diesem Mapping das Steuerelement aus.                                                       |

## Einschränkungen

- Steuerelemente lassen sich im Editor nicht bedienen.
- Taster reagieren auf Maus, Touch und MIDI, nicht auf die Tastatur. Regler reagieren zusätzlich auf die Pfeiltasten.
- Der Server spielt die Konsole des aktiven Projekts so, wie sie zuletzt gespeichert wurde. Ungespeicherte Änderungen spielen nicht.
- Ein Taster bindet Kanäle oder Funktionen, nicht beides.
- Ein Canvas ist höchstens 4096 px breit und hoch, Steuerelemente lassen sich bis zu acht Ebenen tief verschachteln, und **Einrasten** geht bis 128 px.
- Beim Löschen einer Seite oder eines Steuerelements gibt es keine Rückfrage. Um ungespeicherte Änderungen zu verwerfen, verlassen Sie den Tab.
