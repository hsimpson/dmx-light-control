'use client';

import { useTranslation } from '@/lib/i18n/use-translation';
import { type RgbMatrixLookInput, RgbMatrixPreviewDocument } from '@/shared/types/graphql/graphql';
import { skipToken, useQuery } from '@apollo/client/react';
import { Box, SimpleGrid } from '@mantine/core';
import { useEffect, useState } from 'react';
import { RGB_MATRIX_MAX_CELLS } from './rgb-matrix-mapping';

const MIN_STEP_MS = 100;
const CELL_SIZE = 24;
const HEX_COLOR = /^#[0-9a-f]{6}$/i;

type RgbMatrixPreviewProperties = {
  look: RgbMatrixLookInput;
  stepMs: number;
};

/** Loops through the pattern's steps at the matrix's step time; asks nothing for a grid the backend would refuse. */
const RgbMatrixPreview = ({ look, stepMs }: RgbMatrixPreviewProperties) => {
  const { t } = useTranslation();
  const valid = look.width >= 1 && look.height >= 1 && look.width * look.height <= RGB_MATRIX_MAX_CELLS;
  const askable = valid && look.colors.every(color => HEX_COLOR.test(color));
  const { data, previousData } = useQuery(
    RgbMatrixPreviewDocument,
    askable ? { variables: { input: look } } : skipToken,
  );
  // Keeps the last steps on screen while new ones load or a colour is still being typed.
  const frames = (data ?? previousData)?.rgbMatrixPreview ?? [];
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (frames.length < 2) {
      return;
    }
    const timer = setInterval(
      () => {
        setStep(current => (current + 1) % frames.length);
      },
      Math.max(stepMs, MIN_STEP_MS),
    );
    return () => {
      clearInterval(timer);
    };
  }, [frames.length, stepMs]);

  const frame = valid ? (frames[step % Math.max(frames.length, 1)] ?? []) : [];
  const cells = frame.map((color, index) => ({ cell: index + 1, color }));
  return (
    <SimpleGrid cols={look.width} spacing={2} verticalSpacing={2} w={look.width * (CELL_SIZE + 2)}>
      {cells.map(({ cell, color }) => (
        <Box
          key={cell}
          role="img"
          aria-label={t({ id: 'RgbMatrix.previewCell', defaultMessage: 'Cell {cell}: {color}' }, { cell, color })}
          h={CELL_SIZE}
          style={{ backgroundColor: color, borderRadius: 2 }}
        />
      ))}
    </SimpleGrid>
  );
};

export default RgbMatrixPreview;
