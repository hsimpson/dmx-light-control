# Globaler Tap

Das Steuerelement **Globaler Tap** ist eine Taste, die Sie im Takt der Musik antippen. Jeder Tap schaltet alle laufenden Sequenzen sofort auf ihren nächsten Schritt, und die Zeit zwischen Ihren Taps legt fest, wie lange jeder Schritt dauert. Die Taste zeigt das Tempo in BPM, und die Sequenzen behalten es bei, wenn Sie aufhören zu tippen, bis Sie es löschen.

## Inhalt

- [Steuerelement hinzufügen und einrichten](#steuerelement-hinzufügen-und-einrichten)
- [Tippen](#tippen)
  - [Was ein Tap bewirkt](#was-ein-tap-bewirkt)
  - [Das Tempo bleibt](#das-tempo-bleibt)
  - [Das Tempo löschen](#das-tempo-löschen)
- [Timing](#timing)
- [Beispiel: ein Lauflicht von Hand steuern](#beispiel-ein-lauflicht-von-hand-steuern)
- [Einschränkungen](#einschränkungen)

## Steuerelement hinzufügen und einrichten

1. Öffnen Sie den Tab **Virtuelle Konsole**.
2. Ziehen Sie **Globaler Tap** aus **Steuerelement hinzufügen** auf die Arbeitsfläche und klicken Sie es an, um es auszuwählen.
3. Wählen Sie das **Timing**, siehe [Timing](#timing).
4. Um auf einem MIDI-Controller zu tippen, wählen Sie sein Pad unter **MIDI-Eingang** aus, wie bei jeder Taste.
5. Klicken Sie auf **Speichern**.

![Timing eines Globalen Taps](images/global-tap-settings.png)

## Tippen

Drücken Sie die Taste im ausgekoppelten Fenster (Symbol **Auskoppeln** im Panel **Konsole**) oder das zugewiesene MIDI-Pad. Im Editor lässt sich die Taste nicht drücken. Sie leuchtet, solange Sie sie halten. Als Tap zählt das Drücken, nicht das Loslassen. Halten Sie die Taste 1 Sekunde lang, [löscht das das Tempo](#das-tempo-löschen).

![Ein Globaler Tap, während er gedrückt ist](images/global-tap-pressed.png)

### Was ein Tap bewirkt

- Jede laufende Sequenz springt auf den Schritt nach dem gerade gespielten, außer [das Tempo hat sie gerade weitergeschaltet](#das-tempo-bleibt), und blendet vom aktuellen Bild aus ein. Dabei ist egal, welche Taste oder welches Steuerelement sie gestartet hat.
- Eine Sequenz, die der **Beat**-Balken eines [Audio-Triggers](audio-trigger.md) weiterschaltet, rückt ebenfalls um einen Schritt vor und folgt weiter den Beats.
- **Richtung** und **Ablauf** der Sequenz gelten. Eine Sequenz mit **Einmal** auf ihrem letzten Schritt ignoriert den Tap und spielt diesen Schritt zu Ende.
- Sequenzen, die nicht laufen, werden nicht gestartet.

Alle Globalen Taps im Projekt teilen sich ein Tempo. Sie können also auf dem Bildschirm und auf einem MIDI-Pad gemeinsam tippen, und alle zeigen dieselben BPM.

### Das Tempo bleibt

Ab dem zweiten Tap zeigt die Taste das Tempo, zum Beispiel **128 BPM**, und die laufenden Sequenzen behalten es bei, wenn Sie aufhören zu tippen: ein Schritt pro Beat. Ohne Tempo zeigt sie **– BPM**.

- Sequenzen, die Sie später starten, steigen in den laufenden Beat ein.
- Um das Tempo zu korrigieren, tippen Sie erneut. Nach einer Pause von mehr als 2 Sekunden setzt der erste Tap nur den Takt neu, das Tempo bleibt; ab dem zweiten Tap gilt das neue Tempo.
- Ein Tap in der ersten Hälfte eines Beats, kurz nachdem das Tempo die Sequenzen weitergeschaltet hat, schaltet sie nicht noch einmal weiter. Er verschiebt nur den Takt auf Ihren Tap.
- Funktionen, die eine Show abspielt, und Sequenzen, die ein [Audio-Trigger](audio-trigger.md) weiterschaltet, folgen Ihren Taps, aber nicht dem Tempo, das bleibt.

### Das Tempo löschen

Halten Sie die Taste oder ihr MIDI-Pad 1 Sekunde lang. Die Taste wechselt zu **– BPM**, und die Sequenzen laufen ab dem nächsten Schritt wieder mit ihrem eigenen Timing. Das Drücken selbst zählt noch als Tap.

Das Tempo wird nicht gespeichert. Es wird auch gelöscht, wenn Sie ein anderes Projekt öffnen, den letzten Globalen Tap löschen oder das Backend neu starten.

## Timing

**Timing** legt fest, wie lange jeder angetippte Schritt dauert:

- **Dem Beat folgen** (Standard für neue Steuerelemente): **Einblenden (%)**, **Halten (%)** und **Ausblenden (%)** jedes Schritts sind ein Anteil der Zeit zwischen Ihren Taps (Standard 0, 40 und 60). Zusammen sind höchstens 100 % möglich. Bei 120 BPM, also 500 ms zwischen den Taps, ergeben die Standardwerte 200 ms Halten und 300 ms Ausblenden.
- **Aus der Sequenz**: Jeder Schritt behält das Einblenden, Halten und Ausblenden aus der Sequenz.

Mit **Aus der Sequenz** wird ein Schritt, dessen Einblenden länger als ein Beat dauert, weitergeschaltet, bevor er seine Werte erreicht. Eine Sequenz mit nur einem Schritt behält zwischen den Taps ihr eigenes Timing.

So wird die Zeit zwischen den Taps gemessen:

- Taps im Abstand von weniger als 200 ms (über 300 BPM) schalten die Sequenzen weiter, ändern aber das Tempo nicht.
- Sie ist der mittlere Wert der letzten 4 Abstände zwischen Taps. Ein ungleichmäßiger Tap ändert sie also nicht.
- Der erste Tap, wenn noch kein Tempo bekannt ist, verwendet das Timing der Sequenz.
- Ein geändertes Timing gilt nach dem Speichern ab dem nächsten Tap.

## Beispiel: ein Lauflicht von Hand steuern

1. Erstellen Sie eine Sequenz, zum Beispiel ein Lauflicht mit vier Schritten, und eine Taste, die sie startet.
2. Fügen Sie einen **Globalen Tap** mit dem **Timing** **Dem Beat folgen** hinzu und speichern Sie.
3. Öffnen Sie das ausgekoppelte Fenster, starten Sie das Lauflicht mit seiner Taste und tippen Sie zur Musik mit. Das Lauflicht folgt Ihren Taps.
4. Hören Sie auf zu tippen: Das Lauflicht läuft im getappten Tempo weiter.
5. Halten Sie die Taste 1 Sekunde lang: Das Lauflicht läuft wieder in seinem eigenen Tempo.

## Einschränkungen

- Der Globale Tap schaltet alle laufenden Sequenzen weiter. Er lässt sich nicht auf einzelne beschränken.
- Solange ein Tempo gehalten wird, hält ein Schritt ohne Einblenden, Halten und Ausblenden sein Bild bis zum nächsten Beat, statt sofort weiterzugehen.
- Eine Sequenz, die gerade startet, wenn Sie tippen, kann diesen Tap verpassen.
