'use client';

import { useTranslation } from '@/lib/i18n/use-translation';
import { SequenceDirection, SequenceRunOrder } from '@/shared/types/graphql/graphql';
import { ActionIcon, Box, Button, Group, NumberInput, Select, Stack, TextInput, Title } from '@mantine/core';
import { ArrowLeftIcon } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import RgbMatrixGrid from './rgb-matrix-grid';
import { draftToRgbMatrixLook, matrixFixtures, RGB_MATRIX_MAX_CELLS, type RgbMatrixDraft } from './rgb-matrix-mapping';
import RgbMatrixPatternSettings from './rgb-matrix-pattern-settings';
import RgbMatrixPreview from './rgb-matrix-preview';
import type { SequenceFixtureChannel } from './sequence-steps';
import { UnsavedChangesModal, useBeforeUnloadWarning } from './unsaved-changes';

/** Same cap as the backend's `RgbMatrixPropertiesInput.stopFadeOut`. */
const MAX_STOP_FADE_OUT_MS = 60_000;

type RgbMatrixEditorProperties = {
  fixtures: SequenceFixtureChannel[];
  initial: RgbMatrixDraft;
  saving: boolean;
  onSave: (draft: RgbMatrixDraft) => Promise<boolean>;
  onLeave: () => void;
};

const msOf = (value: number | string) => (typeof value === 'number' ? Math.max(Math.trunc(value), 0) : 0);

const pick = <T extends string>(options: readonly T[], value: string | null): T | undefined =>
  options.find(option => option === value);

const RgbMatrixEditor = ({ fixtures, initial, saving, onSave, onLeave }: RgbMatrixEditorProperties) => {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(initial);
  const [baseline, setBaseline] = useState(initial);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(baseline);
  const cellFixtures = useMemo(() => matrixFixtures(fixtures), [fixtures]);
  const look = useMemo(() => draftToRgbMatrixLook(draft), [draft]);
  useBeforeUnloadWarning(dirty);

  const update = (patch: Partial<RgbMatrixDraft>) => {
    setDraft(current => ({ ...current, ...patch }));
  };

  const save = async () => {
    if (await onSave(draft)) {
      setBaseline(draft);
    }
  };

  const timing = (
    [
      ['fadeIn', t({ id: 'ProjectFunction.fadeIn', defaultMessage: 'Fade in (ms)' })],
      ['hold', t({ id: 'ProjectFunction.hold', defaultMessage: 'Hold (ms)' })],
      ['fadeOut', t({ id: 'ProjectFunction.fadeOut', defaultMessage: 'Fade out (ms)' })],
    ] as const
  ).map(([field, label]) => (
    <NumberInput
      key={field}
      w={130}
      label={label}
      min={0}
      step={100}
      allowDecimal={false}
      allowNegative={false}
      value={draft[field]}
      onChange={value => {
        update({ [field]: msOf(value) });
      }}
    />
  ));

  return (
    <Stack gap="md" flex={1} mih={0} style={{ overflow: 'auto' }}>
      <Group gap="sm" align="flex-end">
        <ActionIcon
          size="lg"
          variant="subtle"
          aria-label={t({ id: 'ProjectFunction.back', defaultMessage: 'Back' })}
          onClick={() => {
            if (dirty) {
              setConfirmLeave(true);
            } else {
              onLeave();
            }
          }}
        >
          <ArrowLeftIcon />
        </ActionIcon>
        <TextInput
          label={t({ id: 'ProjectFunction.name', defaultMessage: 'Name' })}
          value={draft.name}
          onChange={event => {
            update({ name: event.currentTarget.value });
          }}
        />
        <Select
          allowDeselect={false}
          label={t({ id: 'ProjectFunction.direction', defaultMessage: 'Direction' })}
          data={[
            {
              value: SequenceDirection.Forward,
              label: t({ id: 'ProjectFunction.directionForward', defaultMessage: 'Forward' }),
            },
            {
              value: SequenceDirection.Backward,
              label: t({ id: 'ProjectFunction.directionBackward', defaultMessage: 'Backward' }),
            },
          ]}
          value={draft.direction}
          onChange={value => {
            const direction = pick([SequenceDirection.Forward, SequenceDirection.Backward], value);
            if (direction) {
              update({ direction });
            }
          }}
        />
        <Select
          allowDeselect={false}
          label={t({ id: 'ProjectFunction.runOrder', defaultMessage: 'Run order' })}
          data={[
            { value: SequenceRunOrder.Loop, label: t({ id: 'ProjectFunction.runOrderLoop', defaultMessage: 'Loop' }) },
            {
              value: SequenceRunOrder.SingleShot,
              label: t({ id: 'ProjectFunction.runOrderSingleShot', defaultMessage: 'Single shot' }),
            },
            {
              value: SequenceRunOrder.PingPong,
              label: t({ id: 'ProjectFunction.runOrderPingPong', defaultMessage: 'Ping pong' }),
            },
          ]}
          value={draft.runOrder}
          onChange={value => {
            const runOrder = pick(
              [SequenceRunOrder.Loop, SequenceRunOrder.SingleShot, SequenceRunOrder.PingPong],
              value,
            );
            if (runOrder) {
              update({ runOrder });
            }
          }}
        />
        <NumberInput
          w={170}
          label={t({ id: 'ProjectFunction.stopFadeOut', defaultMessage: 'Fade out on stop (ms)' })}
          min={0}
          max={MAX_STOP_FADE_OUT_MS}
          step={100}
          allowDecimal={false}
          allowNegative={false}
          clampBehavior="strict"
          value={draft.stopFadeOut}
          onChange={value => {
            update({ stopFadeOut: msOf(value) });
          }}
        />
        <Box flex={1} />
        <Button
          loading={saving}
          disabled={draft.width * draft.height > RGB_MATRIX_MAX_CELLS}
          onClick={() => {
            void save();
          }}
        >
          {t({ id: 'ProjectFunction.save', defaultMessage: 'Save' })}
        </Button>
      </Group>
      <RgbMatrixGrid draft={draft} fixtures={cellFixtures} onChange={setDraft} />
      <RgbMatrixPatternSettings draft={draft} onChange={update} />
      <Group gap="sm" align="flex-end">
        {timing}
      </Group>
      <Stack gap="xs">
        <Title order={5}>{t({ id: 'RgbMatrix.preview', defaultMessage: 'Preview' })}</Title>
        <RgbMatrixPreview look={look} stepMs={draft.fadeIn + draft.hold + draft.fadeOut} />
      </Stack>
      <UnsavedChangesModal
        opened={confirmLeave}
        onCancel={() => {
          setConfirmLeave(false);
        }}
        onLeave={onLeave}
      />
    </Stack>
  );
};

export default RgbMatrixEditor;
