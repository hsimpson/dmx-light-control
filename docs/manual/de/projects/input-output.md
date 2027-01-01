# Ein-/Ausgabe

Im Tab **Ein-/Ausgabe** eines Projekts verbinden Sie das Projekt mit der Hardware drumherum: den USB-Interfaces, die DMX an Ihre Lichter senden, MIDI-Controllern, einem Audioeingang für den [Audio-Trigger](../virtual-console/audio-trigger.md) und einem Audioausgang für [Shows](../show-manager/show-manager.md). Jedes Projekt führt seine eigene Geräteliste. Die App findet die angeschlossenen Geräte selbst; Sie wählen nur, welche davon das Projekt verwendet.

![Der Tab Ein-/Ausgabe mit einem DMX-Interface, einem MIDI-Controller, einem Audioeingang und einem Audioausgang](images/io-overview.png)

## Inhalt

- [Geräte hinzufügen und entfernen](#geräte-hinzufügen-und-entfernen)
- [DMX-Ausgänge](#dmx-ausgänge)
- [MIDI-Controller](#midi-controller)
  - [Eigener Name](#eigener-name)
  - [MIDI-Mapping](#midi-mapping)
  - [LED-Animationen](#led-animationen)
- [Audioeingang](#audioeingang)
  - [Pegelanzeige](#pegelanzeige)
- [Audioausgang](#audioausgang)
- [Gerätestatus](#gerätestatus)
  - [So werden Geräte wiedererkannt](#so-werden-geräte-wiedererkannt)
  - [Wenn ein Gerät abgezogen wird](#wenn-ein-gerät-abgezogen-wird)
- [Einschränkungen](#einschränkungen)

## Geräte hinzufügen und entfernen

Der Tab hat vier Tabellen: **DMX-Ausgänge**, **MIDI-Controller**, **Audioeingang** und **Audioausgang**. Jede Tabelle listet zuerst die Geräte ihrer Art, die das Projekt verwendet, danach die angeschlossenen Geräte, die noch nicht verwendet werden. Schließen Sie ein Gerät an, erscheint es nach wenigen Sekunden; die Seite müssen Sie nicht neu laden.

1. Öffnen Sie das Projekt und klicken Sie auf den Tab **Ein-/Ausgabe**.
2. Suchen Sie Ihr Gerät in seiner Tabelle und setzen Sie das Häkchen bei **Verwenden**.
3. Prüfen Sie, ob **Status** den Wert **Verbunden** zeigt.

Um ein Gerät nicht mehr zu verwenden, entfernen Sie das Häkchen bei **Verwenden**. Das Gerät wird aus dem Projekt entfernt; ist es noch angeschlossen, bleibt es ohne Häkchen in der Tabelle. Jede Änderung wird sofort gespeichert; es gibt keine Schaltfläche **Speichern**. Schlägt das Speichern fehl, erscheint eine rote Meldung: **Die Geräte konnten nicht gespeichert werden.**

Jede Tabelle hat diese Spalten:

- **Verwenden**: ob das Projekt das Gerät verwendet.
- **Gerät**: der Name, den das Gerät meldet.
- **Hersteller**, **Seriennummer** und **USB-Port**: Daran erkennt die App das Gerät wieder (siehe [So werden Geräte wiedererkannt](#so-werden-geräte-wiedererkannt)). Sie bleiben leer, wenn das System solche Angaben nicht liefert.
- **Status**: siehe [Gerätestatus](#gerätestatus).

Die Tabellen für MIDI-Controller und den Audioeingang haben weitere Spalten, die unten beschrieben sind. Eine Tabelle ohne Geräte zeigt **Keine Geräte angeschlossen oder konfiguriert**.

Der Server verbindet die Geräte des Projekts, das Sie geöffnet haben. Gelingt das nicht, erscheint eine rote Meldung: **Die Ein-/Ausgabegeräte dieses Projekts konnten nicht verbunden werden.**

## DMX-Ausgänge

Diese Tabelle listet USB-DMX-Interfaces, die als serielle Schnittstelle erscheinen, zum Beispiel Adapter mit FTDI-Chip. Setzen Sie bei jedem Interface, das DMX senden soll, das Häkchen bei **Verwenden**.

Das Projekt hat ein DMX-Universum mit 512 Kanälen. Jedes Interface mit Häkchen sendet dasselbe Universum; ein zweites Interface wiederholt also das erste und bringt keine weiteren 512 Kanäle.

## MIDI-Controller

Setzen Sie bei jedem MIDI-Controller, den das Projekt verwendet, das Häkchen bei **Verwenden**. Die Spalten **Eigener Name** und **MIDI-Mapping** lassen sich erst bearbeiten, wenn ein Controller verwendet wird.

### Eigener Name

Geben Sie unter **Eigener Name** einen Namen ein, um einen Controller zu beschriften, zum Beispiel um zwei baugleiche Controller zu unterscheiden. Solange das Feld leer ist, zeigt es den Gerätenamen als Hinweis. Der Name wird gespeichert, wenn Sie das Feld verlassen, und darf höchstens 64 Zeichen lang sein. Leeren Sie das Feld, um den Namen zu entfernen. Der Name hat keinen Einfluss darauf, wie das Gerät wiedererkannt wird; [LED-Animationen](#led-animationen) finden den Controller über ihn.

### MIDI-Mapping

Ein MIDI-Mapping sagt der App, welcher Pad, Taster oder Fader eines Controllers welche Nachricht sendet und welche LED er hat. Wählen Sie unter **MIDI-Mapping** das Mapping Ihres Controllers; **Keins** lässt den Controller ohne Mapping. Mit dem Kreuz im Feld nehmen Sie die Auswahl zurück. Das Mapping ist nötig, damit der Controller mit der virtuellen Konsole funktioniert, zum Beispiel für den **MIDI-Eingang** eines Steuerelements. Mehrere Controller können dasselbe Mapping verwenden. Wie Sie Mappings anlegen, steht auf der Seite [MIDI-Mappings](../catalog/midi-mappings.md).

### LED-Animationen

Eine LED-Animation ist eine kleine Lichtshow auf den Pads Ihrer MIDI-Controller, einfach zum Spaß. Sie kann über mehrere Controller gleichzeitig laufen, zum Beispiel als Laufschrift von einem Controller zum nächsten. Jedes Projekt hat seine eigenen Animationen.

![Die Bedienelemente für LED-Animationen unter den MIDI-Controllern](images/io-midi-animations.png)

Wählen Sie unter **LED-Animation** eine Animation und klicken Sie auf **Start**. Alle Pads der beteiligten Controller gehen aus, dann läuft die Animation einmal ab. Danach zeigen die Pads wieder den Zustand der Konsole. **Stopp** beendet die Animation sofort. Es läuft immer nur eine Animation; startet eine andere, endet die erste. Auch ein Wechsel in ein anderes Projekt beendet sie. Controller, die nicht zur Animation gehören, zeigen weiter den Zustand der Konsole.

Ein Controller macht mit, wenn sein [eigener Name](#eigener-name) zu einem Controller-Namen in der Animation passt und er verbunden ist. Controller ohne eigenen Namen machen nie mit. Haben zwei Controller denselben eigenen Namen, spielen beide denselben Teil.

#### Animationen bearbeiten

**Animationen bearbeiten** öffnet die Animationen des Projekts als JSON-Liste. **Speichern** speichert die ganze Liste; **Abbrechen** verwirft Ihre Änderungen. Ist der Text keine JSON-Liste, zeigt der Editor **Keine gültige JSON-Liste von Animationen**. Verletzt eine Animation eine Regel aus der Tabelle unten, zeigt die App den Fehler und behält die gespeicherte Liste.

![Der Editor mit einer Animation](images/io-midi-animations-editor.png)

```json
[
  {
    "name": "Marquee HELLO",
    "frameMs": 120,
    "colors": [
      { "key": "r", "color": 5, "behavior": 6 },
      { "key": "w", "color": 3, "behavior": 6 }
    ],
    "controllers": [
      { "name": "APC left", "x": 0, "y": 0, "pads": [[56, 57, 58, 59, 60, 61, 62, 63]] },
      { "name": "APC right", "x": 8, "y": 0, "pads": [[56, 57, 58, 59, 60, 61, 62, 63]] }
    ],
    "frames": [["r...r.wwww......"], ["...r...r.wwww..."]]
  }
]
```

Alle Controller einer Animation teilen sich eine Fläche aus Zeilen und Spalten. Jedes Frame ist ein Bild der ganzen Fläche: eine Zeichenkette pro Zeile, ein Zeichen pro Pad.

| Feld          | Bedeutung                                                                                                                                                                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`        | Name unter **LED-Animation**; 1 bis 64 Zeichen, eindeutig im Projekt.                                                                                                                                                                                   |
| `frameMs`     | Wie lange jedes Frame zu sehen ist, 20 bis 10000 Millisekunden.                                                                                                                                                                                         |
| `colors`      | Die LED-Zustände der Frames: `key` ist ein Zeichen (nicht `.`, jeder Schlüssel nur einmal), `color` die Note-On-Velocity 0 bis 127 und `behavior` der Note-On-Kanal 0 bis 15, wie beim LED-Feedback eines [MIDI-Mappings](../catalog/midi-mappings.md). |
| `controllers` | `name` ist der eigene Name des Controllers, `x` und `y` sind Spalte und Zeile seines Pads oben links auf der Fläche. `pads` listet die Notennummern (0 bis 127) seiner Pads Zeile für Zeile von oben; `null` lässt eine Lücke.                          |
| `frames`      | Mindestens ein Frame. `.` ist ein dunkles Pad, jedes andere Zeichen muss ein `key` aus `colors` sein. Fehlende Zeilen oder Zeichen sind dunkel; Zeichen außerhalb der Fläche werden ignoriert.                                                          |

Ein Projekt hat höchstens 64 Animationen, eine Animation höchstens 16 Controller, 32 Farben und 10000 Frames.

## Audioeingang

Der Audioeingang ist das Signal, auf das das Steuerelement [Audio-Trigger](../virtual-console/audio-trigger.md) hört. Setzen Sie bei der Soundkarte oder dem Mikrofon das Häkchen bei **Verwenden**.

Ein neuer Audioeingang startet als **Mono**. Wählen Sie unter **Kanäle**:

- **Mono**: ein Kanal.
- **Stereo**: zwei Kanäle. Die Option ist ausgegraut, wenn das Gerät nur einen Eingangskanal hat.

Die Änderung wird sofort gespeichert.

### Pegelanzeige

Solange der Audioeingang **Verbunden** ist, zeigt die Spalte **Pegel**, wie laut das Signal ist: ein Balken bei **Mono**, zwei Balken bei **Stereo** (oben der linke, darunter der rechte Kanal). So prüfen Sie, ob das Signal ankommt und nicht zu leise oder zu laut ist.

![Der Audioeingang mit Kanalauswahl und Pegelanzeige](images/io-sound-input.png)

Die Anzeige zeigt den Spitzenpegel auf einer Dezibel-Skala von -60 dBFS (leer) bis 0 dBFS (voll). Der Balken ist grün, wird ab 80 % gelb und ab 95 % rot; dann ist das Signal fast übersteuert. Senken Sie in diesem Fall die Lautstärke an der Quelle; die App hat keine Verstärkungseinstellung.

## Audioausgang

Der Audioausgang ist die Soundkarte oder der Lautsprecher, über den der Server die Musik von [Shows](../show-manager/show-manager.md) abspielt. Setzen Sie bei dem Gerät das Häkchen bei **Verwenden**. Die Tabelle hat keine weiteren Spalten. Ohne Audioausgang spielt eine Show trotzdem ihr Licht.

## Gerätestatus

Die Spalte **Status** zeigt, ob der Server das Gerät gefunden und geöffnet hat:

| Status                                                 | Bedeutung                                                                                                                          |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Verbunden**                                          | Das Gerät ist angeschlossen, erkannt und in Benutzung.                                                                             |
| **Nicht verbunden**                                    | Das Projekt verwendet das Gerät, aber es ist nicht angeschlossen, oder es ist angeschlossen und der Server konnte es nicht öffnen. |
| **Mehrdeutig: identische Geräte an anderen USB-Ports** | Mehrere identische Geräte sind angeschlossen und die App kann nicht unterscheiden, welches das Projekt meint.                      |

Geräte, die das Projekt nicht verwendet, haben keinen Status.

### So werden Geräte wiedererkannt

Das Projekt merkt sich ein Gerät über Name, Hersteller, Seriennummer und Art. Es merkt sich keinen Systempfad; das Gerät wird daher nach einem Neustart oder wenn sich die Nummerierung des Systems ändert wiedergefunden. Der **USB-Port** entscheidet nur zwischen identischen Geräten:

1. Ein Gerät mit denselben Daten am selben USB-Port wird zuerst verwendet.
2. Steckt das Gerät an einem anderen Port und ist daneben kein identisches Gerät angeschlossen, verwendet die App es trotzdem. Sie dürfen ein Gerät an einen anderen Port stecken.
3. Sind zwei oder mehr identische Geräte angeschlossen und keines steckt am gemerkten Port, lautet der Status **Mehrdeutig: identische Geräte an anderen USB-Ports** und die App verwendet keines davon.

![Ein DMX-Interface mit dem Status Mehrdeutig neben zwei identischen Interfaces](images/io-ambiguous.png)

Um ein mehrdeutiges Gerät zu klären, stecken Sie es an den Port, der unter **USB-Port** steht, oder ziehen Sie die anderen ab. Alternativ entfernen Sie das Häkchen bei **Verwenden** und setzen es beim gemeinten Gerät.

Manche Geräte liefern weniger Angaben:

- Ein Audioeingang und ein Audioausgang werden nur über den Namen erkannt. Sie haben keinen Hersteller, keine Seriennummer und keinen USB-Port.
- Liefert das System für einen MIDI-Controller keine USB-Angaben, wird auch er nur über den Namen erkannt.
- Ein APC mini mk2 meldet seine eigene Seriennummer, deshalb lassen sich zwei davon unterscheiden.

### Wenn ein Gerät abgezogen wird

- Nach wenigen Sekunden wechselt der Status auf **Nicht verbunden** und der Server verwendet das Gerät nicht mehr. Die anderen Geräte arbeiten weiter.
- Das Gerät bleibt mit seinem Häkchen in der Tabelle, das Projekt merkt es sich also.
- Stecken Sie das Gerät wieder an, auch an einen anderen Port, verbindet es sich von selbst. Sie müssen die Seite nicht neu laden und **Verwenden** nicht erneut anhaken.
- Ohne verbundenen Audioausgang spielt eine Show nur ihr Licht, getaktet nach der Uhr statt nach der Musik.
- Die Pegelanzeige eines Audioeingangs erscheint nur, solange das Gerät **Verbunden** ist.

Entfernen Sie bei einem abgezogenen Gerät das Häkchen, verschwindet es aus der Tabelle, weil es weder verwendet wird noch angeschlossen ist.

## Einschränkungen

- Ein Projekt hat einen Audioeingang und einen Audioausgang. Setzen Sie **Verwenden** bei einem anderen Gerät, ersetzt es das bisherige.
- Ein Audioeingang oder Audioausgang wird nur über den Namen erkannt. Zwei identische Soundkarten zeigen **Mehrdeutig: identische Geräte an anderen USB-Ports**.
- Alle DMX-Interfaces senden dasselbe Universum.
