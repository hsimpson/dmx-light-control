# RGB-Matrix

Eine **RGB-Matrix** ist eine Funktion, die ein Farbmuster Schritt für Schritt über ein Raster aus RGB-Fixtures abspielt. Sie setzen Fixtures in die Zellen des Rasters, wählen ein Muster und seine Farben, und die App berechnet für jeden Schritt die Rot-, Grün- und Blauwerte jedes Fixtures. Wie jede Funktion startet eine Matrix über einen Button der virtuellen Konsole, einen Show-Clip, einen Tap oder den Beat.

![Der Editor der RGB-Matrix mit vier LED-Pars und dem Muster Abwechselnd](images/rgb-matrix-editor.png)

## Inhalt

- [Matrix anlegen](#matrix-anlegen)
- [Raster](#raster)
- [Muster](#muster)
  - [Abwechselnd](#abwechselnd)
  - [Verlauf](#verlauf)
- [Timing und Wiedergabe](#timing-und-wiedergabe)
- [Vorschau](#vorschau)
- [Einschränkungen](#einschränkungen)

## Matrix anlegen

1. Öffnen Sie den Tab **Funktionen**, klicken Sie auf **Funktion hinzufügen** und wählen Sie **RGB-Matrix**.
2. Geben Sie einen **Name** ein.
3. Richten Sie das [Raster](#raster), das [Muster](#muster) und das [Timing](#timing-und-wiedergabe) ein.
4. Klicken Sie auf **Speichern**.

![Das Menü Funktion hinzufügen](images/rgb-matrix-add.png)

Die Spalte **Typ** der Funktionsliste zeigt **RGB-Matrix**. Mit dem Stift-Symbol öffnen Sie die Matrix wieder. Eine Matrix bleibt eine Matrix: Sie lässt sich nicht in eine Sequenz umwandeln und umgekehrt.

## Raster

- **Spalten** und **Zeilen** legen die Größe des Rasters fest, je 1 bis 32, mit höchstens 512 Zellen. Über 512 Zellen sind die Zellen ausgeblendet und **Speichern** ist gesperrt. Ändern Sie die Größe, behält jede Zelle ihre Spalte und Zeile; neue Zellen sind leer.
- Jede Zelle nimmt ein Fixture auf. Wählen Sie es in der Zelle aus oder leeren Sie die Zelle mit ihrem ✕.
- **In Patch-Reihenfolge füllen** füllt die Zellen von links nach rechts und von oben nach unten mit den Fixtures in der Reihenfolge ihrer DMX-Adresse. Übrige Zellen bleiben leer; übrige Fixtures werden nicht verwendet.

Eine Zelle bietet nur Fixtures mit genau einem Rot-, einem Grün- und einem Blau-Kanal an, und jedes Fixture kann nur in einer Zelle stehen. Fixtures mit mehreren davon, etwa LED-Leisten mit einzelnen Segmenten, werden nicht angeboten. Die Matrix setzt nur die Rot-, Grün- und Blau-Kanäle. Dimmer und Shutter bleiben bei Ihnen: Öffnen Sie sie zum Beispiel mit den Schiebereglern der Konsole, sonst bleiben die Fixtures dunkel.

Die Matrix verwendet den Patch, der beim Start gilt: Ändern Sie die DMX-Adresse eines Fixtures, folgt die Matrix, ohne dass Sie sie neu speichern. Eine Zelle, deren Fixture aus dem Patch entfernt wurde, bleibt dunkel und erscheint im Editor leer; **Speichern** entfernt sie endgültig.

## Muster

Wählen Sie **Abwechselnd** oder **Verlauf**. Jedes Muster behält seine eigenen Einstellungen, ein Wechsel hin und zurück verliert also nichts.

### Abwechselnd

Zwei Farben in abwechselnden Blöcken. Das Muster hat zwei Schritte: Im zweiten Schritt tauschen die Farben.

- **Anordnung**: **Horizontal** wechselt spaltenweise, **Vertikal** zeilenweise, **Schachbrett** in beide Richtungen.
- **Ausrichtung**: **Vom Anfang** zählt die Blöcke ab der ersten Spalte oder Zeile. **Von der Mitte** zählt von der Mitte nach außen, sodass beide Hälften gespiegelt sind.
- **Blockgröße**: wie viele Zellen einen Block bilden, 1 bis 32.
- **Versatz**: verschiebt die Blöcke um so viele Zellen, 0 bis 31.
- **Farbe 1** und **Farbe 2**: die beiden Farben.

### Verlauf

Feste Farben, die über das Raster ineinander übergehen. Jeder Schritt schiebt den Verlauf um eine Überblendung weiter; nach der letzten Farbe blendet er zurück in die erste, die Schleife hat also keinen Sprung.

![Das Muster Verlauf mit der Vorlage Regenbogen](images/rgb-matrix-gradient.png)

- **Vorlage**: die Farben, die der Verlauf durchläuft.

  | Vorlage             | Farben                           |
  | ------------------- | -------------------------------- |
  | **Regenbogen**      | Rot, Grün, Blau                  |
  | **Sonnenuntergang** | Gelb, Rot                        |
  | **Abstrakt**        | Blauviolett, Cyan, Magenta, Gelb |
  | **Ozean**           | Tiefblau, helles Cyan            |

- **Größe**: wie viele Überblendungen zwischen zwei Farben liegen, 1 bis 40. Eine größere Größe ergibt einen weicheren, langsameren Verlauf. Das Muster hat so viele Schritte wie die Vorlage Farben mal **Größe**, zum Beispiel 3 × 2 = 6 Schritte für **Regenbogen** mit Größe 2.
- **Anordnung**: **Horizontal** führt den Verlauf entlang der Spalten, **Vertikal** entlang der Zeilen, **Radial** in Ringen von der Mitte des Rasters nach außen.

**Farbe 1** und **Farbe 2** gelten nicht für den Verlauf.

## Timing und Wiedergabe

- **Einblenden (ms)**: Jeder Schritt blendet in dieser Zeit von den Farben des vorigen Schritts über. Die Fixtures werden zwischen den Schritten nie dunkel; für einen fließenden Verlauf setzen Sie **Einblenden** auf die Schrittzeit und **Halten** auf 0.
- **Halten (ms)**: wie lange jeder Schritt steht, bevor der nächste beginnt.
- **Richtung**: **Rückwärts** spielt die Schritte in umgekehrter Reihenfolge; ein Verlauf läuft dann andersherum.
- **Ablauf**: **Schleife**, **Einmal** oder **Ping-Pong**, wie bei einer Sequenz.
- **Ausblenden beim Stopp (ms)**: Nach dem Stopp blenden die Rot-, Grün- und Blau-Kanäle der Matrix in dieser Zeit auf 0 aus. 0 stoppt sofort.

Eine Matrix folgt einem [Globalen Tap](../virtual-console/global-tap.md), der [Globalen Fade-Zeit](../virtual-console/global-fade.md) und **Dem Beat folgen** im [Show-Manager](../show-manager/show-manager.md) wie jede andere Funktion.

## Vorschau

**Vorschau** zeigt die Farben des Musters Zelle für Zelle und schaltet sie in der Schrittzeit weiter (Einblenden und Halten zusammen, mindestens 0,1 s). Sie zeigt Ihre ungespeicherten Änderungen und schaltet die Fixtures nicht; starten Sie die Funktion, um sie auf der Bühne zu sehen. Während Sie eine Farbe eintippen, behält die Vorschau die letzten Schritte, bis die Farbe vollständig ist.

## Einschränkungen

- Ein Fixture füllt eine Zelle. Fixtures mit mehreren Farbsegmenten lassen sich nicht auf mehrere Zellen verteilen.
- Es gibt nur die Muster **Abwechselnd** und **Verlauf**.
- Eine Matrix läuft im einzigen DMX-Universum des Projekts und steuert damit höchstens etwa 170 RGB-Fixtures mit je drei Kanälen.
