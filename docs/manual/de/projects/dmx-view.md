# DMX-Ansicht und Universumsansicht

Die Tabs **DMX-Ansicht** und **Universumsansicht** zeigen Ihren Patch so, wie ihn die DMX-Interfaces erhalten. Die **DMX-Ansicht** listet jedes gepatchte Fixture mit seinen Kanälen und deren aktuellen Werten live auf. Die **Universumsansicht** legt alle 512 Kanäle des DMX-Universums nebeneinander und zeigt, welche Adressen gepatcht sind. Beide Ansichten zeigen nur an; Werte ändern Sie darin nicht.

![Die DMX-Ansicht mit drei Fixtures und dem Live-Wert jedes Kanals](images/dmx-view.png)

## Inhalt

- [DMX-Ansicht](#dmx-ansicht)
- [Universumsansicht](#universumsansicht)
- [Live-Werte](#live-werte)
- [Kanalwerte von Hand setzen](#kanalwerte-von-hand-setzen)
- [Wie sich manuelle Werte und laufende Funktionen mischen](#wie-sich-manuelle-werte-und-laufende-funktionen-mischen)
- [Neu laden und Verbindungsverlust](#neu-laden-und-verbindungsverlust)
- [Einschränkungen](#einschränkungen)

## DMX-Ansicht

Öffnen Sie den Tab **DMX-Ansicht**. Die Ansicht zeigt pro Fixture einen Kasten, sortiert nach DMX-Startadresse. Jeder Kasten enthält:

- Einen Titel mit dem Namen des Fixtures und seiner Nummer in eckigen Klammern, zum Beispiel `LED Par [1]`. Die Nummern folgen der Reihenfolge der Startadressen und sind in der **Universumsansicht** dieselben. Die Kästen wechseln zwischen zwei Farbtönen.
- Eine Zelle pro Kanal, in Kanalreihenfolge. Jede Zelle zeigt ein Symbol für den Kanaltyp (Dimmer, Rot, Grün, Blau, Weiß, Amber, UV, Farbmakro, Strobe oder Custom) und den aktuellen Wert des Kanals von 0 bis 255.

Fahren Sie mit der Maus über eine Zelle, um ihre DMX-Adresse, den Hersteller und das Fixture zu sehen, zum Beispiel `5: Generic – LED Par`.

Ohne gepatchte Fixtures zeigt die Ansicht **Noch keine Geräte gepatcht**. Patchen Sie zuerst Fixtures im Tab **Geräte**, siehe [Fixtures](fixtures.md).

## Universumsansicht

Öffnen Sie den Tab **Universumsansicht**. Die Ansicht zeigt die 512 Kanäle des Universums als Quadrate, 24 pro Zeile, jedes mit seiner DMX-Adresse.

![Die ersten drei Zeilen der Universumsansicht mit drei gepatchten Fixtures](images/dmx-universe-view.png)

- Ein gepatchter Kanal ist in der Farbe seines Fixtures getönt und zeigt das Symbol des Kanaltyps. Name und Nummer des Fixtures stehen auf seinem ersten Kanal. Benachbarte Fixtures wechseln zwischen zwei Farbtönen.
- Ein Fixture, das über das Ende einer Zeile hinausreicht, wird am Anfang der nächsten Zeile fortgesetzt; der Name steht nur im ersten Teil.
- Ein freier Kanal ist grau. Fahren Sie mit der Maus darüber, um `Kanal` und seine Nummer zu sehen. Über einem gepatchten Kanal sehen Sie wie in der **DMX-Ansicht** seine Adresse, den Hersteller und das Fixture.

Mit dieser Ansicht sehen Sie, welche Adressen belegt sind und wo ein freier Block beginnt. Das Raster erscheint auch ohne gepatchte Fixtures; dann ist jedes Quadrat frei. Es zeigt keine Werte: Dafür nutzen Sie die **DMX-Ansicht**.

## Live-Werte

Die **DMX-Ansicht** zeigt die Werte, die der Server gerade auf dem Universum ausgibt. Der Server führt alles zusammen, was einen Kanal ansteuert, siehe [Wie sich manuelle Werte und laufende Funktionen mischen](#wie-sich-manuelle-werte-und-laufende-funktionen-mischen), und schickt jede Änderung über eine Live-Verbindung an die App. Ein Wert ändert sich auf dem Bildschirm, sobald er sich auf dem Server ändert; Sie laden die Seite nicht neu.

Alles, was Kanäle setzt, erscheint hier:

- Laufende Funktionen, gestartet von der Virtuellen Konsole oder von einer [Show](../show-manager/show-manager.md).
- Bedienelemente der Virtuellen Konsole, etwa Schieberegler und Buttons, auch wenn Sie sie über einen MIDI-Controller oder in einem anderen Browserfenster bedienen.

Der Server hat ein Universum mit 512 Kanälen. Es ist für alle Projekte dasselbe; jede Ansicht liest die Werte an den Adressen der Fixtures des geöffneten Projekts. Ob ein Wert eine Lampe erreicht, hängt vom DMX-Interface ab, das Sie unter **Ein-/Ausgabe** einrichten, siehe [Ein-/Ausgabe](input-output.md).

## Kanalwerte von Hand setzen

Keine der beiden Ansichten hat Bedienelemente, um einen Kanal zu setzen. So setzen Sie Kanäle von Hand und sehen das Ergebnis in der **DMX-Ansicht**:

- Nutzen Sie Schieberegler und Buttons der **Virtuellen Konsole**, die an Fixture-Kanäle gebunden sind, siehe [Virtuelle Konsole](../virtual-console/virtual-console.md).
- Schalten Sie im Sequenz-Editor einer Funktion **Live** ein. Das rote Abzeichen **LIVE** erscheint und die Fixtures zeigen den gewählten Schritt. Schalten Sie **Live** aus, setzt der Editor seine Kanäle als manuelle Werte auf 0, sodass laufende Funktionen und gehaltene Werte wieder zu sehen sind; ein manueller Pegel, den ein Bedienelement der Konsole auf diesen Kanälen gesetzt hatte, wird ebenfalls gelöscht. Stoppen Sie laufende Funktionen, bevor Sie **Live** nutzen: Live kann keinen Kanal abdunkeln, den eine Funktion setzt. Geht die Verbindung zum Server verloren, schaltet sich **Live** selbst aus und der Editor zeigt **Live-Vorschau beendet, weil die DMX-Verbindung getrennt wurde.**

## Wie sich manuelle Werte und laufende Funktionen mischen

Der Server führt je laufende Funktion einen Satz Werte und einen Satz manueller Werte: die der Bedienelemente der Virtuellen Konsole und die von **Live**. Wie sie sich mischen, hängt von der Art des Kanals ab. Der Wert in der **DMX-Ansicht** ist das Ergebnis.

- **Intensitätskanäle** (Dimmer, Rot, Grün, Blau, Weiß, Amber, UV und ähnliche): Der höchste Wert gewinnt (Highest takes precedence, HTP). Ein manueller Wert hebt einen solchen Kanal über den Wert einer Funktion, senkt ihn aber nie. Eine Funktion hält einen Dimmer auf 100: Ein Schieberegler auf 200 ergibt 200; zurück auf 50 ergibt wieder 100. Ein Schieberegler auf 0 dunkelt ihn nicht ab; stoppen Sie dafür die Funktion.
- **Alle anderen Kanäle der Fixtures des aktiven Projekts** (Shutter, Strobe, Farbmakro, Modus und ähnliche): Der letzte Wert gewinnt (Latest takes precedence, LTP). Ein manueller Wert über 0 gewinnt. Ohne ihn gewinnt die zuletzt gestartete Funktion, auch mit einem niedrigeren Wert. Ein manueller Wert 0 zählt als kein manueller Wert. Auch ein Schieberegler in seiner niedrigsten Stellung, dessen **Untergrenze** über 0 liegt, tritt zurück: Eine laufende Funktion gewinnt gegen ihn, und ohne sie zeigt der Kanal wieder den Wert des Reglers statt eines gehaltenen Werts.
- **Gehaltene Werte**: Stoppt eine Funktion, fallen ihre Intensitätswerte sofort aus der Mischung, ihre Werte auf anderen Kanälen bleiben aber stehen, bis eine andere Funktion oder ein manueller Wert sie setzt. Gehaltene Werte gehen auf 0, wenn eine Show stoppt (nicht beim Pausieren oder beim Sprung zu einem Cue) und wenn Sie ein anderes Projekt aktivieren. Löschen Sie eine laufende Funktion, bleibt keiner ihrer Werte gehalten.
- Kanäle, die kein Fixture des aktiven Projekts nutzt, mischen nach dem höchsten Wert.
- Ein manueller Wert bleibt auf seinem Kanal, bis ein neuer manueller Wert ihn ersetzt; das Stoppen einer Funktion löscht ihn nicht.
- Mehrere Bedienelemente der Virtuellen Konsole auf demselben Kanal mischen nicht nach dem höchsten Wert: Die letzte Änderung zählt, ein heruntergezogener Schieberegler senkt also auch, was ein anderer gesetzt hat. Nur beim Loslassen eines Flash-Buttons oder Ausschalten eines Umschalt-Buttons fällt der Kanal auf den höchsten Pegel zurück, den ein anderes Bedienelement noch hält.

## Neu laden und Verbindungsverlust

Das Universum liegt auf dem Server, nicht in Ihrem Browser.

- Laden Sie die Seite neu, stehen kurz alle Werte auf 0. Dann schickt der Server den aktuellen Wert aller 512 Kanäle und die Ansicht zeigt sie. Laufende Funktionen und manuelle Werte bleiben vom Neuladen unberührt.
- Geht die Verbindung zum Server verloren, zeigt die **DMX-Ansicht** weiter die zuletzt empfangenen Werte und gibt keinen Hinweis, dass sie veraltet sind. Die App verbindet sich selbst neu, zuerst nach einer halben Sekunde, dann in größeren Abständen bis zu 8 Sekunden. Beim Neuverbinden schickt der Server den vollständigen Zustand erneut und die Ansicht holt auf.
- Flash-Buttons, die Sie beim Verbindungsverlust gedrückt halten, werden losgelassen.
- Ein neu gestarteter Server beginnt mit allen Kanälen auf 0: Seine laufenden Funktionen und manuellen Werte sind weg.

## Einschränkungen

- Es gibt keine Verbindungsanzeige: Nach einem Verbindungsverlust zeigt die **DMX-Ansicht** eingefrorene Werte, bis die App sich neu verbunden hat.
- Die App gibt ein Universum mit 512 Kanälen aus.
