# Show-Manager

Im Tab **Show-Manager** bauen Sie zeitgesteuerte Lichtshows zur Musik. Eine Show ist eine Zeitleiste mit einer Audiospur und beliebig vielen Lichtspuren. Auf die Audiospur legen Sie Audiodateien, auf die Lichtspuren Funktionen. Die App findet die Beats in der Musik, zeichnet sie als senkrechte Linien und kann Ihre Funktionen auf jedem Beat einen Schritt weiterschalten.

![Eine Show mit einem Audio-Clip und zwei Lichtspuren während der Wiedergabe](images/show-manager-timeline.png)

## Inhalt

- [Audioausgang einrichten](#audioausgang-einrichten)
- [Show anlegen](#show-anlegen)
- [Audiospur](#audiospur)
  - [Beat-Linien](#beat-linien)
  - [Cues](#cues)
- [Lichtspuren](#lichtspuren)
  - [Solo und Stumm](#solo-und-stumm)
  - [Clip-Einstellungen](#clip-einstellungen)
  - [Überlappende Clips](#überlappende-clips)
- [Rückgängig und Wiederholen](#rückgängig-und-wiederholen)
- [Show abspielen](#show-abspielen)
- [Export und Import](#export-und-import)
- [Einschränkungen](#einschränkungen)

## Audioausgang einrichten

Der Server spielt die Musik ab, nicht der Browser. Wählen Sie, wohin sie geht:

1. Öffnen Sie den Tab **Ein-/Ausgabe**.
2. Setzen Sie unter **Audioausgang** das Häkchen **Verwenden** bei der Soundkarte oder dem Lautsprecher.

Ein Projekt hat einen Audioausgang; wählen Sie einen anderen, ersetzt er den bisherigen. Ohne Audioausgang spielt eine Show trotzdem ihr Licht ab, dann nach der Uhr statt nach der Musik.

## Show anlegen

1. Öffnen Sie den Tab **Show-Manager** und klicken Sie auf **Neue Show**.
2. Geben Sie einen **Name** ein und klicken Sie auf **Speichern**.

Mit der Liste oben links wechseln Sie zwischen den Shows. Die Symbole daneben legen Shows an, benennen sie um und löschen sie. Beim Löschen einer Show wird auch ihr Audio gelöscht.

## Audiospur

Klicken Sie auf **Audio hinzufügen** und wählen Sie eine Datei. Unterstützt werden MP3-, WAV-, FLAC-, Ogg- (Vorbis) und Opus-Dateien bis 200 MB und eine Stunde Länge. Der Server wandelt die Datei einmal um und analysiert sie; bei langen Dateien kann das einige Sekunden dauern. Neues Audio kommt direkt hinter den letzten Audio-Clip.

- Ziehen Sie einen Audio-Clip, um ihn zu verschieben. Sein Anfang rastet an einer nahen Beat-Linie der anderen Audio-Clips ein; halten Sie beim Ziehen Umschalt gedrückt, um ihn frei zu platzieren. Clips auf der Audiospur dürfen aneinanderstoßen, sich aber nicht überlappen; **Speichern** lehnt überlappende Clips ab.
- Klicken Sie einen Audio-Clip an und dann auf **Audio entfernen**, um ihn zu löschen.
- **Audio hinzufügen** und **Audio entfernen** gehen nur ohne ungespeicherte Änderungen: Speichern oder verwerfen Sie zuerst.

### Beat-Linien

Die senkrechten Linien auf der Zeitleiste sind die Beats, die der Server im Audio gefunden hat. Er nutzt dieselbe Beat-Erkennung wie das Steuerelement [Audio-Trigger](../virtual-console/audio-trigger.md): Einsätze von Kick und Bass zwischen 40 und 150 Hz. Die Linien wandern mit ihrem Audio-Clip. Der erste Beat wird erst nach 0,3 s Audio erkannt; ein Kick ganz am Anfang einer Datei hat daher keine Linie.

### Cues

Cues markieren Stellen der Show, zu denen Sie springen wollen, etwa den Refrain oder einen Drop.

1. Setzen Sie den roten Abspielkopf an die Stelle und klicken Sie auf **Cue hinzufügen**. Der Cue rastet an einer nahen Beat-Linie ein und heißt **Cue 1**, **Cue 2** und so weiter.
2. Klicken Sie auf die gelbe Fahne eines Cues auf der Audiospur, um dorthin zu springen; läuft die Show, spielt sie ab dem Cue weiter. Ziehen Sie die Fahne, um den Cue zu verschieben; er rastet an einer nahen Beat-Linie ein. Halten Sie beim Ziehen Umschalt gedrückt, um ihn frei zu platzieren, ohne Einrasten.
3. Ändern Sie den **Cue-Name** oder klicken Sie auf **Cue entfernen**; auch die Entf-Taste entfernt den ausgewählten Cue.
4. Klicken Sie auf **Speichern**.

![Einstellungen eines Cues](images/show-manager-cue.png)

Cues gehören zur Show, nicht zu einem Audio-Clip: Verschieben oder Entfernen von Audio lässt sie, wo sie sind. Sie ändern weder die Länge der Show noch, was sie abspielt. Läuft die Show, zeigt die [virtuelle Konsole](../virtual-console/show-control.md) sie auf ihrer Zeitleiste und als Schaltflächen zum Springen.

## Lichtspuren

1. Klicken Sie auf **Lichtspur hinzufügen**. Klicken Sie auf einen Spurnamen, um die Spur auszuwählen.
2. Klicken Sie auf **Funktion hinzufügen**: Auf der ausgewählten Spur erscheint am roten Abspielkopf ein Clip von 8 s mit der ersten Funktion des Projekts.
3. Ziehen Sie einen Clip, um ihn zu verschieben, auch auf eine andere Lichtspur, und ziehen Sie seinen linken oder rechten Rand, um ihn länger oder kürzer zu machen; der andere Rand bleibt, wo er ist. Clip-Ränder rasten an einer nahen Beat-Linie ein. Halten Sie beim Ziehen Umschalt gedrückt, um ihn frei zu platzieren, ohne Einrasten.
4. Klicken Sie auf **Speichern**.

Mit der Tastatur drücken Sie Tab, bis ein Clip den Fokus hat. Dann verschiebt ←/→ ihn um einen Schritt des Zeitlineals, Umschalt+←/→ macht ihn kürzer oder länger und ↑/↓ verschiebt ihn auf die Lichtspur darüber oder darunter. Pfeiltasten rasten nicht an Beat-Linien ein.

Klicken Sie ohne ausgewählten Clip auf einen Spurnamen, um die Spur umzubenennen (**Spurname**) oder zu löschen (**Spur entfernen**). Mit den Lupen-Symbolen oder dem Mausrad über der Zeitleiste vergrößern und verkleinern Sie sie; beim Mausrad bleibt die Stelle unter dem Mauszeiger, wo sie ist. Halten Sie Umschalt gedrückt, um mit dem Mausrad seitwärts zu blättern. Weit vergrößert zeigt das Zeitlineal Schritte bis zu 10 ms und Zeiten als `m:ss.mmm`, zum Beispiel `0:11.570`.

### Solo und Stumm

Die Schaltflächen unter einem Spurnamen legen fest, welche Lichtspuren spielen, etwa um eine Spur allein zu prüfen:

- **S** (Solo): Nur Spuren mit Solo spielen. Solo geht auch für mehrere Spuren.
- **M** (Stumm): Die Spur spielt nicht, auch wenn sie auf Solo steht.

Spuren, die nicht spielen, sind abgeblendet. Die Schaltflächen wirken sofort, auch während die Show läuft; die Musik spielt weiter. Ist die Show pausiert, bleibt ihr Licht eingefroren und die Änderung gilt, sobald Sie auf **Abspielen** klicken.

- Stummschalten stoppt die Funktionen der Spur, als wären ihre Clips zu Ende, auch mit **Ausblenden beim Stopp**. Eine Funktion, die auch auf einer anderen spielenden Spur läuft, läuft weiter.
- Heben Sie Stumm mitten in einem Clip auf, startet seine Funktion dort: mit **Dem Beat folgen** auf dem Schritt, den sie erreicht hätte, sonst mit ihrem ersten Schritt.
- Solo und Stumm werden nicht mit der Show gespeichert oder exportiert. Sie gelten in allen offenen Fenstern und auch, wenn die Show über die virtuelle Konsole läuft, bis Sie ein anderes Projekt öffnen oder der Server neu startet.

### Clip-Einstellungen

Klicken Sie einen Clip an, um ihn zu ändern:

![Einstellungen eines Clips](images/show-manager-clip.png)

- **Funktion**: die Funktion, die der Clip abspielt.
- **Funktion öffnen** öffnet diese Funktion in ihrem Editor, in einem neuen Browser-Tab. Die Show bleibt mit ihren ungespeicherten Änderungen offen. Änderungen, die Sie im Editor speichern, gelten ab dem nächsten Start der Funktion. Haben Sie eine Funktion umbenannt, speichern Sie die Show und laden Sie ihren Tab neu, um den neuen Namen zu sehen.
- **Dem Beat folgen** (bei neuen Clips an): Die Funktion startet dunkel und geht auf jedem Beat innerhalb des Clips einen Schritt weiter. Aus: Die Funktion läuft ab dem Anfang des Clips mit ihrem eigenen Timing.
- **Clip entfernen** oder die Entf-Taste löscht den Clip.
- **Start**, **Dauer** und **Ende** zeigen die Zeiten des Clips auf die Millisekunde genau und folgen dem Clip, während Sie ihn ziehen. Geben Sie eine Zeit als `m:ss.mmm` ein, zum Beispiel `0:11.586` (auch mit Komma), und drücken Sie Enter oder verlassen Sie das Feld; Escape verwirft sie. **Start** verschiebt den Clip und behält seine Länge, **Dauer** und **Ende** ändern seine Länge und behalten seinen Anfang. Ein Clip ist mindestens 0,1 s lang, Zeiten reichen bis 12 Stunden. Eingegebene Zeiten rasten nicht an Beat-Linien ein.

### Überlappende Clips

Clips auf verschiedenen Spuren dürfen sich überlappen.

- Clips verschiedener Funktionen spielen gleichzeitig. Nutzen sie denselben Kanal, gewinnt auf Intensitätskanälen der höchste Wert und auf allen anderen Kanälen, etwa Shutter oder Strobe, der zuletzt gestartete Clip. Diese anderen Werte bleiben nach dem Ende ihres Clips stehen, bis ein anderer Clip den Kanal setzt oder die Show stoppt; ein Sprung zu einem Cue oder der Start einer anderen Show behält sie. Siehe [DMX-Ansicht](../projects/dmx-view.md#wie-sich-manuelle-werte-und-laufende-funktionen-mischen).
- Clips derselben Funktion teilen sich eine laufende Funktion: Sie läuft, solange einer von ihnen unter dem Abspielkopf liegt, und folgt dem Beat, wenn einer von ihnen das tut.
- Zwei Clips derselben Funktion direkt hintereinander starten die Funktion beim zweiten Clip neu.

## Rückgängig und Wiederholen

Drücken Sie Strg+Z (Cmd+Z auf dem Mac), um die letzte Änderung an der Show rückgängig zu machen, und Strg+Y (Cmd+Y), um sie zu wiederholen. Das gilt für Licht-Clips, Lichtspuren, Cues, das Verschieben von Audio-Clips, **Laufende Funktionen beim Start stoppen**, **Beim Start der Show starten** und **Beim Ende der Show starten**; ein ganzes Ziehen ist ein Schritt, und auch **Abbrechen** lässt sich rückgängig machen.

- Eine neue Änderung nach dem Rückgängigmachen verwirft die Schritte, die Sie wiederholen könnten.
- Rückgängig geht auch hinter **Speichern** zurück; die Show hat dann wieder ungespeicherte Änderungen.
- In einem Textfeld machen die Tasten stattdessen Ihre Eingabe rückgängig.
- Der Wechsel zu einer anderen Show sowie das Hinzufügen oder Entfernen von Audio leeren den Verlauf. Das Umbenennen einer Show wird sofort gespeichert und nicht rückgängig gemacht.

## Show abspielen

Nutzen Sie **Abspielen**, **Pause** und **Stopp** oben rechts. Die Zeiten zeigen vergangene, gesamte und verbleibende Zeit.

- Ziehen Sie die rote Markierung oder klicken bzw. ziehen Sie irgendwo auf dem Zeitlineal, um vor- und zurückzuspulen. Läuft die Show, springt sie beim Loslassen dorthin. Ist sie pausiert oder gestoppt, legt die Markierung fest, wo **Abspielen** beginnt.
- **Pause** hält die Musik an und friert das Licht der Show ein, wie es gerade ist, auch mitten in einer Überblendung; **Abspielen** macht dort weiter. Funktionen, die Sie selbst gestartet haben, etwa über eine Konsolentaste, laufen weiter.
- Eine eingefrorene Funktion gilt weiter als laufend: Ihre Konsolentaste leuchtet weiter, und wenn Sie sie dort stoppen, geht ihr Licht aus. **Abspielen** startet sie wieder, wenn ihr Clip noch nicht vorbei ist.
- Am Ende der Show oder bei **Stopp** werden die Funktionen der Show beendet. Auch das Löschen der Show oder das Öffnen eines anderen Projekts stoppt sie.
- **Beim Start der Show starten** (bei neuen Shows leer) enthält bis zu 32 Funktionen, die mit der Show starten, zum Beispiel eine, die den Strobe aus lässt. Wählen Sie sie über der Zeitleiste aus und klicken Sie auf **Speichern**.
  - Sie starten, wenn Sie die Show starten oder von einer anderen Show zu ihr wechseln, nicht beim Fortsetzen nach **Pause**, beim Verschieben der Markierung oder beim Sprung zu einem Cue. Schalten Sie eine während der Show aus, bleibt sie aus.
  - Auf Shutter-, Strobe- und anderen Kanälen, die weder Dimmer noch Farbe sind, hat jeder Clip Vorrang vor ihnen. Nach dem Clip geht der Kanal auf ihren Wert zurück.
  - Auf Dimmer- und Farbkanälen gewinnt der höchste Wert. Ihr Licht bleibt also die ganze Show über sichtbar, auch in dunklen Passagen.
  - Eine Konsolentaste zum Umschalten ist an, solange sie laufen, auch wenn die Show sie gestartet hat. Auf einem MIDI-Controller zeigt ihre LED dann [**Monitor**](../virtual-console/virtual-console.md#led-feedback) oder, wenn dafür kein Aussehen festgelegt ist, **An**.
  - Eine Funktion, die schon läuft, läuft ohne Neustart weiter, auch wenn **Laufende Funktionen beim Start stoppen** angehakt ist.
  - Sie laufen bei **Pause** und nach der Show weiter. Zum Ausschalten stoppen Sie sie selbst, etwa mit einer Konsolentaste. Die nächste Show stoppt sie nur, wenn bei ihr **Laufende Funktionen beim Start stoppen** angehakt ist und sie sie nicht selbst enthält.
- **Beim Ende der Show starten** (bei neuen Shows leer) enthält bis zu 32 Funktionen, die starten, wenn die Show zu Ende gespielt ist oder Sie auf **Stopp** klicken, zum Beispiel ein Grundlicht. Wählen Sie sie über der Zeitleiste aus und klicken Sie auf **Speichern**.
  - Sie starten, bevor die Funktionen der Show stoppen; dazwischen wird es auf der Bühne also nicht dunkel. Zum Ausschalten stoppen Sie sie selbst, etwa mit einer Konsolentaste.
  - Sie starten nicht bei **Pause**, bei einem Sprung, beim Start einer anderen Show, wenn die Show gelöscht oder durch einen Import ersetzt wird oder wenn Sie ein anderes Projekt öffnen.
  - Eine Funktion, die schon über die Konsole läuft, läuft weiter. Eine, die die Show selbst abspielt, beginnt mit ihrem eigenen Timing von vorn.
  - Eine Konsolentaste zum Umschalten ist an, solange alle ihre Funktionen laufen, also auch bei Funktionen, die die Show gestartet hat; ein Druck schaltet sie aus. Auf einem MIDI-Controller zeigt ihre LED [**Monitor**](../virtual-console/virtual-console.md#led-feedback) oder, wenn dafür kein Aussehen festgelegt ist, **An**.
  - Sie laufen weiter, wenn die nächste Show startet, außer bei dieser ist **Laufende Funktionen beim Start stoppen** angehakt und sie stehen dort nicht unter **Beim Start der Show starten**.
- Eine Funktion, bei der im Sequenz-Editor **Ausblenden beim Stopp** gesetzt ist, blendet nach dem Ende ihres Clips über diese Zeit aus, auch bei **Stopp**. **Pause** friert auch dieses Ausblenden ein. Nur Dimmer- und Farbkanäle blenden aus; Shutter-, Strobe- und Makro-Kanäle behalten ihren Wert, bis das Ausblenden vorbei ist.
- Der Server spielt die gespeicherte Show. Ungespeicherte Änderungen werden erst nach **Speichern** abgespielt.
- Es läuft immer nur eine Show. Starten Sie eine andere, wird die laufende beendet.
- **Laufende Funktionen beim Start stoppen** (bei neuen Shows aus) stoppt beim Start der Show alle laufenden Funktionen, egal wer sie gestartet hat. So mischt sich nichts in die Show, was von der Konsole noch an ist. Nur die Funktionen unter **Beim Start der Show starten** laufen weiter. Setzen Sie das Häkchen über der Zeitleiste und klicken Sie auf **Speichern**.
  - Es wirkt, wenn Sie die Show starten oder von einer anderen Show zu ihr wechseln, nicht beim Fortsetzen nach **Pause**, beim Verschieben der Markierung oder beim Sprung zu einem Cue. Funktionen, die Sie während der Show starten, laufen weiter.
  - **Ausblenden beim Stopp** gilt weiterhin, und Shutter-, Strobe- und andere Werte, die weder Dimmer noch Farbe sind, bleiben, bis ein Clip oder eine Startfunktion den Kanal setzt oder die Show stoppt. Manuelle Werte und Fader bleiben, wie sie sind.
  - [Audio-Trigger](../virtual-console/audio-trigger.md) bleiben eingeschaltet und können während der Show wieder Funktionen starten.
- Läuft eine Funktion schon, wenn ihr Clip beginnt, etwa über eine Konsolentaste, bleibt sie der Konsole überlassen: Die Show startet sie weder neu noch beendet sie sie.
- Ein [Globaler Tap](../virtual-console/global-tap.md) schaltet auch die Funktionen weiter, die eine Show abspielt. Zwischen den Taps behalten sie das Timing der Show, auch wenn das getappte Tempo bleibt.

Um eine Show aus der virtuellen Konsole zu starten, nutzen Sie das Steuerelement [Show](../virtual-console/show-control.md).

## Export und Import

**Projekte exportieren** in der Projektliste speichert alle Projekte in einer Datei, `projects.zip`, mit ihren Shows und deren Audio. **Projekte importieren** liest diese Datei ein, etwa auf einem anderen Computer:

- Die Shows in der Datei ersetzen die Shows des Projekts. Shows, die nicht in der Datei sind, werden samt Audio gelöscht.
- Die Datei darf höchstens 5 GB groß sein; eine Stunde Show-Audio braucht etwa 690 MB.
- Ältere Exporte als `.json` lassen sich nicht mehr importieren.

## Einschränkungen

- Musik und Licht können um die Verzögerung der Soundkarte auseinanderliegen; es gibt keine Einstellung, um sie auszugleichen.
- Audio-Clips können sich nicht überlappen und werden daher nie gemischt.
- Änderungen an einer laufenden Show gelten erst beim nächsten Start.
- Während eine Funktion beim Stopp ausblendet, zählen ihre Shutter-, Strobe-, Makro- und anderen Nicht-Dimmer-Kanäle weiter: Nutzt eine andere Funktion denselben Kanal, gewinnt bis zum Ende des Ausblendens der höhere Wert.
