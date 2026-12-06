# MIDI-Mappings

Ein MIDI-Mapping beschreibt einen MIDI-Controller: welcher Pad, Taster oder Fader welche MIDI-Nachricht sendet und welche LED ein Pad hat. Mit dem Mapping binden Sie die Steuerelemente der [virtuellen Konsole](../virtual-console/virtual-console.md#midi) an die Hardware, und die App beleuchtet die Pads passend zu ihrem Zustand. Öffnen Sie **MIDI-Mappings** in der Navigation, um die Mappings zu verwalten.

![Die Liste der MIDI-Mappings mit den Schaltflächen zum Hinzufügen, Importieren und Exportieren](images/midi-mappings-list.png)

## Inhalt

- [Was ein Mapping ist](#was-ein-mapping-ist)
- [Die Mapping-Liste](#die-mapping-liste)
  - [Mapping hinzufügen](#mapping-hinzufügen)
  - [Mapping löschen](#mapping-löschen)
  - [Importieren und exportieren](#importieren-und-exportieren)
- [Der Mapping-Editor](#der-mapping-editor)
  - [Mapping umbenennen](#mapping-umbenennen)
  - [Bedienelemente](#bedienelemente)
  - [Bedienelement hinzufügen oder bearbeiten](#bedienelement-hinzufügen-oder-bearbeiten)
  - [Adresse anlernen](#adresse-anlernen)
  - [LED-Feedback](#led-feedback)
- [LED-Paletten](#led-paletten)
- [Mapping verwenden](#mapping-verwenden)
- [Einschränkungen](#einschränkungen)

## Was ein Mapping ist

Ein Mapping ist ein Katalog der Bedienelemente eines Controllers, zum Beispiel der 64 Pads und der Fader eines Pad-Controllers. Jedes Bedienelement hat einen Namen und eine MIDI-Adresse, optional dazu die LED-Nachrichten, die es beleuchten.

- Mappings sind global. Sie gehören nicht zu einem Projekt, und jedes Projekt kann jedes Mapping verwenden.
- Ein Mapping ist keine Verbindung. Es beschreibt nur den Controller. Den Controller verbinden Sie mit einem Projekt und weisen das Mapping im Tab **Ein-/Ausgabe** zu, siehe [Mapping verwenden](#mapping-verwenden).
- Mehrere Controller desselben Modells können ein Mapping teilen.

## Die Mapping-Liste

Die Liste zeigt jedes Mapping mit **Name**, der Anzahl der **Bedienelemente**, **Erstellt am** und **Aktualisiert am**. Ein Klick auf eine Zeile öffnet den Editor.

### Mapping hinzufügen

1. Klicken Sie auf **MIDI-Mapping hinzufügen**.
2. Geben Sie einen **Name** ein. Jedes Mapping braucht einen Namen, den kein anderes Mapping verwendet.
3. Klicken Sie auf **MIDI-Mapping hinzufügen** oder drücken Sie die Eingabetaste.

Der Editor des neuen, leeren Mappings öffnet sich. Ist der Name vergeben, erscheint eine rote Meldung: **MIDI-Mapping konnte nicht erstellt werden**.

### Mapping löschen

1. Klicken Sie auf das Papierkorb-Symbol am Ende der Zeile.
2. Bestätigen Sie **MIDI-Mapping löschen?** mit **MIDI-Mapping löschen** oder klicken Sie auf **Abbrechen**.

Eine grüne Meldung sagt **MIDI-Mapping gelöscht**. Das Mapping und alle seine Bedienelemente werden entfernt.

Ein Mapping, das der Controller eines beliebigen Projekts verwendet, lässt sich nicht löschen. Der Server lehnt das ab, und eine rote Meldung sagt **MIDI-Mapping konnte nicht gelöscht werden**. Öffnen Sie zuerst im Tab **Ein-/Ausgabe** jedes Projekts, das das Mapping verwendet, und wählen Sie ein anderes Mapping oder **Keins**.

### Importieren und exportieren

**MIDI-Mappings exportieren** lädt die Datei `midi-mappings.json` mit allen Mappings herunter: mit ihren Bedienelementen, ihrem LED-Feedback und ihren LED-Paletten. **MIDI-Mappings importieren** liest eine solche Datei. Damit sichern Sie Ihre Mappings oder übertragen sie auf einen anderen Rechner.

Ein Import ändert nur die Mappings aus der Datei; Mappings, die nicht in der Datei stehen, bleiben unverändert. Für jedes Mapping der Datei gilt:

- Die App sucht ein Mapping mit derselben ID, sonst mit demselben Namen. Findet sie eines, aktualisiert der Import es: Er übernimmt Namen und LED-Paletten aus der Datei und ersetzt alle Bedienelemente durch die der Datei. Die Bedienelemente der Datei behalten ihre IDs.
- Gibt es keines, legt der Import das Mapping neu an.

Eine grüne Meldung mit dem Dateinamen sagt **MIDI-Mappings importiert**. Schlägt der Import fehl, wird nichts importiert, und eine rote Meldung zeigt den Grund des Servers, zum Beispiel dass die Datei eine nicht unterstützte Version hat oder dass ein Name, eine MIDI-Adresse oder eine ID schon von einem anderen Mapping verwendet wird. Ist die Datei kein gültiges JSON, lautet die Meldung **MIDI-Mappings konnten nicht importiert werden**.

Steuerelemente der virtuellen Konsole und Projektgeräte verweisen über IDs auf Mappings und Bedienelemente, nicht über Namen. Importieren Sie die Mappings, bevor Sie ein Projekt importieren: Ein Projektimport verwirft die Zuweisung eines Mappings, das es auf dem Rechner nicht gibt.

## Der Mapping-Editor

Der Editor zeigt den Namen des Mappings, seine Bedienelemente und darunter die [LED-Paletten](#led-paletten).

![Der Editor eines Mappings mit vier Pads und zwei Fadern](images/midi-mapping-editor.png)

### Mapping umbenennen

Ändern Sie den Text unter **Name** und klicken Sie auf **Speichern**. Die Schaltfläche ist aktiv, sobald sich der Name vom gespeicherten unterscheidet. Ist der Name vergeben, erscheint eine rote Meldung: **MIDI-Mapping konnte nicht umbenannt werden**.

### Bedienelemente

Die Tabelle listet die Bedienelemente des Mappings mit diesen Spalten:

- **Name**: der Name, den Sie dem Bedienelement geben.
- **Typ**: Taster, Drehregler oder Fader. Die Tabelle zeigt den Typ englisch: `Button`, `Knob` oder `Slider`.
- **MIDI-Adresse**: Nachrichtentyp, Kanal und Noten- oder Controller-Nummer, zum Beispiel `Note 0 / 56` für eine Note auf Kanal 0 oder `CC 0 / 48` für einen Controller.
- **LED-Feedback**: die LED-Werte des Bedienelements als `Verhalten/Farbe`, vom Zustand **Aus** zum Zustand **An**, zum Beispiel `6/0 → 6/21`. Ein Strich bedeutet, dass das Bedienelement kein LED-Feedback hat.

Mit dem Stift-Symbol (**Bedienelement bearbeiten**) ändern Sie ein Bedienelement. Mit dem Papierkorb-Symbol (**Bedienelement löschen**) entfernen Sie es; es gibt keine Rückfrage. Ein Mapping ohne Bedienelemente zeigt **Noch keine Bedienelemente**.

### Bedienelement hinzufügen oder bearbeiten

1. Klicken Sie auf **Bedienelement hinzufügen** oder auf das Stift-Symbol eines Bedienelements.
2. Geben Sie einen **Name** ein. Der Name ist Pflicht.
3. Tragen Sie die Adresse ein oder nutzen Sie [Anlernen](#adresse-anlernen):
   - **Typ**: **Taster** für Pads und Tasten, **Drehregler** für Drehknöpfe, **Fader** für Schieberegler. Der Typ beschreibt nur die Hardware; die App liest das Bedienelement über seine Adresse.
   - **MIDI-Nachricht**: `Note` für Pads und Tasten, `Control Change` für Fader und Drehregler.
   - **Kanal (0-15)**: der MIDI-Kanal.
   - **Note / Controller (0-127)**: die Notennummer bei `Note`, die Controller-Nummer bei `Control Change`.
4. Hat das Bedienelement eine LED, schalten Sie **LED-Feedback** ein und stellen es ein, siehe [LED-Feedback](#led-feedback).
5. Klicken Sie auf **Speichern**, oder auf **Abbrechen**, um die Änderungen zu verwerfen.

![Der Dialog eines Pads mit Adresse und LED-Feedback](images/midi-entry-dialog.png)

Innerhalb eines Mappings kann jeder Name und jede MIDI-Adresse nur einmal vorkommen. Sonst erscheint eine rote Meldung: **Bedienelement konnte nicht gespeichert werden. Name und MIDI-Adresse müssen eindeutig sein.**

### Adresse anlernen

Sie müssen die Adresse eines Pads nicht nachschlagen. Der Controller verrät sie Ihnen:

1. Klicken Sie im Dialog auf **Anlernen**. Die Schaltfläche zeigt **Bedienelement betätigen…**.
2. Drücken Sie das Pad oder bewegen Sie den Fader am Controller.

Die App füllt **MIDI-Nachricht**, **Kanal** und **Note / Controller** aus und hört danach nicht mehr zu. Klicken Sie erneut auf die Schaltfläche, solange sie **Bedienelement betätigen…** zeigt, um abzubrechen. Ein Pad setzt **Typ** auf **Taster**. Ein Fader oder Drehregler setzt `Control Change`; **Typ** wird dann **Fader**, wenn er **Taster** war, und bleibt sonst, wie er ist. **Anlernen** füllt den **Name** nicht aus.

**Anlernen** braucht einen Controller, den der Server geöffnet hat:

1. Schließen Sie den Controller an.
2. Öffnen Sie ein Projekt und dessen Tab **Ein-/Ausgabe** und setzen Sie bei dem Controller das Häkchen bei **Verwenden**. Prüfen Sie, ob **Status** den Wert **Verbunden** zeigt. Das Mapping muss noch nicht zugewiesen sein.
3. Lassen Sie dieses Projekt in der App geöffnet. Der Server liest nur die Controller des Projekts, das Sie zuletzt geöffnet haben.

Passiert beim Drücken des Pads nichts, lesen Sie [Einschränkungen](#einschränkungen).

### LED-Feedback

Pads mit LEDs leuchten, wenn die App ihnen eine MIDI-Nachricht sendet. Die App sendet eine Note-On-Nachricht an die Note des Bedienelements: Der Kanal der Nachricht wählt das LED-**Verhalten**, die Velocity die **Farbe**. Welcher Wert was bedeutet, hängt von Ihrem Controller ab; die Programmieranleitung des Controllers listet sie auf. Mit [LED-Paletten](#led-paletten) geben Sie den Zahlen Namen.

Schalten Sie im Dialog **LED-Feedback** ein, um Folgendes einzustellen:

- **LED-Typ**: **RGB-LED** oder **Einfarbige LED**. Der Typ entscheidet nur, welche [Palette](#led-paletten) die folgenden Listen verwenden.
- **Aus**: wie die LED aussieht, wenn das Bedienelement nicht aktiv ist. Ein neues Bedienelement startet mit Verhalten 0 und Farbe 0.
- **An**: wie sie aussieht, wenn das Bedienelement einen Wert über 0 hat, zum Beispiel ein gedrückter oder eingeschalteter Taster. Ein neues Bedienelement startet mit Verhalten 0 und Farbe 1.
- **Monitor**: Schalten Sie **Monitor-Zustand: Die Funktion läuft, wurde aber woanders gestartet** ein, um ein drittes Aussehen für Funktions-Taster festzulegen, deren Funktion etwas anderes gestartet hat. Ohne diese Einstellung zeigt die LED in diesem Fall **An**.

Stellen Sie für jeden Zustand das **Verhalten** (MIDI-Kanal 0 bis 15) und die **Farbe** (Velocity 0 bis 127) ein. Hat die Palette des LED-Typs Namen, wählen Sie sie aus einer Liste; sonst geben Sie Zahlen ein. Ein Wert, der nicht in der Liste steht, erscheint als `Eigener Wert (5)` mit der Zahl.

Wann ein Pad **Aus**, **An** oder **Monitor** zeigt, bestimmt die virtuelle Konsole, siehe dort [LED-Feedback](../virtual-console/virtual-console.md#led-feedback). Ein Steuerelement der Konsole kann das Aussehen eines Bedienelements des Mappings mit **Eigenes LED-Feedback** überschreiben.

Die App sendet die LED-Nachricht eines Pads nur, wenn sie sich ändert, und sendet alle LED-Nachrichten erneut, wenn der Ausgang des Controllers sich öffnet, zum Beispiel nach dem Anschließen. Pads ohne gebundenes Konsolen-Steuerelement zeigen den Zustand **Aus**. Nur Bedienelemente mit der Nachricht `Note` bekommen LED-Nachrichten.

## LED-Paletten

Eine Palette gibt den Zahlen der LED-Nachrichten Namen, damit Sie „Grün“ wählen, statt sich „21“ zu merken. Der Abschnitt **LED-Farben und -Verhalten** am Ende des Editors hat eine Palette für **RGB-LED** und eine für **Einfarbige LED**, jeweils in einem eigenen Tab.

![Die LED-Palette einer RGB-LED mit Verhalten und Farben](images/midi-led-palettes.png)

Jede Palette hat zwei Tabellen:

- **Verhalten (Kanal 0-15)**: die Namen der MIDI-Kanäle, zum Beispiel `100%` oder `Pulsing 1/4`. Eine Palette fasst bis zu 16.
- **Farben (Velocity 0-127)**: die Namen der Velocities, zum Beispiel `Green`. Eine Palette fasst bis zu 128. Das optionale **Farbfeld** ist eine Farbe als `#RRGGBB`, die in den Listen neben dem Namen erscheint.

Mit **Hinzufügen** fügen Sie eine Zeile hinzu, tragen **Name** und **Wert** ein und löschen eine Zeile mit dem Papierkorb-Symbol (**Entfernen**). Ein Name ist Pflicht und darf höchstens 64 Zeichen lang sein. Mit **LED-Farben speichern** speichern Sie die Paletten; eine grüne Meldung sagt **LED-Farben und -Verhalten gespeichert**. Die Schaltfläche **Speichern** oben speichert sie nicht, und **LED-Farben speichern** benennt das Mapping nicht um. Fehlt ein Name oder hat ein Farbfeld ein anderes Format, erscheint eine rote Meldung: **LED-Farben und -Verhalten konnten nicht gespeichert werden. Namen sind Pflicht, Farbfelder müssen #RRGGBB sein.**

Eine Palette bietet nur Namen an. Bedienelemente speichern die Zahlen, daher können Sie einen Paletteneintrag umbenennen oder löschen, ohne ein Bedienelement zu ändern. Die Namen erscheinen in den Listen des Dialogs und unter **Eigenes LED-Feedback** eines Steuerelements der virtuellen Konsole.

## Mapping verwenden

1. Legen Sie das Mapping an oder importieren Sie es und fügen Sie seine Bedienelemente hinzu.
2. Öffnen Sie das Projekt und dessen Tab **Ein-/Ausgabe**. Setzen Sie bei dem Controller das Häkchen bei **Verwenden** und wählen Sie das Mapping unter **MIDI-Mapping**, siehe [Ein-/Ausgabe](../projects/input-output.md#midi-mapping).
3. Öffnen Sie den Tab **Virtuelle Konsole**, wählen Sie ein Steuerelement und wählen Sie unter **MIDI-Eingang** ein Bedienelement des Mappings, siehe [MIDI](../virtual-console/virtual-console.md#midi) in der virtuellen Konsole. Dort können Sie auch mit **Anlernen** den Eintrag wählen, indem Sie das Pad drücken.

Änderungen an Bedienelementen gelten sofort; Sie müssen das Projekt nicht neu laden. Weisen Sie einem bereits verbundenen Controller ein anderes Mapping zu, folgen seine LEDs, sobald ein Bedienelement seinen Zustand ändert oder Sie den Controller erneut anschließen.

## Einschränkungen

- Die App beleuchtet LEDs nur mit Note-On-Nachrichten. Ein Bedienelement mit der Nachricht `Control Change` bekommt kein LED-Feedback.
- **Anlernen** hört Note-On-Nachrichten mit einer Velocity über 0 und Control-Change-Nachrichten. Note-Off-Nachrichten und alle anderen Nachrichten ignoriert es.
- **Anlernen** braucht einen verbundenen Controller im Projekt, das Sie zuletzt geöffnet haben. Ein Controller, der nur angeschlossen ist, oder in einem Projekt, das nicht geöffnet ist, wird nicht gehört.
- Das Löschen eines Bedienelements fragt nicht nach und lässt sich nicht rückgängig machen.
- Ein Mapping, das noch ein Projekt verwendet, lässt sich nicht löschen.
- Die Paletten benennen die Zahlen; sie prüfen sie nicht gegen Ihren Controller. Die App weiß nicht, welche Verhalten und Farben der Controller unterstützt.
