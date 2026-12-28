# Master-Dimmer

Das Steuerelement **Master-Dimmer** ist ein Fader, der über den normalen Dimmern liegt. Er senkt das Licht ab, ohne einen anderen Fader zu bewegen. Ziehen Sie ihn wieder hoch, stimmt die Mischung wie zuvor. Als **Grandmaster** dimmt er alle Lichter, als **Submaster** nur, was sein eigener Rahmen steuert.

## Inhalt

- [Steuerelement hinzufügen und einrichten](#steuerelement-hinzufügen-und-einrichten)
- [Grandmaster und Submaster](#grandmaster-und-submaster)
- [Was gedimmt wird](#was-gedimmt-wird)
- [Beispiel: ein Master für eine Gruppe von Lichtern](#beispiel-ein-master-für-eine-gruppe-von-lichtern)
- [Einschränkungen](#einschränkungen)

## Steuerelement hinzufügen und einrichten

1. Öffnen Sie den Tab **Virtuelle Konsole**.
2. Ziehen Sie **Master-Dimmer** aus **Steuerelement hinzufügen** auf die Arbeitsfläche, oder für den Submaster eines Rahmens auf diesen Rahmen, und klicken Sie es an, um es auszuwählen.
3. Wählen Sie die **Ausrichtung**: **Vertikal** oder **Horizontal**.
4. Wählen Sie den **Modus**: **Grandmaster** oder **Submaster**. Ein neues Steuerelement ist ein Grandmaster.
5. Um einen Fader oder Drehregler eines MIDI-Controllers zu nutzen, wählen Sie ihn unter **MIDI-Eingang** aus, wie bei einem Schieberegler.
6. Klicken Sie auf **Speichern**.

![Die Einstellungen eines Master-Dimmers](images/master-dimmer-settings.png)

Bewegen Sie den Fader im ausgekoppelten Fenster (Symbol **Auskoppeln** im Panel **Konsole**) oder mit dem zugewiesenen MIDI-Bedienelement. Im Editor lässt sich der Fader nicht bewegen. Er reicht von 0 bis 100 %:

![Ein Master-Dimmer auf 60 %](images/master-dimmer-control.png)

## Grandmaster und Submaster

|                                                         | Grandmaster                                                                                       | Submaster                                                                                |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **Dimmt**                                               | Alle Lichter                                                                                      | Was die Steuerelemente in seinem eigenen Rahmen ausgeben, auch in Rahmen darin           |
| **Umfasst**                                             | Regler, Taster, Funktionen, Shows, Audio-Trigger und Werte, die in anderen Ansichten gesetzt sind | Regler, Taster und Audio-Trigger des Rahmens und die Funktionen, die sie gestartet haben |
| **Dasselbe Licht, von außerhalb des Rahmens gesteuert** | Gedimmt                                                                                           | Nicht gedimmt                                                                            |

Ein Submaster, der in keinem Rahmen liegt, umfasst seine ganze Seite.

Mehrere Master multiplizieren sich: Mit einem Submaster auf 50 % und einem Grandmaster auf 50 % steht das Licht auf 25 %. Das gilt auch für zwei Master derselben Art und für einen Submaster in einem Rahmen, der selbst in einem Rahmen mit Submaster liegt.

Eine Funktion folgt dem Submaster des Steuerelements, das sie zuletzt gestartet hat. Blendet sie beim Stopp aus, beginnt das Ausblenden beim gedimmten Pegel.

## Was gedimmt wird

Ein Master skaliert die Intensitätskanäle gepatchter Fixtures: Dimmer, Rot, Grün, Blau, Weiß, Amber und UV. Shutter-, Strobe- und Farbmakro-Kanäle behalten ihren Wert, ebenso Kanäle, auf denen kein Fixture gepatcht ist.

Die anderen Fader und Taster zeigen weiter ihre eigenen Werte an. Die [DMX-Ansicht](../projects/dmx-view.md) und die 3D-Ansicht zeigen das Licht so, wie es gesendet wird, also mit den Mastern.

## Beispiel: ein Master für eine Gruppe von Lichtern

1. Legen Sie einen Rahmen an, zum Beispiel `Uplights`, mit den Reglern und Tastern für diese Lichter.
2. Ziehen Sie einen **Master-Dimmer** in den Rahmen, stellen Sie den **Modus** auf **Submaster** und speichern Sie.
3. Öffnen Sie das ausgekoppelte Fenster, ziehen Sie die Regler im Rahmen hoch und starten Sie mit einem seiner Taster eine Funktion.
4. Senken Sie den Master auf 50 %: Die Regler und die Funktion dieses Rahmens stehen auf halbem Pegel, alle anderen Lichter bleiben, wie sie sind.
5. Ziehen Sie ihn auf 100 %: Das Bild ist wieder wie zuvor.

## Einschränkungen

- Eine Show ignoriert Submaster, auch wenn Sie sie mit einem Steuerelement **Show** im Rahmen abspielen. Nur ein Grandmaster dimmt sie. Die Ausnahme ist eine Funktion, die ein Steuerelement im Rahmen schon gestartet hat, wenn die Show sie erreicht: Sie läuft von der Konsole aus weiter und bleibt gedimmt. **Laufende Funktionen beim Start stoppen** in der Show verhindert das, außer bei Funktionen, die in der Show unter **Beim Start der Show starten** stehen.
- Die Position wird nicht gespeichert: Ein Master steht nach jedem Neustart und beim Wechsel in ein anderes Projekt auf 100 %. Beim Speichern der Konsole bleibt er, wo er ist.
- Ein Fader an einem MIDI-Controller wirkt erst, wenn Sie ihn bewegen. Er kann also tiefer stehen als die 100 %, mit denen der Master beginnt.
- Wenn Sie einen abgesenkten Master löschen, geht das Licht, das er gedimmt hat, sofort auf vollen Pegel zurück.
