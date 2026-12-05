# RGB Matrix

An **RGB Matrix** is a function that plays a colour pattern across a grid of RGB fixtures, one step after another. You place fixtures in the cells of the grid, pick a pattern and its colours, and the app works out the red, green and blue values of every fixture for every step. Like any function, a matrix can run from a virtual console button, a show clip, a tap or the beat.

![The RGB matrix editor with four LED pars and the Alternate pattern](images/rgb-matrix-editor.png)

## Contents

- [Create a matrix](#create-a-matrix)
- [Grid](#grid)
- [Patterns](#patterns)
  - [Alternate](#alternate)
  - [Gradient](#gradient)
- [Timing and playback](#timing-and-playback)
- [Preview](#preview)
- [Limitations](#limitations)

## Create a matrix

1. Open the **Functions** tab, click **Add function** and choose **RGB Matrix**.
2. Enter a **Name**.
3. Set up the [grid](#grid), the [pattern](#patterns) and the [timing](#timing-and-playback).
4. Click **Save**.

![The Add function menu](images/rgb-matrix-add.png)

The **Type** column of the function list shows **RGB Matrix**. Click the pencil icon to open the matrix again. A matrix stays a matrix: it cannot be turned into a sequence or back.

## Grid

- **Columns** and **Rows** set the size of the grid, 1 to 32 each, with at most 512 cells. Above 512 cells the cells are hidden and **Save** is disabled. When you resize the grid, every cell keeps its column and row; new cells start empty.
- Each cell holds one fixture. Pick it in the cell, or clear the cell with its ✕.
- **Fill in patch order** fills the cells from left to right and top to bottom with the fixtures in order of their DMX address. Cells left over stay empty; fixtures left over are not used.

A cell only offers fixtures with exactly one **Red**, one **Green** and one **Blue** channel, and each fixture can be in one cell only. Fixtures with several of each, such as LED bars with separate segments, are not offered. The matrix only sets the red, green and blue channels. Dimmer and shutter stay with you: open them with the console sliders, for example, or the fixtures stay dark.

The matrix uses the patch at the moment it starts: if you change a fixture's DMX address, the matrix follows without saving it again. A cell whose fixture was removed from the patch stays dark and shows as empty in the editor; **Save** clears it for good.

## Patterns

Choose **Alternate** or **Gradient**. Each pattern keeps its own settings, so switching back and forth loses nothing.

### Alternate

Two colours in alternating blocks. The pattern has two steps: on the second step the colours swap.

- **Orientation**: **Horizontal** alternates columns, **Vertical** alternates rows, **Checkerboard** alternates both.
- **Align**: **From start** counts the blocks from the first column or row. **From center** counts from the middle outwards, so both halves mirror each other.
- **Block size**: how many cells form one block, 1 to 32.
- **Offset**: shifts the blocks by this many cells, 0 to 31.
- **Color 1** and **Color 2**: the two colours.

### Gradient

A fixed set of colours blended across the grid. Each step moves the gradient on by one blend; after the last colour it blends back into the first, so the loop has no jump.

![The Gradient pattern with the Rainbow preset](images/rgb-matrix-gradient.png)

- **Preset**: the colours the gradient runs through.

  | Preset       | Colours                            |
  | ------------ | ---------------------------------- |
  | **Rainbow**  | red, green, blue                   |
  | **Sunset**   | yellow, red                        |
  | **Abstract** | blue-violet, cyan, magenta, yellow |
  | **Ocean**    | deep blue, light cyan              |

- **Size**: how many blends lie between two colours, 1 to 40. A larger size gives a smoother, slower gradient. The pattern has as many steps as the preset has colours times **Size**, for example 3 × 2 = 6 steps for **Rainbow** at size 2.
- **Orientation**: **Horizontal** runs the gradient along the columns, **Vertical** along the rows, **Radial** in rings from the middle of the grid outwards.

**Color 1** and **Color 2** do not apply to the gradient.

## Timing and playback

- **Fade in (ms)**: each step crossfades from the previous step's colours over this time. The fixtures never go dark between steps; for a flowing gradient, set **Fade in** to the step time and **Hold** to 0.
- **Hold (ms)**: how long each step stays before the next one starts.
- **Direction**: **Backward** plays the steps in reverse; a gradient then runs the other way.
- **Run order**: **Loop**, **Single shot** or **Ping pong**, as for a sequence.
- **Fade out on stop (ms)**: after the matrix stops, its red, green and blue channels fade to 0 over this time. 0 stops at once.

A matrix follows a [Global tap](../virtual-console/global-tap.md), the [Global fade](../virtual-console/global-fade.md) and **Follow beat** in the [Show manager](../show-manager/show-manager.md) like any other function.

## Preview

**Preview** shows the pattern's colours cell by cell and steps through them at the step time (fade in and hold added up, at least 0.1 s). It shows your unsaved changes and does not light the fixtures; start the function to see it on stage. While you type a colour, the preview keeps the last steps until the colour is complete.

## Limitations

- One fixture fills one cell. Fixtures with several colour segments cannot be split across cells.
- Only the **Alternate** and **Gradient** patterns are available.
- A matrix runs in the project's single DMX universe, so it can drive at most about 170 three-channel RGB fixtures.
