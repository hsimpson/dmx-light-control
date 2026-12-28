# Sequenz

Eine **Sequenz** ist eine Funktion, die eine Liste von Schritten nacheinander abspielt. Jeder Schritt setzt DMX-Kanalwerte, etwa für Dimmer und Farbe, und hat eigene Zeiten für Einblenden, Halten und Ausblenden. Sie bauen Sequenzen im Tab **Funktionen**: Sie wählen die Fixtures, füllen eine Tabelle aus Schritten und Kanälen und probieren das Ergebnis im Live-Modus an den Lichtern aus. Wie jede Funktion startet eine Sequenz über einen Button der virtuellen Konsole, einen Show-Clip, einen Tap oder den Beat.

![Der Sequenz-Editor mit zwei LED-Pars und vier Schritten](images/sequence-editor.png)

## Inhalt

- [Die Funktionsliste](#die-funktionsliste)
  - [Funktion löschen](#funktion-löschen)
- [Sequenz anlegen](#sequenz-anlegen)
- [Einstellungen der Sequenz](#einstellungen-der-sequenz)
- [Fixtures wählen](#fixtures-wählen)
- [Schritte bearbeiten](#schritte-bearbeiten)
  - [Zellen und Tastatur](#zellen-und-tastatur)
  - [Schritte hinzufügen, verschieben und entfernen](#schritte-hinzufügen-verschieben-und-entfernen)
  - [Kanäle finden](#kanäle-finden)
- [Live-Modus](#live-modus)
- [Schritte vom Licht erfassen](#schritte-vom-licht-erfassen)
- [Speichern und verlassen](#speichern-und-verlassen)
- [Wie eine Sequenz abläuft](#wie-eine-sequenz-abläuft)
  - [Schritte und Überblendungen](#schritte-und-überblendungen)
  - [Richtung und Ablauf](#richtung-und-ablauf)
  - [Ausblenden beim Stopp](#ausblenden-beim-stopp)
- [Sequenz verwenden](#sequenz-verwenden)
- [Einschränkungen](#einschränkungen)

## Die Funktionsliste

Der Tab **Funktionen** listet alle Funktionen des Projekts auf, Sequenzen ebenso wie [RGB-Matrizen](rgb-matrix.md).

![Die Funktionsliste mit drei Sequenzen und einer RGB-Matrix](images/sequence-list.png)

- **Name** und **Typ**: der Name der Funktion und ihr Typ, **Sequenz** oder **RGB-Matrix**.
- **Richtung** und **Ablauf**: die Einstellungen der Funktion, wie sie gespeichert sind: `Forward` oder `Backward` und `Loop`, `SingleShot` oder `PingPong`.
- **Schritte**: die Anzahl der Schritte einer Sequenz. Bei einer RGB-Matrix bleibt das Feld leer.
- Das Stiftsymbol (**Funktion bearbeiten**) öffnet die Funktion in ihrem Editor. Das Papierkorbsymbol (**Funktion löschen**) löscht sie.

Geben Sie einen Teil des Namens in **Funktionen filtern** ein, um nur Funktionen zu sehen, deren Name ihn enthält. Groß- und Kleinschreibung spielt keine Rolle. Leeren Sie das Feld, um wieder alle Funktionen zu sehen.

Klicken Sie auf **Funktion hinzufügen** und wählen Sie **Sequenz** oder **RGB-Matrix**, um eine Funktion anzulegen.

### Funktion löschen

1. Klicken Sie auf das Papierkorbsymbol der Funktion.
2. Nutzen Steuerelemente der virtuellen Konsole die Funktion, listet der Dialog sie unter „Diese Funktion ist an Steuerelemente der virtuellen Konsole gebunden:“ auf, jeweils als `Seitenname / Beschriftung des Steuerelements`. Auch Balken eines **Audio-Trigger**-Steuerelements, sein Beat-Balken und seine Liste **Beim Ausschalten starten** zählen mit.
3. Klicken Sie auf **Funktion löschen**, um zu bestätigen, oder auf **Abbrechen**.

Das Löschen stoppt die Funktion, falls sie läuft, entfernt sie aus den Steuerelementen, die sie nutzen (die Steuerelemente bleiben, ohne Funktion), und entfernt ihre Clips aus den Shows des Projekts. Vor Show-Clips warnt der Dialog nicht.

## Sequenz anlegen

1. Öffnen Sie den Tab **Funktionen**, klicken Sie auf **Funktion hinzufügen** und wählen Sie **Sequenz**.
2. Geben Sie einen **Name** ein.
3. Legen Sie die [Einstellungen der Sequenz](#einstellungen-der-sequenz) fest und [wählen Sie die Fixtures](#fixtures-wählen).
4. Füllen Sie die [Schritte](#schritte-bearbeiten) aus. Eine neue Sequenz beginnt mit einem leeren Schritt.
5. Klicken Sie auf **Speichern**.

Mit dem Stiftsymbol in der Funktionsliste öffnen Sie eine Sequenz wieder. Eine Sequenz bleibt eine Sequenz: Sie lässt sich nicht in eine RGB-Matrix umwandeln und umgekehrt.

## Einstellungen der Sequenz

Die Einstellungen stehen in der obersten Zeile des Editors:

- **Name**: 1 bis 255 Zeichen, im Projekt eindeutig.
- **Richtung**: **Vorwärts** oder **Rückwärts**. Siehe [Richtung und Ablauf](#richtung-und-ablauf).
- **Ablauf**: **Schleife**, **Einmal** oder **Ping-Pong**. Siehe [Richtung und Ablauf](#richtung-und-ablauf).
- **Ausblenden beim Stopp**: Nach dem Stopp der Sequenz blenden ihre Dimmer- und Farbkanäle in dieser Zeit auf 0 aus, 0 bis 60000 ms. 0 stoppt sofort. Siehe [Ausblenden beim Stopp](#ausblenden-beim-stopp).

## Fixtures wählen

Unter der obersten Zeile zeigt die Leiste **Fixtures** an, wie viele der Fixtures des Projekts die Sequenz nutzt, zum Beispiel „2 von 3“. Klicken Sie auf die Leiste, um die Liste zu öffnen:

- Haken Sie ein Fixture an, um seine Kanäle in die Tabelle aufzunehmen. Die Zahl in Klammern unterscheidet Fixtures mit gleichem Namen; sie zählt in der Reihenfolge der DMX-Adressen hoch.
- **Fixtures filtern** grenzt die Liste nach Namen ein. Passt nichts, steht in der Liste „Keine Fixtures gefunden“.
- Solange kein Fixture angehakt ist, steht in der Liste „Fixtures hinzufügen, um ihre Kanäle zu bearbeiten“.

Die Fixtures sind die, die Sie im [Tab Geräte](../projects/fixtures.md) gepatcht haben. Die Auswahl bestimmt nur, welche Kanäle Sie sehen und bearbeiten. Die Sequenz spielt jeden Kanal, der einen Wert hat, egal ob sein Fixture angehakt ist.

Nehmen Sie den Haken bei einem Fixture weg, das Werte in den Schritten hat, fragt der Dialog **Fixtures entfernen**: „Die entfernten Fixtures haben Werte in dieser Sequenz. Ihre Werte aus allen Schritten löschen?“ **Entfernen** löscht die Werte, **Abbrechen** lässt das Fixture angehakt.

## Schritte bearbeiten

Die Schritttabelle hat eine Spalte je Schritt und eine Zeile je Einstellung:

- Die obersten drei Zeilen legen die Zeiten jedes Schritts fest: **Einblenden**, **Halten** und **Ausblenden**, in Millisekunden. Ein neuer Schritt hat alle drei auf 0.
- Darunter hat jedes angehakte Fixture eine Gruppe von Zeilen, eine je Kanal, benannt wie `Rot · 2`: der Kanalname und seine DMX-Adresse.
- Eine Zelle enthält einen DMX-Wert von 0 bis 255. Eine leere Zelle bedeutet, dass der Schritt diesen Kanal nicht setzt, und der Kanal wird als 0 abgespielt. Siehe [Schritte und Überblendungen](#schritte-und-überblendungen).

Klicken Sie auf eine Zelle, um sie auszuwählen. Der Schritt der ausgewählten Zelle ist der gewählte Schritt: Sein Spaltentitel ist hervorgehoben, und der [Live-Modus](#live-modus) und das [Erfassen](#schritte-vom-licht-erfassen) arbeiten mit ihm.

### Zellen und Tastatur

Klicken Sie einmal in die Tabelle, damit sie den Tastaturfokus erhält.

- Die Pfeiltasten bewegen die Auswahl. Halten Sie Shift gedrückt oder klicken Sie mit Shift, um einen Block von Zellen auszuwählen. Tab und Shift+Tab springen zum nächsten und zum vorigen Schritt.
- Enter, F2 oder ein Doppelklick bearbeitet die Zelle. Tippen Sie eine Ziffer, beginnt die Bearbeitung mit dieser Ziffer.
- Enter übernimmt den Wert und springt eine Zeile nach unten. Tab übernimmt ihn und springt zum nächsten Schritt. Strg+Enter (Cmd+Enter auf dem Mac) übernimmt ihn für den ganzen ausgewählten Block. Escape verwirft ihn. Ein Klick an eine andere Stelle übernimmt ihn.
- Entf oder Rücktaste leert die ausgewählten Zellen. Eine geleerte Zeitzelle wird auf 0 gesetzt.
- Strg+C und Strg+V (Cmd auf dem Mac) kopieren und fügen einen Block als tabulatorgetrennten Text ein, sodass Sie Blöcke mit einer Tabellenkalkulation austauschen können. Das Einfügen beginnt oben links in der Auswahl und legt nie Schritte an: Werte hinter dem letzten Schritt oder der letzten Zeile fallen weg.
- DMX-Werte über 255 werden zu 255, Dezimalwerte werden gerundet. Zeiten sind ganze Millisekunden, 0 oder mehr. Text, der keine Zahl ist, wird ignoriert.

Füllen, Löschen, Kopieren und Einfügen betreffen nur die Zeilen, die Sie sehen: Kanäle eingeklappter Fixtures werden übersprungen.

### Schritte hinzufügen, verschieben und entfernen

- **Schritt hinzufügen** hängt einen leeren Schritt am Ende an.
- Ziehen Sie den Griff (**Schritt ziehen**) im Titel eines Schritts, um den Schritt an eine andere Position zu verschieben.
- Das Menü im Titel eines Schritts (zum Beispiel **Aktionen für Schritt 2**) bietet **Schritt duplizieren**, das eine Kopie direkt hinter dem Schritt einfügt, **Schritt davor einfügen**, **Schritt danach einfügen** und **Schritt entfernen**. Das Entfernen eines Schritts fragt nicht nach. Ohne Schritte steht in der Tabelle „Noch keine Schritte. Füge einen Schritt hinzu, um zu beginnen.“

### Kanäle finden

- **Kanäle filtern** behält die Fixtures und Kanäle, in deren Namen Ihr Text vorkommt.
- Jedes Fixture ist eine Gruppe. Die Fixture-Gruppen sind anfangs eingeklappt; klicken Sie auf den Pfeil einer Gruppe (zum Beispiel **LED Par [1] umschalten**), um sie zu öffnen, oder nutzen Sie **Alle ausklappen** und **Alle einklappen**.
- Die letzte Gruppe, **Nicht gepatcht**, erscheint, wenn Schritte Werte für Kanäle enthalten, die keines der angehakten Fixtures abdeckt, zum Beispiel nachdem Sie die Startadresse eines Fixtures geändert haben. Diese Werte bearbeiten Sie wie alle anderen.

## Live-Modus

Der Live-Modus schickt den gewählten Schritt an die echten Fixtures, sodass Sie sehen, was Sie bearbeiten.

1. Klicken Sie auf eine Zelle des Schritts, den Sie sehen wollen.
2. Schalten Sie **Live** ein. Ein rotes Abzeichen **LIVE** erscheint.
3. Wählen Sie einen anderen Schritt oder ändern Sie einen Wert: Das Licht folgt.

Der Editor setzt das Licht auf den Schritt als Standbild: Einblenden, Halten und Ausblenden werden nicht abgespielt. Kanäle der angehakten Fixtures, die der Schritt nicht setzt, und Kanäle, an die Steuerelemente der virtuellen Konsole gebunden sind, gehen auf 0, sodass Sie nur diesen Schritt sehen. Eine laufende Funktion ist darauf weiter zu sehen, ebenso ein Wert, den eine gestoppte Funktion hält: Die 0 von Live übersteuert keine Funktion. Stoppen Sie laufende Funktionen, bevor Sie **Live** nutzen. Die [DMX-Ansicht](../projects/dmx-view.md) zeigt die Werte, die ausgegeben werden.

Solange Live an ist, erscheinen unter der Tabelle die **Live-Kanalschieber**, ein senkrechter Schieberegler je Kanal, nach Fixtures gruppiert:

![Der Editor im Live-Modus mit Kanalschiebern und erfassten Kanälen](images/sequence-live.png)

- Ein Schieberegler zeigt den Wert des gewählten Schritts, bei einer leeren Zelle 0.
- Bewegen Sie einen Schieberegler, schreibt das seinen Wert in den gewählten Schritt und setzt das Licht sofort. Klicken Sie auf **Speichern**, um ihn zu behalten.
- Ist kein Fixture angehakt, steht im Bereich „Keine Fixture-Kanäle ausgewählt.“

**Live** lässt sich nur einschalten, solange die Verbindung zum Server offen ist und ein Schritt gewählt ist. Schalten Sie **Live** aus oder verlassen Sie den Editor, setzt der Editor jeden Kanal, den er gezeigt hat, als manuellen Wert auf 0: Laufende Funktionen und gehaltene Werte sind wieder zu sehen, und ein manueller Pegel, den ein Bedienelement der Konsole auf diesen Kanälen gesetzt hatte, wird gelöscht. Nach einem Verbindungsabbruch geschieht das, sobald die App wieder verbunden ist. Bei einem Verbindungsabbruch erscheint „Live-Vorschau beendet, weil die DMX-Verbindung getrennt wurde.“

## Schritte vom Licht erfassen

Das Erfassen baut Schritte aus Lichtern, die Sie anderswo einstellen, zum Beispiel mit einem MIDI-Controller, der einem Schieberegler der virtuellen Konsole zugewiesen ist, oder mit der Konsole in einem zweiten Browserfenster. Solange der Editor offen ist, zählt er die Kanäle der angehakten Fixtures, die sich ändern, ohne dass der Editor sie gesendet hat. Der Text neben **Live** zeigt die Anzahl, zum Beispiel „2 Kanäle erfasst“. Die Schieberegler des Live-Modus zählen nicht mit; deren Werte gehen direkt in den Schritt.

- **Als Schritt speichern** hängt einen Schritt am Ende an, in dem jeder erfasste Kanal seinen aktuellen Wert hat. Der neue Schritt übernimmt Einblenden, Halten und Ausblenden des gewählten Schritts, oder 0, wenn kein Schritt gewählt ist, und wird zum gewählten Schritt.
- **Schritt aktualisieren** schreibt die erfassten Werte in den gewählten Schritt. Seine übrigen Werte bleiben.
- **Leeren** vergisst die erfassten Kanäle und ändert keinen Schritt.

Die drei Buttons sind gesperrt, solange nichts erfasst ist, und **Schritt aktualisieren** braucht zusätzlich einen gewählten Schritt. **Als Schritt speichern** und **Schritt aktualisieren** leeren danach die erfassten Kanäle. Läuft irgendeine Funktion, zeigt der Editor „Laufende Funktionen verändern ebenfalls erfasste Kanäle.“: Ihre Ausgabe zählt ebenfalls als erfasst, stoppen Sie sie also zuerst.

Solange ein [Grandmaster](../virtual-console/master-dimmer.md) unter 100 % steht oder ein [Blackout](../virtual-console/virtual-console.md#blackout-taster) an ist, ist das Erfassen aus, und der Editor zeigt „Das Erfassen ist aus, solange ein Grandmaster unter 100 % steht oder ein Blackout an ist.“: Die Lichter zeigen gedimmte Werte, die beim Abspielen der Sequenz noch einmal gedimmt würden. Ziehen Sie den Grandmaster zuerst auf 100 % und beenden Sie den Blackout.

## Speichern und verlassen

- **Speichern** speichert die ganze Sequenz. Eine neue Sequenz wird angelegt, und der Editor bleibt auf ihr geöffnet. Schlägt das Speichern fehl, zum Beispiel weil der Name vergeben ist, zeigt eine rote Meldung den Grund.
- Der Pfeil (**Zurück**) führt zur Funktionsliste. Bei ungespeicherten Änderungen fragt der Dialog **Ungespeicherte Änderungen**: „Es gibt ungespeicherte Änderungen. Ohne Speichern verlassen?“ **Abbrechen** bleibt im Editor, **Verlassen** verwirft Ihre Änderungen. Auch beim Schließen oder Neuladen des Browser-Tabs fragt der Browser nach.

## Wie eine Sequenz abläuft

### Schritte und Überblendungen

Ein Schritt hat drei Zeiten:

- **Einblenden**: Die Kanäle gehen in dieser Zeit von ihrem bisherigen Pegel auf die Werte des Schritts. Der erste Schritt nach einem Start blendet jeden Kanal von dem Wert aus ein, den er gerade auf der Bühne hat, sodass ein Clip, der auf einen anderen folgt, ohne Dunkelphase überblendet. 0 schaltet sofort.
- **Halten**: Die Werte des Schritts bleiben so lange stehen.
- **Ausblenden**: Nach dem Halten blenden alle Kanäle des Schritts in dieser Zeit auf 0 aus, und der nächste Schritt blendet aus dem Dunkeln ein. Bei 0 gibt es kein Ausblenden: Der nächste Schritt blendet von den Werten dieses Schritts aus ein.

Ein Schritt dauert so lange wie seine drei Zeiten zusammen. Ein Schritt mit Einblenden 200, Halten 800 und Ausblenden 0 dauert eine Sekunde, und der nächste Schritt blendet dann von seinen Werten aus ein.

- Ein Kanal, den ein Schritt leer lässt, wird als 0 abgespielt. Hatte der vorige Schritt dort einen Wert, blendet er während des **Einblenden** dieses Schritts auf 0 aus.
- Ein Schritt, dessen drei Zeiten alle 0 sind, geht sofort vorbei. Man sieht ihn nie, aber der nächste Schritt blendet von seinen Werten aus ein. Neue Schritte beginnen mit allen Zeiten auf 0, setzen Sie also zuerst ein **Halten**.
- Überblendungen mischen jeden Kanal linear, auch Shutter-, Gobo- oder Makro-Kanäle. Nutzen Sie bei Schritten, die solche Kanäle ändern, ein **Einblenden** von 0.

Treibt ein Beat oder ein Tap die Sequenz statt der Uhr an, spielt jeder Beat oder Tap den nächsten Schritt einmal ab. Der Schritt behält dann sein Endbild bis zum nächsten Beat oder Tap: seine Werte oder Dunkel, wenn er ein Ausblenden hat. Siehe [Sequenz verwenden](#sequenz-verwenden).

### Richtung und Ablauf

- **Vorwärts** spielt die Schritte vom ersten bis zum letzten, **Rückwärts** vom letzten bis zum ersten.
- **Schleife** beginnt nach dem letzten Schritt von vorn.
- **Einmal** spielt jeden Schritt einmal ab, dann stoppt die Sequenz von selbst.
- **Ping-Pong** spielt bis zum Ende und dann zurück, ohne den ersten und letzten Schritt zu wiederholen: bei drei Schritten 1, 2, 3, 2, 1, 2, 3 und so weiter.

### Ausblenden beim Stopp

Ist **Ausblenden beim Stopp** größer als 0, fallen die Lichter beim Stopp der Sequenz nicht auf Dunkel, sondern blenden in dieser Zeit aus:

- Es gilt immer, wenn die Sequenz stoppt: über ihren Button, am Ende eines Show-Clips und wenn eine **Einmal**-Sequenz endet.
- Nur Intensitätskanäle blenden auf 0 aus: Dimmer, Farben, Weiß, UV und ähnliche. Andere Kanäle, etwa Shutter, Strobe oder Makro, behalten ihren Wert während des Ausblendens und bleiben danach gehalten, siehe [DMX-Ansicht](../projects/dmx-view.md#wie-sich-manuelle-werte-und-laufende-funktionen-mischen).
- Die Sequenz gilt sofort als gestoppt; nur das Licht blendet aus. Starten Sie sie während des Ausblendens erneut, blendet sie von dort ein, wo das Ausblenden gerade steht.
- Hat der Patch keinen Intensitätskanal, kann nichts ausblenden, und die Sequenz stoppt sofort.
- Löschen Sie die Sequenz, stoppt sie sofort.

## Sequenz verwenden

- **Virtuelle Konsole**: Fügen Sie einen **Taster** hinzu und wählen Sie die Sequenz als seine **Funktion**. Im Modus **Umschalten** startet und stoppt der Taster sie, im Modus **Flash** läuft sie, solange Sie den Taster halten. Auch ein [Audio-Trigger](../virtual-console/audio-trigger.md)-Steuerelement kann sie starten und im Beat weiterschalten. Siehe [Virtuelle Konsole](../virtual-console/virtual-console.md).
- **Mehrere Funktionen**: Nutzen laufende Funktionen denselben Kanal, gewinnt auf Intensitätskanälen der höchste Wert und auf allen anderen die zuletzt gestartete Funktion, siehe [DMX-Ansicht](../projects/dmx-view.md#wie-sich-manuelle-werte-und-laufende-funktionen-mischen).
- [Globaler Tap](../virtual-console/global-tap.md): Jeder Tap schaltet jede laufende Sequenz zum nächsten Schritt weiter, und das getappte Tempo bleibt, bis Sie es löschen.
- [Globale Fade-Zeit](../virtual-console/global-fade.md): setzt für jede laufende Sequenz eine gemeinsame Fade-Zeit, die statt der Fade-Zeiten der Schritte gilt. **Ausblenden beim Stopp** bleibt unberührt.
- [Show-Manager](../show-manager/show-manager.md): Legen Sie die Sequenz auf eine Lichtspur. Mit **Dem Beat folgen** startet sie dunkel und macht bei jedem Beat im Clip einen Schritt. **Ausblenden beim Stopp** gilt nach dem Ende des Clips.

Eine laufende Sequenz spielt weiter die Version, mit der sie gestartet ist. Stoppen Sie sie nach dem Speichern von Änderungen und starten Sie sie neu, um diese zu sehen.

## Einschränkungen

- Eine Sequenz speichert DMX-Kanäle, keine Fixtures. Ändern Sie die Startadresse oder den Kanalmodus eines Fixtures oder entfernen Sie es, setzt die Sequenz weiterhin dieselben Kanäle; diese Werte erscheinen unter **Nicht gepatcht**. Öffnen Sie die Sequenz und verschieben Sie die Werte selbst. Eine [RGB-Matrix](rgb-matrix.md) folgt dagegen dem Patch.
- Eine leere Zelle heißt nicht „vorigen Wert behalten“: Der Kanal wird in diesem Schritt als 0 abgespielt.
- Live-Modus und Erfassen brauchen die Verbindung zum Server, und das Erfassen sieht nur Änderungen, die anderswo gemacht werden.
- Die Überblendungen der Schritte mischen alle Kanäle, auch solche, die umschalten statt überblenden sollten.
- Der Editor hat kein Rückgängig. **Zurück** ohne Speichern verwirft Ihre Änderungen.
