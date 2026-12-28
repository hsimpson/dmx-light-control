# Show

Das Steuerelement **Show** ist ein Taster, der eine Show aus dem [Show-Manager](../show-manager/show-manager.md) auf der virtuellen Konsole startet und stoppt. Läuft eine Show, enthält eine Leiste am unteren Fensterrand alles Weitere: Pause, Stopp, die vergangene, gesamte und verbleibende Zeit, eine Zeitleiste und eine Schaltfläche je Cue.

![Ein gedrückter Show-Taster und die Leiste seiner laufenden Show](images/show-control.png)

## Inhalt

- [Steuerelement hinzufügen und einrichten](#steuerelement-hinzufügen-und-einrichten)
- [Abspielen](#abspielen)
- [Einschränkungen](#einschränkungen)

## Steuerelement hinzufügen und einrichten

1. Öffnen Sie den Tab **Virtuelle Konsole**.
2. Ziehen Sie **Show** aus **Steuerelement hinzufügen** auf die Arbeitsfläche und klicken Sie es an, um es auszuwählen.
3. Wählen Sie die Show unter **Show**.
4. Klicken Sie auf **Speichern**.

![Die Show eines Show-Steuerelements](images/show-control-settings.png)

Das Steuerelement trägt den Namen seiner Show; eine eigene **Beschriftung** hat es nicht. Ohne Show zeigt das Steuerelement **Keine Show gewählt**.

## Abspielen

Nutzen Sie den Taster im ausgekoppelten Fenster (das Symbol **Auskoppeln** im Bereich **Konsole**). Im Editor lässt er sich nicht drücken.

- Drücken Sie den Taster, um seine Show am Anfang zu starten. Er bleibt gedrückt, solange die Show läuft oder pausiert ist.
- Drücken Sie ihn noch einmal, um die Show zu stoppen, auch eine pausierte. Das startet die Funktionen unter [Beim Ende der Show starten](../show-manager/show-manager.md#show-abspielen), falls sie welche hat.
- Drücken Sie den Taster einer anderen Show, um zu dieser zu wechseln.
- Eine dem Steuerelement zugewiesene MIDI-Taste wirkt genauso, und ihre LED leuchtet, solange die Show läuft oder pausiert ist.

### Die Leiste der laufenden Show

Die Leiste erscheint über die ganze Breite des ausgekoppelten Fensters, solange eine Show läuft oder pausiert ist, auch wenn sie im Show-Manager gestartet wurde. Die Konsole darüber wird niedriger und lässt sich scrollen, sodass jedes Steuerelement erreichbar bleibt. Stoppt oder endet die Show, verschwindet die Leiste.

- **Pause** hält die Musik an, friert das Licht der Show ein, wie es gerade ist, und behält die Position. **Abspielen** macht dort weiter.
- **Stopp** wirkt wie ein weiterer Druck auf den Taster der Show.
- Ziehen oder klicken Sie auf der Zeitleiste oder bewegen Sie sie mit den Pfeiltasten, um zu springen: Die Show spielt ab der Stelle, an der Sie loslassen, auch wenn sie pausiert ist.
- Die gelben Linien auf der Zeitleiste sind die [Cues](../show-manager/show-manager.md#cues) der Show. Darunter hat jeder Cue eine Schaltfläche mit seinem Namen; klicken Sie darauf, um die Show ab diesem Cue abzuspielen. Die Schaltfläche des zuletzt passierten Cues ist hervorgehoben.
- **Als Nächstes: … in …** hinter den Zeiten nennt den nächsten Cue und zählt bis zu ihm herunter.
- Spielen Lichtspuren wegen [Solo oder Stumm](../show-manager/show-manager.md#solo-und-stumm) im Show-Manager nicht, nennt ein gelber Hinweis ihre Anzahl, zum Beispiel **1 von 3 Lichtspuren stumm**. Ändern können Sie das nur im Show-Manager.

Die Show läuft auf dem Server, daher zeigen alle offenen Konsolen, das ausgekoppelte Fenster und der Show-Manager dieselbe Position. Die Regeln der Wiedergabe stehen auf der Seite [Show-Manager](../show-manager/show-manager.md#show-abspielen).

## Einschränkungen

- MIDI kann nur starten und stoppen; Pause, Sprünge und Cues gehen nur am Bildschirm.
- Um bei einem Cue zu beginnen, starten Sie die Show und springen dann. Im Show-Manager kann eine gestoppte Show an jeder Stelle starten.
- Wird eine Show gelöscht, haben ihre Show-Steuerelemente danach keine Show mehr.
