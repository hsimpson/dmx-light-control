# Fixture-Katalog

Der Fixture-Katalog listet jede Art von Licht auf, die die App kennt. Jeder Eintrag, ein Fixture, beschreibt ein Modell: seinen Hersteller, seine Größe und seinen Abstrahlwinkel, seine DMX-Kanäle und die Kanalmodi, in denen es laufen kann. Sie öffnen ihn mit **Fixtures** in der Navigation. Die Hersteller, die die Fixtures gruppieren, haben eine eigene Seite, **Fixture Hersteller**.

Sie kopieren ein Katalog-Fixture nicht in ein Projekt. Sie patchen es: Der [Tab Geräte](../projects/fixtures.md) des Projekts wählt ein Katalog-Fixture, einen Kanalmodus und eine DMX-Adresse. Alles, was der Katalog über die Kanäle sagt, etwa die Voreinstellungen, wirkt von dort aus in der ganzen App.

![Die Fixtureliste mit fünf Fixtures von drei Herstellern](images/fixtures-list.png)

## Inhalt

- [Fixtureliste](#fixtureliste)
  - [Fixture löschen](#fixture-löschen)
  - [Export und Import](#export-und-import)
- [Fixture hinzufügen](#fixture-hinzufügen)
- [Allgemein](#allgemein)
- [Eigenschaften](#eigenschaften)
  - [Abmessungen](#abmessungen)
  - [Assets](#assets)
- [Kanäle](#kanäle)
  - [Kanaldefinitionen](#kanaldefinitionen)
  - [Voreinstellungen](#voreinstellungen)
  - [Kanalbereiche](#kanalbereiche)
  - [Kanalbereiche importieren](#kanalbereiche-importieren)
- [Kanalmodi](#kanalmodi)
- [Fixture-Hersteller](#fixture-hersteller)
- [Fixtures in Projekten](#fixtures-in-projekten)
- [Einschränkungen](#einschränkungen)

## Fixtureliste

Die Seite **Fixtureliste** zeigt eine Zeile pro Fixture.

| Spalte              | Zeigt                                                                  |
| ------------------- | ---------------------------------------------------------------------- |
| **Hersteller**      | Der Hersteller des Fixtures.                                           |
| **Name**            | Der Name des Fixtures.                                                 |
| **Kanalmodi**       | Die Namen seiner Kanalmodi, in der von Ihnen festgelegten Reihenfolge. |
| **Erstellt am**     | Wann das Fixture angelegt wurde.                                       |
| **Aktualisiert am** | Wann es zuletzt geändert wurde.                                        |

Ein Klick auf eine Spaltenüberschrift sortiert danach; ein weiterer Klick kehrt die Reihenfolge um. Die Liste startet nach **Hersteller** sortiert. Es gibt keine Suche und keinen Filter. Ein Klick auf eine Zeile öffnet das Fixture. Das Papierkorbsymbol am Ende der Zeile löscht es.

Über der Tabelle legt **Fixture hinzufügen** ein Fixture an, und **Fixtures importieren** und **Fixtures exportieren** bringen Fixtures als Datei hinein und heraus.

### Fixture löschen

1. Klicken Sie am Ende der Zeile auf das Papierkorbsymbol.
2. Bestätigen Sie **Fixture löschen?** mit **Fixture löschen**. **Abbrechen** schließt den Dialog, ohne etwas zu löschen.

Die Benachrichtigung **Fixture gelöscht** nennt das Fixture. Beim Löschen eines Fixtures verschwinden auch seine Kanäle, seine Kanalmodi und seine hochgeladenen Dateien. Ein Fixture, das noch ein Projekt nutzt, lässt sich nicht löschen: Die rote Meldung **Fixture konnte nicht gelöscht werden** erscheint und nichts ändert sich. Siehe [Fixtures in Projekten](#fixtures-in-projekten).

### Export und Import

**Fixtures exportieren** lädt den ganzen Katalog als Datei `fixtures.json` herunter und zeigt **Fixtures exportiert**. Die Datei enthält die Formatversion (`schemaVersion`, derzeit 1), alle Hersteller und zu jedem Fixture seine Abmessungen, seine Kanaldefinitionen mit Bereichen und Voreinstellungen sowie seine Kanalmodi mit ihren Kanalzuordnungen. Sie enthält die Pfade hochgeladener Bilder und Modelle, aber nicht die Dateien selbst.

**Fixtures importieren** liest eine solche Datei. Wählen Sie eine `.json`-Datei; **Fixtures importiert** nennt die Datei, wenn es geklappt hat.

- Ein Hersteller wird über seinen Namen zugeordnet, danach über seine ID. Unbekannte Hersteller werden angelegt.
- Ein Fixture wird über seine ID zugeordnet, danach über seinen Namen. Ein Treffer wird an Ort und Stelle aktualisiert: Seine Eigenschaften, sein Hersteller, seine Kanaldefinitionen mit Bereichen und seine Kanalmodi werden durch den Inhalt der Datei ersetzt. Kanaldefinitionen und Kanalmodi, die nicht in der Datei stehen, werden gelöscht. Ein Fixture ohne Treffer wird angelegt. Fixtures, die nicht in der Datei stehen, bleiben unverändert.
- Der Import gilt ganz oder gar nicht. Ist etwas in der Datei falsch, wird nichts importiert und eine rote Meldung erscheint: der Grund vom Server, falls es einen gibt, sonst **Fixtures konnten nicht importiert werden**. Typische Gründe sind eine andere `schemaVersion`, eine ID und ein Name, die zu zwei verschiedenen Fixtures gehören, oder eine Kanalzuordnung, die eine Kanaldefinition nennt, die in der Datei fehlt.
- Ein Kanalmodus, den ein Projekt nutzt, lässt sich nicht löschen. Fehlt ein solcher Modus in der Datei, schlägt der Import fehl.

Lässt sich die Datei nicht erzeugen, erscheint **Fixtures konnten nicht exportiert werden**.

Nutzen Sie Export und Import, um den Katalog auf eine andere Installation zu übertragen oder viele Fixtures in einem Texteditor zu bearbeiten. Behalten Sie beim Bearbeiten die Namen oder IDs der Kanalmodi bei, damit Projekte mit ihnen verbunden bleiben.

## Fixture hinzufügen

1. Klicken Sie auf der Seite **Fixtureliste** auf **Fixture hinzufügen**. Die Seite öffnet sich im Tab **Allgemein**.
2. Wählen oder geben Sie den **Herstellername:** ein und geben Sie den **Fixture Name:** ein. Siehe [Allgemein](#allgemein).
3. Füllen Sie nach Bedarf den Tab **Eigenschaften** aus.
4. Fügen Sie nach Bedarf im Tab **Kanäle** Kanaldefinitionen hinzu.
5. Klicken Sie auf **Speichern**. Die Benachrichtigung **Fixture erfolgreich erstellt** erscheint und das neue Fixture öffnet sich.
6. Öffnen Sie den Tab **Kanalmodi** und bauen Sie die Modi. Die Auswahl der Kanaldefinitionen bietet nur gespeicherte Definitionen an, klicken Sie also nach dem Hinzufügen von Kanaldefinitionen auf **Speichern**, bevor Sie sie zuordnen.

Stimmt etwas nicht, erscheint **Fixture konnte nicht erstellt werden** und nichts wird angelegt, zum Beispiel wenn der Name schon vergeben ist.

Beim Wechsel zwischen den Tabs bleiben Ihre ungespeicherten Änderungen erhalten. Ein einziges **Speichern** unten rechts speichert alle vier Tabs gemeinsam. Die eine Ausnahme sind die Dateien im Tab **Eigenschaften**: Sie werden in dem Moment gespeichert, in dem Sie sie hochladen oder entfernen. Siehe [Assets](#assets).

## Allgemein

Der Tab **Allgemein** hat zwei Felder, beide sind Pflicht:

- **Herstellername:**: Wählen Sie einen Hersteller aus der Liste oder tippen Sie, um ihn zu suchen. Für einen Hersteller, den es noch nicht gibt, tippen Sie seinen Namen und wählen `+ Create` gefolgt von diesem Namen; der Hersteller wird angelegt, wenn Sie das Fixture speichern.
- **Fixture Name:**: Der Name des Fixtures. Er muss im ganzen Katalog eindeutig sein, nicht nur für seinen Hersteller.

Beide brauchen mindestens 3 Zeichen. Sonst zeigt **Speichern** unter dem Feld **Fixture Name muss mindestens 3 Zeichen lang sein** oder **Herstellername muss mindestens 3 Zeichen lang sein**. Der Titel der Seite zeigt `Hersteller / Fixture-Name`.

**Speichern** bei einem bestehenden Fixture zeigt **Fixture erfolgreich aktualisiert**, oder **Fixture konnte nicht aktualisiert werden**, wenn der Server etwas ablehnt. Ändern Sie den Hersteller oder den Namen, wird der Ordner mit den hochgeladenen Dateien des Fixtures mit umbenannt.

## Eigenschaften

Der Tab **Eigenschaften** enthält die Abmessungen und die Dateien des Fixtures.

### Abmessungen

![Der Tab Eigenschaften mit den Abmessungen eines LED-Pars](images/fixtures-properties.png)

Unter **Abmessungen**:

| Feld               | Einheit | Bereich           | Hinweise                                                     |
| ------------------ | ------- | ----------------- | ------------------------------------------------------------ |
| **Gewicht**        | kg      | 0 bis 10000       | Bis zu 2 Nachkommastellen. Darf leer bleiben.                |
| **Breite**         | m       | 0,001 bis 100     | Bis zu 3 Nachkommastellen. Darf leer bleiben.                |
| **Länge**          | m       | 0,001 bis 100     | Bis zu 3 Nachkommastellen. Darf leer bleiben.                |
| **Höhe**           | m       | 0,001 bis 100     | Bis zu 3 Nachkommastellen. Darf leer bleiben.                |
| **Abstrahlwinkel** | °       | 0,001 bis 179,999 | Bis zu 1 Nachkommastelle. Ein neues Fixture startet bei 30°. |

Der **Abstrahlwinkel** ist der volle Öffnungswinkel des Lichtkegels. Die [3D-Ansicht](../projects/views.md) zeichnet damit den Strahl jedes gepatchten Fixtures. Die übrigen Werte beschreiben das Fixture für Sie; die App nutzt sie sonst nirgends. Ein Wert außerhalb des Bereichs wird auf die nächste Grenze gesetzt, sobald Sie das Feld verlassen.

### Assets

Unter **Assets** hat ein Fixture drei optionale Dateien:

| Asset         | Formate              | Verwendung                                                                      |
| ------------- | -------------------- | ------------------------------------------------------------------------------- |
| **Bild**      | JPEG, PNG, WebP      | Ein Foto des Fixtures. Zurzeit zeigt es nur dieser Tab.                         |
| **2D-Bild**   | JPEG, PNG, WebP, SVG | Ein Symbol des Fixtures von oben. Zurzeit zeigt es nur dieser Tab.              |
| **3D-Modell** | GLB, GLTF            | Das Fixture in der [3D-Ansicht](../projects/views.md) und in der Vorschau hier. |

- Klicken Sie auf **Hochladen** und wählen Sie eine Datei. Eine Datei darf bis zu 20 MB groß sein. Andere Formate und leere Dateien lehnt die App mit **Asset konnte nicht hochgeladen werden** ab. Ein neuer Upload ersetzt die alte Datei dieser Art.
- Klicken Sie auf **Standard verwenden**, um Ihre Datei zu löschen und wieder das allgemeine Bild, Symbol oder Modell der App zu zeigen. Die Schaltfläche ist deaktiviert, solange der Standard in Gebrauch ist.
- **Hochladen** und **Standard verwenden** wirken sofort und brauchen kein **Speichern**. Beide sind deaktiviert, solange Sie ein neues Fixture anlegen; speichern Sie es zuerst.
- Ein Fixture ohne eigene Dateien zeigt die Standards: ein allgemeines Bild, ein allgemeines Symbol und ein allgemeines Modell eines LED-Pars.

Das Modell sollte entlang seiner +X-Achse blicken: In diese Richtung verlässt der Strahl das Fixture. Ein optionales leeres Objekt namens `BeamOrigin` im Modell markiert den Punkt, an dem der Strahl beginnt, zum Beispiel die Mitte der Linse. Ohne es beginnt der Strahl im Ursprung des Modells.

## Kanäle

Der Tab **Kanäle** legt fest, was die DMX-Kanäle des Fixtures tun. Sie definieren jeden Kanal hier einmal. Die [Kanalmodi](#kanalmodi) bringen sie dann in eine Reihenfolge.

![Der Tab Kanäle mit den Kanaldefinitionen eines LED-Pars und den Bereichen des Strobe-Kanals](images/fixtures-channels.png)

### Kanaldefinitionen

Links listet **Kanaldefinitionen** die Kanäle des Fixtures. Jede Zeile zeigt das Symbol ihrer Voreinstellung und ihren Namen.

- Um einen Kanal hinzuzufügen, tippen Sie einen Namen in **Kanaldefinition hinzufügen** und drücken Enter oder klicken auf das Plus-Symbol. Ein neuer Kanal hat die Voreinstellung `Custom`. Namen sind innerhalb eines Fixtures eindeutig; ein zweiter mit demselben Namen wird mit **Eintrag existiert schon** abgelehnt.
- Klicken Sie auf eine Zeile, um sie auszuwählen. Die rechte Seite zeigt dann ihre **Voreinstellung** und ihre Bereiche.
- Das Stiftsymbol (**Umbenennen**) benennt einen Kanal um: Enter bestätigt, Escape bricht ab. Die Kanalmodi zeigen den neuen Namen sofort.
- Ziehen Sie den Griff links an einer Zeile, um die Liste umzusortieren. Die Reihenfolge sortiert nur diese Liste; die Kanalnummern ergeben sich aus den Kanalmodi.
- Das Papierkorbsymbol entfernt einen Kanal aus der Liste. Siehe [Einschränkungen](#einschränkungen).

### Voreinstellungen

Die **Voreinstellung** sagt der App, was ein Kanal tut. Benennen Sie den Kanal, wie Sie möchten: Die App liest die Voreinstellung, nicht den Namen. Eine Voreinstellung ist auch das, wonach andere Funktionen in einem Fixture suchen.

| Voreinstellung                                    | Für                                                      | Was die App damit macht                                                                                                             |
| ------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `Custom`                                          | Alles andere: Pan, Tilt, Gobo, Geschwindigkeit, Programm | Nichts. Stiftsymbol. Das ist der Standard.                                                                                          |
| `IntensityRed`, `IntensityGreen`, `IntensityBlue` | Helligkeit einer Farbe der RGB-Mischung                  | Die 3D-Ansicht mischt die Strahlfarbe daraus. Die [RGB-Matrix](../functions/rgb-matrix.md) steuert sie. Sie blenden beim Stopp aus. |
| `IntensityWhite`, `IntensityAmber`, `IntensityUV` | Helligkeit einer weiteren Farbe                          | Die 3D-Ansicht mischt sie in die Strahlfarbe. Sie blenden beim Stopp aus.                                                           |
| `ColorMacro`                                      | Ein Farbrad oder ein Kanal mit festen Farben             | Die 3D-Ansicht nimmt die Strahlfarbe aus dem Bereich, der den aktuellen Wert enthält. Siehe unten.                                  |
| `IntensityMasterDimmer`, `IntensityDimmer`        | Die Gesamthelligkeit                                     | Die 3D-Ansicht dimmt den Strahl; bei mehreren Dimmern multipliziert sie diese. Sie blenden beim Stopp aus.                          |
| `ShutterStrobeSlowFast`, `ShutterStrobeFastSlow`  | Shutter und Strobe                                       | Die 3D-Ansicht blendet den Strahl aus oder lässt ihn blitzen. Siehe unten.                                                          |

Was die Voreinstellungen im Einzelnen bewirken:

- Symbole: Die [DMX-Ansicht und Universumsansicht](../projects/dmx-view.md) zeigen das Symbol der Voreinstellung neben jedem Kanal, ebenso die Kanallisten im Sequenz-Editor und in der virtuellen Konsole. Ein farbiger Balken steht für die Farben (Rot, Grün, Blau, Weiß, Amber, UV), eine Glühbirne für die Dimmer, eine Palette für `ColorMacro`, eine Blende für die Shutter-Voreinstellungen und ein Stift für `Custom`.
- RGB-Matrix: Ein Fixture erscheint in einer [RGB-Matrix](../functions/rgb-matrix.md) nur, wenn sein Kanalmodus genau einen `IntensityRed`-, genau einen `IntensityGreen`- und genau einen `IntensityBlue`-Kanal hat. Dimmer- und Shutter-Kanäle setzt die Matrix nicht.
- Ausblenden beim Stopp: Eine [Sequenz](../functions/sequence.md#ausblenden-beim-stopp) mit **Ausblenden beim Stopp** blendet die Kanäle, deren Voreinstellung mit `Intensity` beginnt, auf 0 aus. Kanäle mit `Custom`, `ColorMacro` oder einer Shutter-Voreinstellung behalten ihren Wert, bis die Überblendung vorbei ist. Eine RGB-Matrix blendet ihre Rot-, Grün- und Blau-Kanäle genauso aus.
- Strahlfarbe in der 3D-Ansicht: Ein Fixture mit mindestens einem Farb-Intensitätskanal mischt den Strahl daraus, skaliert mit den Dimmern. Ein Fixture ohne einen solchen nimmt die Farbe aus seinem `ColorMacro`-Kanal: Der Bereich, der den aktuellen Wert enthält, wird über seine Beschreibung gelesen. Ein einfacher Farbname wie `Red` oder `Warm white` setzt diese Farbe. `Off`, `Blackout` und `Closed` machen den Strahl dunkel. Jede andere Beschreibung lässt den Strahl weiß.
- Shutter und Strobe in der 3D-Ansicht: Ohne Bereiche ist ein Shutter-Kanal bei jedem Wert über 0 offen. Mit Bereichen entscheidet die Beschreibung des Bereichs, der den Wert enthält: `closed`, `off` oder `blackout` blendet den Strahl aus; `no strobe` oder `strobe off` hält ihn ruhig; `strobe`, `pulse` oder `random` lässt ihn 1- bis 20-mal pro Sekunde blitzen, bei `ShutterStrobeSlowFast` zum Ende des Bereichs hin schneller und bei `ShutterStrobeFastSlow` langsamer. Jede andere Beschreibung lässt den Shutter offen.

### Kanalbereiche

Ein Kanalbereich sagt, was eine Spanne der DMX-Werte 0 bis 255 bewirkt, zum Beispiel ist `10 - 249` gleich `Strobe, slow to fast`. Bereiche sind optionale Notizen für Sie und für die Voreinstellungen oben.

Unter **Kanalbereiche** listet die Tabelle die Bereiche des gewählten Kanals nach **DMX Start**, mit den Spalten **DMX Start**, **DMX Ende** und **Beschreibung**.

- Um einen Bereich hinzuzufügen, füllen Sie **DMX Start**, **DMX Ende** und **Beschreibung** über der Tabelle aus und klicken auf das Plus-Symbol. Die Werte gehen von 0 bis 255 und eine Beschreibung darf 1024 Zeichen haben.
- Das Stiftsymbol (**Bearbeiten**) bearbeitet eine Zeile an Ort und Stelle. Das Häkchen (**Speichern**) oder Enter bestätigt, das Kreuz (**Abbrechen**) oder Escape bricht ab.
- Das Papierkorbsymbol löscht den Bereich.
- Eine Beschreibung ist innerhalb eines Kanals eindeutig; eine Wiederholung wird mit **Eintrag existiert schon** abgelehnt.
- Der Tab prüft nicht, ob **DMX Start** nicht über **DMX Ende** liegt. Der Server tut das, wenn Sie auf **Speichern** klicken, und lehnt das ganze Speichern mit **Fixture konnte nicht aktualisiert werden** ab, wenn ein Bereich falsch ist.

### Kanalbereiche importieren

Um viele Bereiche auf einmal einzugeben, klicken Sie auf das Upload-Symbol (**Importieren**) neben dem Plus-Symbol. Der Dialog **Kanalbereiche importieren** nimmt einen Bereich pro Zeile:

```
0 - 9 No strobe
10 - 249 Strobe, slow to fast
250 - 255 Random strobe
```

- Eine Zeile lautet `DMX_START - DMX_END BESCHREIBUNG`. Die Leerzeichen um den Bindestrich sind optional. Leere Zeilen werden ignoriert.
- Beide Werte gehen von 0 bis 255, und der Start darf nicht über dem Ende liegen.
- Eine falsche Zeile zeigt eine rote Meldung wie `Zeile 2: ungültiges Format`. Dieselbe Beschreibung zweimal im Text zeigt `Zeile 3: doppelte Beschreibung`. **Importieren** bleibt deaktiviert, bis der Text keine Fehler mehr hat.
- Beschreibungen, die der Kanal schon hat, werden mit einer gelben Warnung übersprungen, die sie auflistet. Sind alle doppelt, wird nichts hinzugefügt und eine rote Meldung listet sie auf.

Die neuen Bereiche erscheinen in der Tabelle. Sie werden mit **Speichern** gesichert.

## Kanalmodi

Ein Kanalmodus ist eine Betriebsart des Fixtures: eine Liste der Kanäle in DMX-Reihenfolge. Viele Fixtures haben mehrere, zum Beispiel einen Modus mit 3 Kanälen (nur Farbe) und einen mit 5 (Farbe, Dimmer und Strobe). Ein Projekt wählt pro gepatchtem Fixture einen Modus.

![Der Tab Kanalmodi mit den Modi 4ch und 5ch und den Kanälen von 5ch](images/fixtures-channel-modes.png)

Links listet **Kanalmodi** die Modi. Rechts listet **Kanalmoduszuordnungen** die Kanäle des gewählten Modus in DMX-Reihenfolge, ab 1 nummeriert.

- Um einen Modus hinzuzufügen, tippen Sie einen Namen in **Kanalmodus hinzufügen** und drücken Enter oder klicken auf das Plus-Symbol. Ein Name ist innerhalb eines Fixtures eindeutig.
- Das Stiftsymbol (**Umbenennen**) benennt einen Modus um. Ziehen Sie den Griff, um die Modi umzusortieren; die Spalte **Kanalmodi** der **Fixtureliste** zeigt sie in dieser Reihenfolge. Das Papierkorbsymbol löscht den Modus.
- Um einen Kanal hinzuzufügen, öffnen Sie **Kanaldefinition zuweisen** und wählen eine Definition. Sie kommt als letzter Kanal in den Modus. Zum Suchen können Sie tippen. Sie können eine Definition mehreren Kanälen zuweisen.
- Ziehen Sie den Griff eines Kanals, um ihn zu verschieben, oder entfernen Sie ihn mit dem Papierkorbsymbol. Die Nummern rücken nach: Die erste Zeile ist immer Kanal 1.

Die Kanalzahl eines Modus ist seine höchste Kanalnummer. Sie bestimmt, wie viele DMX-Adressen ein gepatchtes Fixture belegt. Ein Modus ohne Kanäle lässt sich nicht patchen.

Klicken Sie auf **Speichern**, um Ihre Änderungen zu sichern. Die zuzuweisenden Kanaldefinitionen müssen vorher gespeichert sein, siehe [Fixture hinzufügen](#fixture-hinzufügen).

## Fixture-Hersteller

Die Seite **Fixture Vendor list** zeigt die Hersteller mit den Spalten **Name**, **Erstellt am** und **Aktualisiert am**.

- Klicken Sie auf **Hersteller hinzufügen**, geben Sie den **Name** ein und bestätigen Sie mit **Hersteller hinzufügen** oder Enter. Die Benachrichtigung **Hersteller erstellt** erscheint. Schlägt es fehl, zum Beispiel weil der Name schon existiert, erscheint **Hersteller konnte nicht erstellt werden**.
- Das Papierkorbsymbol am Ende einer Zeile öffnet **Hersteller löschen?**. Bestätigen Sie mit **Hersteller löschen**; **Abbrechen** schließt den Dialog. **Hersteller gelöscht** bestätigt es. Ein Hersteller, der noch Fixtures hat, lässt sich nicht löschen: **Hersteller konnte nicht gelöscht werden** erscheint und nichts ändert sich.

Einen Hersteller können Sie auch direkt im Tab [Allgemein](#allgemein) eines Fixtures anlegen. Ein Herstellername ist eindeutig. Die Seite hat keine Suche, und einen Hersteller können Sie dort nicht umbenennen.

## Fixtures in Projekten

Ein Projekt hält keine eigene Kopie eines Katalog-Fixtures. Es behält eine Verbindung zu dem Fixture und dem Kanalmodus, die Sie im [Tab Geräte](../projects/fixtures.md) des Projekts gewählt haben. Was Sie im Katalog ändern, gilt daher für jedes Projekt zugleich:

- Namen, Voreinstellungen, Bereiche und die Reihenfolge der Kanäle ändern sich in der [DMX-Ansicht und Universumsansicht](../projects/dmx-view.md), im Sequenz-Editor und in der [3D-Ansicht](../projects/views.md), sobald Sie das Projekt das nächste Mal öffnen.
- Der Abstrahlwinkel und das 3D-Modell gelten in der 3D-Ansicht für alle gepatchten Fixtures dieser Art.
- Ein Projekt speichert nur die DMX-Kanalnummern, die eine [Sequenz](../functions/sequence.md) setzt. Fügen Sie in einem Modus, den ein Projekt nutzt, Kanäle hinzu, entfernen oder verschieben Sie sie, öffnen Sie dessen Sequenzen und passen Sie sie an.
- Ein Steuerelement der [virtuellen Konsole](../virtual-console/virtual-console.md) bleibt an seinen Kanal gebunden. Verschieben Sie den Kanal innerhalb seines Modus, folgt ihm das Steuerelement. Entfernen Sie ihn aus dem Modus, zeigt das Steuerelement ihn als **Nicht verfügbar** an.
- Der Katalog prüft den Patch der Projekte nicht. Bekommt ein Modus mehr Kanäle, rückt die Endadresse der gepatchten Fixtures nach oben und Fixtures können sich dann überschneiden. Prüfen Sie danach den Tab **Geräte** Ihrer Projekte.

Der Katalog schützt, was ein Projekt nutzt:

- Ein Fixture, das ein Projekt gepatcht hat, lässt sich nicht löschen. Entfernen Sie es zuerst im Tab **Geräte** des Projekts. Die App sagt nicht, welches Projekt es nutzt.
- Ein Kanalmodus, den ein Projekt gepatcht hat, lässt sich nicht löschen. **Speichern** wird mit **Fixture konnte nicht aktualisiert werden** abgelehnt. Stellen Sie das Projekt-Fixture zuerst auf einen anderen Modus um.
- Ein Hersteller, der Fixtures hat, lässt sich nicht löschen.

## Einschränkungen

- Die Liste hat keine Suche und keinen Filter, nur Sortierung.
- Das Papierkorbsymbol im Tab **Kanäle** entfernt eine Kanaldefinition nur aus der Liste. Der Server löscht sie nicht: Nach **Speichern** ist sie wieder in der Liste. Benennen Sie sie stattdessen um oder lassen Sie sie in jedem Kanalmodus weg.
- Hersteller lassen sich nicht umbenennen.
- Bilder, Symbole und Modelle sind nicht Teil der exportierten Datei. Laden Sie sie auf einer anderen Installation erneut hoch.
- Der Tab **Eigenschaften** zeigt das **Bild** und das **2D-Bild** nur für Sie; keine andere Seite nutzt sie bisher.
