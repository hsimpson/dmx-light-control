# Show

Das Steuerelement **Show** spielt eine Show aus dem [Show-Manager](../show-manager/show-manager.md) auf der virtuellen Konsole ab, wie ein Audio-Player: Abspielen, Pause, Stopp und eine Zeitleiste mit vergangener, gesamter und verbleibender Zeit und eine Schaltfläche je Cue. Machen Sie das Steuerelement im Editor größer, wachsen Schaltflächen, Zeiten und Zeitleiste mit.

![Ein Show-Steuerelement, während seine Show läuft](images/show-control.png)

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

Nutzen Sie die Tasten im ausgekoppelten Fenster (das Symbol **Auskoppeln** im Bereich **Konsole**). Im Editor lassen sie sich nicht drücken.

- **Abspielen** startet die Show am Anfang; eine pausierte Show macht dort weiter, wo sie war.
- **Pause** hält die Musik an, friert das Licht der Show ein, wie es gerade ist, und behält die Position.
- **Stopp** beendet die Show und startet die Funktionen unter [Beim Ende der Show starten](../show-manager/show-manager.md#show-abspielen), falls sie welche hat.
- Ziehen oder klicken Sie auf der Zeitleiste oder bewegen Sie sie mit den Pfeiltasten, um zu springen: Die Show spielt ab der Stelle, an der Sie loslassen, auch wenn sie pausiert oder gestoppt ist.
- Die gelben Linien auf der Zeitleiste sind die [Cues](../show-manager/show-manager.md#cues) der Show. Darunter hat jeder Cue eine Schaltfläche mit seinem Namen; klicken Sie darauf, um die Show ab diesem Cue abzuspielen. Die Schaltfläche des zuletzt passierten Cues ist hervorgehoben.
- Läuft die Show oder ist sie pausiert, nennt **Als Nächstes: … in …** hinter den Zeiten den nächsten Cue und zählt bis zu ihm herunter.
- Spielen Lichtspuren wegen [Solo oder Stumm](../show-manager/show-manager.md#solo-und-stumm) im Show-Manager nicht, nennt ein gelber Hinweis ihre Anzahl, zum Beispiel **1 von 3 Lichtspuren stumm**. Ändern können Sie das nur im Show-Manager.
- Eine dem Steuerelement zugewiesene MIDI-Taste wirkt wie Abspielen und Pause in einem: Ein Druck spielt seine Show ab oder pausiert sie, während sie läuft. Ihre LED leuchtet, solange die Show läuft.

Die Show läuft auf dem Server, daher zeigen alle offenen Konsolen, das ausgekoppelte Fenster und der Show-Manager dieselbe Position. Die Regeln der Wiedergabe stehen auf der Seite [Show-Manager](../show-manager/show-manager.md#show-abspielen).

## Einschränkungen

- MIDI kann nur abspielen und pausieren; Stopp, Sprünge und Cues gehen nur am Bildschirm.
- Wird eine Show gelöscht, haben ihre Show-Steuerelemente danach keine Show mehr.
