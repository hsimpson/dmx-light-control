'use client';

import { useTranslation } from '@/lib/i18n/use-translation';
import { Button, Group, NumberInput, Select, SimpleGrid, Stack, Text } from '@mantine/core';
import {
  fillCellsInPatchOrder,
  resizeGrid,
  RGB_MATRIX_MAX_CELLS,
  RGB_MATRIX_MAX_SIDE,
  type RgbMatrixDraft,
} from './rgb-matrix-mapping';
import type { SequenceFixtureChannel } from './sequence-steps';

type RgbMatrixGridProperties = {
  draft: RgbMatrixDraft;
  /** Fixtures a cell can hold, in patch order. */
  fixtures: SequenceFixtureChannel[];
  onChange: (draft: RgbMatrixDraft) => void;
};

const sideOf = (value: number | string, fallback: number) =>
  typeof value === 'number' ? Math.min(Math.max(Math.trunc(value), 1), RGB_MATRIX_MAX_SIDE) : fallback;

const RgbMatrixGrid = ({ draft, fixtures, onChange }: RgbMatrixGridProperties) => {
  const { t } = useTranslation();
  const tooLarge = draft.width * draft.height > RGB_MATRIX_MAX_CELLS;
  const used = new Set(draft.cells.filter(cell => cell !== null));
  const cells = draft.cells.map((publicId, index) => ({
    index,
    column: (index % draft.width) + 1,
    row: Math.floor(index / draft.width) + 1,
    publicId,
  }));

  const setCell = (index: number, publicId: string | null) => {
    onChange({ ...draft, cells: draft.cells.map((cell, position) => (position === index ? publicId : cell)) });
  };

  return (
    <Stack gap="xs">
      <Group gap="sm" align="flex-end">
        <NumberInput
          w={110}
          label={t({ id: 'RgbMatrix.columns', defaultMessage: 'Columns' })}
          min={1}
          max={RGB_MATRIX_MAX_SIDE}
          allowDecimal={false}
          allowNegative={false}
          value={draft.width}
          onChange={value => {
            onChange(resizeGrid(draft, sideOf(value, draft.width), draft.height));
          }}
        />
        <NumberInput
          w={110}
          label={t({ id: 'RgbMatrix.rows', defaultMessage: 'Rows' })}
          min={1}
          max={RGB_MATRIX_MAX_SIDE}
          allowDecimal={false}
          allowNegative={false}
          value={draft.height}
          onChange={value => {
            onChange(resizeGrid(draft, draft.width, sideOf(value, draft.height)));
          }}
        />
        <Button
          variant="light"
          disabled={fixtures.length === 0}
          onClick={() => {
            onChange(fillCellsInPatchOrder(draft, fixtures));
          }}
        >
          {t({ id: 'RgbMatrix.fill', defaultMessage: 'Fill in patch order' })}
        </Button>
      </Group>
      {tooLarge ? (
        <Text size="sm" c="red">
          {t(
            { id: 'RgbMatrix.tooLarge', defaultMessage: 'A matrix can have at most {max} cells.' },
            { max: RGB_MATRIX_MAX_CELLS },
          )}
        </Text>
      ) : null}
      {fixtures.length === 0 ? (
        <Text size="sm" c="dimmed">
          {t({ id: 'RgbMatrix.noFixtures', defaultMessage: 'Patch fixtures with red, green and blue channels first.' })}
        </Text>
      ) : null}
      {tooLarge ? null : (
        <SimpleGrid cols={draft.width} spacing={4} verticalSpacing={4}>
          {cells.map(cell => (
            <Select
              key={cell.index}
              size="xs"
              clearable
              aria-label={t(
                { id: 'RgbMatrix.cell', defaultMessage: 'Cell {column}, {row}' },
                { column: cell.column, row: cell.row },
              )}
              placeholder={t({ id: 'RgbMatrix.emptyCell', defaultMessage: 'Empty' })}
              data={fixtures.map(fixture => ({
                value: fixture.publicId,
                label: `${fixture.name} [${fixture.startAddress}]`,
                disabled: fixture.publicId !== cell.publicId && used.has(fixture.publicId),
              }))}
              value={cell.publicId}
              onChange={value => {
                setCell(cell.index, value);
              }}
            />
          ))}
        </SimpleGrid>
      )}
    </Stack>
  );
};

export default RgbMatrixGrid;
