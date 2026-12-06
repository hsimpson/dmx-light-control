# Geräte

Der Tab **Geräte** listet die Lichter eines Projekts auf und zeigt, wo jedes im DMX-Universum liegt. Ein Fixture aus dem [Fixture-Katalog](../catalog/fixtures.md) zum Projekt hinzuzufügen heißt patchen: Sie wählen das Fixture, seinen Kanalmodus und die DMX-Adresse seines ersten Kanals. Alle anderen Tabs des Projekts, etwa die Funktionen, die virtuelle Konsole und die Ansichten, nutzen diese Liste.

![Der Tab Geräte mit fünf gepatchten Fixtures](images/fixtures-table.png)

## Inhalt

- [Die Tabelle](#die-tabelle)
- [Gerät hinzufügen](#gerät-hinzufügen)
  - [Startadresse und Überschneidungen](#startadresse-und-überschneidungen)
- [Gerät bearbeiten](#gerät-bearbeiten)
- [Gerät entfernen](#gerät-entfernen)
- [Was sich an anderer Stelle ändert](#was-sich-an-anderer-stelle-ändert)
- [Einschränkungen](#einschränkungen)

## Die Tabelle

Die Tabelle zeigt eine Zeile pro gepatchtem Fixture, sortiert nach **Startadresse**. Solange Sie kein Fixture hinzugefügt haben, steht dort **Noch keine Geräte gepatcht**.

| Spalte           | Zeigt                                                                               |
| ---------------- | ----------------------------------------------------------------------------------- |
| **Nr.**          | Die Zeilennummer in dieser Tabelle. Sie ist keine DMX-Adresse.                      |
| **Hersteller**   | Der Hersteller des Fixtures im Katalog.                                             |
| **Gerät**        | Der Name des Fixtures im Katalog.                                                   |
| **Kanalmodus**   | Der gewählte Kanalmodus.                                                            |
| **Startadresse** | Die DMX-Adresse des ersten Kanals des Fixtures.                                     |
| **Endadresse**   | Die DMX-Adresse seines letzten Kanals.                                              |
| **Kanäle**       | Wie viele DMX-Kanäle das Fixture belegt: die höchste Kanalnummer seines Kanalmodus. |

Am Ende jeder Zeile bearbeitet das Stiftsymbol das Fixture und das Papierkorbsymbol entfernt es.

## Gerät hinzufügen

1. Öffnen Sie den Tab **Geräte** und klicken Sie auf **Gerät hinzufügen**.
2. Wählen Sie unter **Gerät** ein Fixture aus dem Katalog. Die Liste zeigt Hersteller und Name, zum Beispiel `Generic – LED Par`. Zum Suchen tippen Sie los.
3. Wählen Sie unter **Kanalmodus**, wie das Fixture eingestellt ist. Die Liste bietet die Kanalmodi des gewählten Fixtures an, die mindestens einen Kanal haben. Sie bleibt leer, bis Sie ein Fixture gewählt haben, und die Wahl eines anderen Fixtures leert den Modus.
4. Geben Sie die **Startadresse** ein.
5. Prüfen Sie die Zeile darunter. Sie zeigt die vom Modus belegten **Kanäle** und die **Endadresse**, zum Beispiel `Kanäle: 3 · Endadresse: 15`.
6. Klicken Sie auf **Speichern**.

![Der Dialog zum Hinzufügen eines Geräts](images/fixtures-add.png)

**Speichern** bleibt deaktiviert, bis Sie ein Fixture und einen Kanalmodus gewählt haben und der Adressbereich frei ist. Sie können dasselbe Katalog-Fixture beliebig oft hinzufügen; jedes braucht seinen eigenen Adressbereich.

### Startadresse und Überschneidungen

- Die **Startadresse** reicht von 1 bis 512 und ist in einem neuen Dialog 1.
- Das Fixture belegt die Kanäle von seiner Startadresse bis zu seiner Endadresse. Das Universum hat 512 Kanäle, daher darf die Endadresse nicht höher als 512 sein. Der Dialog prüft das nicht: Ist der Bereich zu lang, lehnt der Server **Speichern** ab und die rote Meldung **Gerät konnte nicht zum Projekt hinzugefügt werden** erscheint.
- Zwei Fixtures dürfen keinen DMX-Kanal teilen. Bereiche, die sich nur berühren, sind in Ordnung: ein Fixture auf 1–4 und das nächste auf 5–8.
- Überschneidet sich der Bereich mit einem anderen Fixture des Projekts, zeigt der Dialog unter dem Feld **Dieser Adressbereich überschneidet sich mit einem anderen Gerät im Projekt** und **Speichern** ist deaktiviert. Der Server prüft diese Regel noch einmal.

![Ein Adressbereich, der sich mit einem anderen Gerät überschneidet](images/fixtures-overlap.png)

## Gerät bearbeiten

1. Klicken Sie am Ende der Zeile auf das Stiftsymbol. Der Dialog heißt **Projektgerät bearbeiten**.
2. Ändern Sie den **Kanalmodus** oder die **Startadresse**. Das Feld **Gerät** ist gesperrt.
3. Klicken Sie auf **Speichern**.

Es gelten dieselben Regeln wie beim Hinzufügen. Der bisherige Bereich des Fixtures selbst zählt nicht als Überschneidung; Sie können es also um einige Adressen verschieben oder den Modus an Ort und Stelle wechseln. Wird der neue Bereich abgelehnt, erscheint die rote Meldung **Projektgerät konnte nicht aktualisiert werden** und nichts ändert sich. Beim Bearbeiten behält das Fixture seine Position in den Ansichten.

## Gerät entfernen

1. Klicken Sie am Ende der Zeile auf das Papierkorbsymbol.
2. Bestätigen Sie **Gerät aus Projekt entfernen?** mit **Gerät aus Projekt entfernen**. **Abbrechen** schließt den Dialog, ohne etwas zu entfernen.

Das entfernt das Fixture nur aus dem Projekt. Im Katalog bleibt es erhalten. Fügen Sie ein entferntes Fixture erneut hinzu, bekommt es seine alte Position in den Ansichten nicht zurück.

## Was sich an anderer Stelle ändert

Beim Bearbeiten oder Entfernen eines Fixtures fragt die App nicht nach den Stellen, die es nutzen. Was dort passiert:

- **Universumsansicht**, **DMX-Ansicht** und **3D-Ansicht** zeigen nach dem Speichern die neue Liste. Siehe [Ansichten](views.md) und [DMX-Ansicht und Universumsansicht](dmx-view.md).
- **Virtuelle Konsole**: Controls, die an Kanäle eines Fixtures gebunden sind, folgen seiner neuen **Startadresse** sofort. Entfernen Sie das Fixture, bleibt eine solche Bindung im Control erhalten, hat aber keine Wirkung. Der Pegel, den ein Control zuletzt gesendet hat, bleibt auf den alten Kanälen, bis etwas anderes sie setzt; stellen Sie das Control daher auf 0, bevor Sie das Fixture verschieben oder entfernen.
- **RGB-Matrix**: Eine Matrix liest den Patch beim Start, folgt einer neuen **Startadresse** also beim nächsten Start. Eine Zelle, deren Fixture Sie entfernt haben, bleibt dunkel. Siehe [RGB-Matrix](../functions/rgb-matrix.md).
- **Sequenzen**: Eine Sequenz speichert die DMX-Kanalnummern, die sie setzt, nicht das Fixture. Ändern Sie die **Startadresse** oder den Kanalmodus eines Fixtures oder entfernen Sie es, setzt die Sequenz weiterhin dieselben Kanäle. Öffnen Sie sie und passen Sie sie an, damit sie das Fixture dort ansteuert, wo es jetzt liegt. Siehe [Sequenz](../functions/sequence.md).

## Einschränkungen

- Das **Gerät** eines gepatchten Fixtures lässt sich nicht ändern. Entfernen Sie es und fügen Sie das andere hinzu.
- Ein Katalog-Fixture ohne Kanalmodus, der mindestens einen Kanal hat, lässt sich nicht patchen.
