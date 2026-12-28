'use client';

import { globalMessages } from '@/lib/i18n/global-messages';
import { useTranslation } from '@/lib/i18n/use-translation';
import {
  ActionIcon,
  Button,
  ColorInput,
  Group,
  NumberInput,
  Paper,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { ExportIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { VIRTUAL_CONSOLE_COLOR_SWATCHES } from './virtual-console-color-palette';
import {
  VIRTUAL_CONSOLE_DEFAULT_SNAP,
  VIRTUAL_CONSOLE_FADE_DEFAULT_MAX_MS,
  VIRTUAL_CONSOLE_FADE_MAX_OPTIONS_MS,
  VIRTUAL_CONSOLE_PALETTE_MIME,
  VIRTUAL_CONSOLE_SNAP_MAX,
  VIRTUAL_CONSOLE_SNAP_MIN,
  type VirtualConsoleControl,
  type VirtualConsoleControlType,
  type VirtualConsoleDocument,
  type VirtualConsolePage,
} from './virtual-console-document';
import VirtualConsoleAudioFields, { AudioFunctionFields, BeatTimingFields } from './virtual-console-audio-fields';
import type { VirtualConsoleFunctionOption } from './virtual-console-channel-sidebar';
import VirtualConsoleFontModal from './virtual-console-font-modal';
import VirtualConsoleMidiFields from './virtual-console-midi-fields';
import VirtualConsoleShowField from './virtual-console-show-field';
import {
  VIRTUAL_CONSOLE_DEFAULT_FONT_SIZE,
  findVirtualConsoleFont,
  findVirtualConsoleFontWeight,
  virtualConsoleFontWeightMessages,
} from './virtual-console-fonts';
import classes from './virtual-console-view.module.css';

const COLOR_INPUT_SWATCHES = {
  closeOnColorSwatchClick: true,
  format: 'hex',
  swatches: VIRTUAL_CONSOLE_COLOR_SWATCHES,
  swatchesPerRow: 5,
} as const;

const SIZE_MIN = 8;
const SIZE_MAX = 4096;

export type VirtualConsoleSelection =
  { kind: 'canvas' } | { kind: 'page'; pageId: string } | { kind: 'control'; controlId: string };

type VirtualConsoleSidebarProperties = {
  projectPublicId: string;
  functions: VirtualConsoleFunctionOption[];
  document: VirtualConsoleDocument;
  selection: VirtualConsoleSelection;
  selectedPage: VirtualConsolePage | undefined;
  selectedControl: VirtualConsoleControl | undefined;
  dirty: boolean;
  saving: boolean;
  onSelectCanvas: () => void;
  onCanvasSizeChange: (field: 'width' | 'height' | 'snap', value: number) => void;
  onPageNameChange: (name: string) => void;
  audioBarIndex: number;
  onAudioBarIndexChange: (index: number) => void;
  onControlPatch: (patch: Partial<VirtualConsoleControl>) => void;
  onDeleteControl: () => void;
  onSave: () => void;
  onPopOut?: () => void;
};

function toFiniteNumber(value: string | number): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

const PaletteItem = ({ type, label }: { type: VirtualConsoleControlType; label: string }) => {
  return (
    <UnstyledButton
      className={classes.paletteItem}
      draggable
      onDragStart={event => {
        event.dataTransfer.setData(VIRTUAL_CONSOLE_PALETTE_MIME, type);
        event.dataTransfer.effectAllowed = 'copy';
      }}
    >
      <Paper withBorder p="xs">
        <Text size="sm">{label}</Text>
      </Paper>
    </UnstyledButton>
  );
};

const VirtualConsoleSidebar = ({
  projectPublicId,
  functions,
  document,
  selection,
  selectedPage,
  selectedControl,
  dirty,
  saving,
  onSelectCanvas,
  onCanvasSizeChange,
  onPageNameChange,
  audioBarIndex,
  onAudioBarIndexChange,
  onControlPatch,
  onDeleteControl,
  onSave,
  onPopOut,
}: VirtualConsoleSidebarProperties) => {
  const { t } = useTranslation();

  return (
    <Paper className={classes.panel} p="md" withBorder>
      <Stack gap="md">
        <Group justify="space-between">
          <Title order={3}>{t({ id: 'ProjectDetail.virtualConsole.panelTitle', defaultMessage: 'Console' })}</Title>
          {onPopOut ? (
            <ActionIcon
              aria-label={t({ id: 'ProjectDetail.virtualConsole.popOut', defaultMessage: 'Pop out' })}
              onClick={onPopOut}
              variant="subtle"
            >
              <ExportIcon weight="duotone" />
            </ActionIcon>
          ) : null}
        </Group>

        <Stack gap="xs">
          <Text size="sm" fw={600}>
            {t({ id: 'ProjectDetail.virtualConsole.palette', defaultMessage: 'Add control' })}
          </Text>
          <PaletteItem
            type="frame"
            label={t({ id: 'ProjectDetail.virtualConsole.control.frame', defaultMessage: 'Frame' })}
          />
          <PaletteItem
            type="slider"
            label={t({ id: 'ProjectDetail.virtualConsole.control.slider', defaultMessage: 'Slider' })}
          />
          <PaletteItem
            type="button"
            label={t({ id: 'ProjectDetail.virtualConsole.control.button', defaultMessage: 'Button' })}
          />
          <PaletteItem
            type="audioTriggers"
            label={t({ id: 'ProjectDetail.virtualConsole.control.audioTriggers', defaultMessage: 'Audio triggers' })}
          />
          <PaletteItem
            type="globalTap"
            label={t({ id: 'ProjectDetail.virtualConsole.control.globalTap', defaultMessage: 'Global tap' })}
          />
          <PaletteItem
            type="globalFade"
            label={t({ id: 'ProjectDetail.virtualConsole.control.globalFade', defaultMessage: 'Global fade' })}
          />
          <PaletteItem
            type="masterDimmer"
            label={t({ id: 'ProjectDetail.virtualConsole.control.masterDimmer', defaultMessage: 'Master dimmer' })}
          />
          <PaletteItem
            type="show"
            label={t({ id: 'ProjectDetail.virtualConsole.control.show', defaultMessage: 'Show' })}
          />
        </Stack>

        <UnstyledButton onClick={onSelectCanvas}>
          <Text size="sm" fw={600}>
            {t({ id: 'ProjectDetail.virtualConsole.canvas', defaultMessage: 'Canvas' })}
          </Text>
        </UnstyledButton>
        {(selection.kind === 'canvas' || selection.kind === 'page') && (
          <Group grow>
            <NumberInput
              hideControls
              label={t({ id: 'ProjectDetail.virtualConsole.width', defaultMessage: 'Width' })}
              max={SIZE_MAX}
              min={1}
              value={document.width}
              onChange={value => {
                const next = toFiniteNumber(value);
                if (next !== undefined) {
                  onCanvasSizeChange('width', next);
                }
              }}
            />
            <NumberInput
              hideControls
              label={t({ id: 'ProjectDetail.virtualConsole.height', defaultMessage: 'Height' })}
              max={SIZE_MAX}
              min={1}
              value={document.height}
              onChange={value => {
                const next = toFiniteNumber(value);
                if (next !== undefined) {
                  onCanvasSizeChange('height', next);
                }
              }}
            />
          </Group>
        )}
        <NumberInput
          hideControls
          label={t({ id: 'ProjectDetail.virtualConsole.snap', defaultMessage: 'Snap' })}
          max={VIRTUAL_CONSOLE_SNAP_MAX}
          min={VIRTUAL_CONSOLE_SNAP_MIN}
          value={document.snap ?? VIRTUAL_CONSOLE_DEFAULT_SNAP}
          onChange={value => {
            const next = toFiniteNumber(value);
            if (next !== undefined) {
              onCanvasSizeChange('snap', next);
            }
          }}
        />

        {selectedPage && selection.kind === 'page' ? (
          <TextInput
            label={t({ id: 'ProjectDetail.virtualConsole.pageName', defaultMessage: 'Page name' })}
            value={selectedPage.name}
            onChange={event => {
              onPageNameChange(event.currentTarget.value);
            }}
          />
        ) : null}

        {selectedControl ? (
          <ControlFields
            projectPublicId={projectPublicId}
            functions={functions}
            control={selectedControl}
            audioBarIndex={audioBarIndex}
            onAudioBarIndexChange={onAudioBarIndexChange}
            onDelete={onDeleteControl}
            onPatch={onControlPatch}
          />
        ) : null}

        <Button disabled={!dirty} loading={saving} onClick={onSave}>
          {t(globalMessages.save)}
        </Button>
      </Stack>
    </Paper>
  );
};

type ControlFieldsProperties = {
  projectPublicId: string;
  functions: VirtualConsoleFunctionOption[];
  control: VirtualConsoleControl;
  audioBarIndex: number;
  onAudioBarIndexChange: (index: number) => void;
  onDelete: () => void;
  onPatch: (patch: Partial<VirtualConsoleControl>) => void;
};

const DEFAULT_FOREGROUND: Partial<Record<VirtualConsoleControl['type'], string>> = {
  slider: '#4dabf7',
  button: '#ffffff',
  audioTriggers: '#40c057',
  globalTap: '#ffffff',
  globalFade: '#fab005',
  masterDimmer: '#ffd43b',
  show: '#ffffff',
};

const ControlFields = ({
  projectPublicId,
  functions,
  control,
  audioBarIndex,
  onAudioBarIndexChange,
  onDelete,
  onPatch,
}: ControlFieldsProperties) => {
  const { t } = useTranslation();
  const [fontOpened, setFontOpened] = useState(false);
  const fontLabel =
    findVirtualConsoleFont(control.fontFamily)?.label ??
    control.fontFamily ??
    t({ id: 'ProjectDetail.virtualConsole.fontDefault', defaultMessage: 'Default' });
  const sizeLabel = `${control.fontSize ?? VIRTUAL_CONSOLE_DEFAULT_FONT_SIZE}px`;
  const weight = findVirtualConsoleFontWeight(control.fontWeight);
  const weightLabel = weight
    ? t(virtualConsoleFontWeightMessages[weight.id])
    : t({ id: 'ProjectDetail.virtualConsole.fontDefault', defaultMessage: 'Default' });

  return (
    <Stack gap="xs">
      {control.type === 'show' ? null : (
        <TextInput
          label={t({ id: 'ProjectDetail.virtualConsole.label', defaultMessage: 'Label' })}
          value={control.label}
          onChange={event => {
            onPatch({ label: event.currentTarget.value });
          }}
        />
      )}
      <TextInput
        label={t({ id: 'ProjectDetail.virtualConsole.font', defaultMessage: 'Font' })}
        readOnly
        styles={{ input: { cursor: 'pointer' } }}
        value={`${fontLabel} · ${sizeLabel} · ${weightLabel}`}
        onClick={() => {
          setFontOpened(true);
        }}
      />
      {fontOpened ? (
        <VirtualConsoleFontModal
          control={control}
          opened
          onApply={patch => {
            onPatch(patch);
          }}
          onClose={() => {
            setFontOpened(false);
          }}
        />
      ) : null}
      <Group grow>
        <NumberInput
          hideControls
          label={t({ id: 'ProjectDetail.virtualConsole.x', defaultMessage: 'X' })}
          value={control.x}
          onChange={value => {
            const next = toFiniteNumber(value);
            if (next !== undefined) {
              onPatch({ x: next });
            }
          }}
        />
        <NumberInput
          hideControls
          label={t({ id: 'ProjectDetail.virtualConsole.y', defaultMessage: 'Y' })}
          value={control.y}
          onChange={value => {
            const next = toFiniteNumber(value);
            if (next !== undefined) {
              onPatch({ y: next });
            }
          }}
        />
      </Group>
      <Group grow>
        <NumberInput
          hideControls
          label={t({ id: 'ProjectDetail.virtualConsole.width', defaultMessage: 'Width' })}
          max={SIZE_MAX}
          min={SIZE_MIN}
          value={control.width}
          onChange={value => {
            const next = toFiniteNumber(value);
            if (next !== undefined) {
              onPatch({ width: next });
            }
          }}
        />
        <NumberInput
          hideControls
          label={t({ id: 'ProjectDetail.virtualConsole.height', defaultMessage: 'Height' })}
          max={SIZE_MAX}
          min={SIZE_MIN}
          value={control.height}
          onChange={value => {
            const next = toFiniteNumber(value);
            if (next !== undefined) {
              onPatch({ height: next });
            }
          }}
        />
      </Group>
      <ColorInput
        {...COLOR_INPUT_SWATCHES}
        label={t({ id: 'ProjectDetail.virtualConsole.backgroundColor', defaultMessage: 'Background' })}
        value={control.backgroundColor}
        onChange={value => {
          onPatch({ backgroundColor: value });
        }}
      />
      {control.type === 'frame' ? (
        <>
          <NumberInput
            hideControls
            label={t({ id: 'ProjectDetail.virtualConsole.borderWidth', defaultMessage: 'Border width' })}
            max={32}
            min={0}
            value={control.borderWidth ?? 0}
            onChange={value => {
              const next = toFiniteNumber(value);
              if (next !== undefined) {
                onPatch({ borderWidth: next });
              }
            }}
          />
          <ColorInput
            {...COLOR_INPUT_SWATCHES}
            label={t({ id: 'ProjectDetail.virtualConsole.borderColor', defaultMessage: 'Border color' })}
            disabled={control.solo ?? false}
            value={control.borderColor ?? '#000000'}
            onChange={value => {
              onPatch({ borderColor: value });
            }}
          />
          <Switch
            label={t({ id: 'ProjectDetail.virtualConsole.showHeader', defaultMessage: 'Show title bar' })}
            checked={control.showHeader ?? true}
            onChange={event => {
              onPatch({ showHeader: event.currentTarget.checked });
            }}
          />
          <Switch
            label={t({ id: 'ProjectDetail.virtualConsole.solo', defaultMessage: 'Solo' })}
            description={t({
              id: 'ProjectDetail.virtualConsole.soloDescription',
              defaultMessage: 'Only one button in this frame can be on; its border is red',
            })}
            checked={control.solo ?? false}
            onChange={event => {
              onPatch({ solo: event.currentTarget.checked });
            }}
          />
        </>
      ) : null}
      {control.type !== 'frame' ? (
        <ColorInput
          {...COLOR_INPUT_SWATCHES}
          label={t({ id: 'ProjectDetail.virtualConsole.foregroundColor', defaultMessage: 'Foreground' })}
          value={control.foregroundColor ?? DEFAULT_FOREGROUND[control.type]}
          onChange={value => {
            onPatch({ foregroundColor: value });
          }}
        />
      ) : null}
      {control.type === 'slider' || control.type === 'globalFade' || control.type === 'masterDimmer' ? (
        <Select
          allowDeselect={false}
          data={[
            {
              value: 'vertical',
              label: t({ id: 'ProjectDetail.virtualConsole.vertical', defaultMessage: 'Vertical' }),
            },
            {
              value: 'horizontal',
              label: t({ id: 'ProjectDetail.virtualConsole.horizontal', defaultMessage: 'Horizontal' }),
            },
          ]}
          label={t({ id: 'ProjectDetail.virtualConsole.orientation', defaultMessage: 'Orientation' })}
          value={control.orientation ?? 'vertical'}
          onChange={value => {
            if (value === 'vertical' || value === 'horizontal') {
              onPatch({ orientation: value });
            }
          }}
        />
      ) : null}
      {control.type === 'show' ? (
        <VirtualConsoleShowField
          projectPublicId={projectPublicId}
          showPublicId={control.showPublicId}
          onChange={showPublicId => {
            onPatch({ showPublicId });
          }}
        />
      ) : null}
      {control.type === 'masterDimmer' ? (
        <Select
          allowDeselect={false}
          data={[
            {
              value: 'grandmaster',
              label: t({ id: 'ProjectDetail.virtualConsole.masterModeGrandmaster', defaultMessage: 'Grandmaster' }),
            },
            {
              value: 'submaster',
              label: t({ id: 'ProjectDetail.virtualConsole.masterModeSubmaster', defaultMessage: 'Submaster' }),
            },
          ]}
          label={t({ id: 'ProjectDetail.virtualConsole.masterMode', defaultMessage: 'Mode' })}
          description={t({
            id: 'ProjectDetail.virtualConsole.masterModeDescription',
            defaultMessage: 'Grandmaster dims all lights, Submaster only what its frame controls',
          })}
          value={control.masterMode ?? 'grandmaster'}
          onChange={value => {
            if (value === 'grandmaster' || value === 'submaster') {
              onPatch({ masterMode: value });
            }
          }}
        />
      ) : null}
      {control.type === 'globalFade' ? (
        <Select
          allowDeselect={false}
          data={VIRTUAL_CONSOLE_FADE_MAX_OPTIONS_MS.map(ms => ({ value: String(ms), label: `${ms / 1000} s` }))}
          label={t({ id: 'ProjectDetail.virtualConsole.fadeMax', defaultMessage: 'Maximum fade time' })}
          value={String(control.fadeMaxMs ?? VIRTUAL_CONSOLE_FADE_DEFAULT_MAX_MS)}
          onChange={value => {
            const fadeMaxMs = Number(value);
            if (VIRTUAL_CONSOLE_FADE_MAX_OPTIONS_MS.includes(fadeMaxMs)) {
              onPatch({ fadeMaxMs });
            }
          }}
        />
      ) : null}
      {control.type === 'slider' ? (
        <>
          <Select
            allowDeselect={false}
            data={[
              {
                value: 'dmx',
                label: t({ id: 'ProjectDetail.virtualConsole.valueTypeDmx', defaultMessage: 'DMX' }),
              },
              {
                value: 'percentage',
                label: t({
                  id: 'ProjectDetail.virtualConsole.valueTypePercentage',
                  defaultMessage: 'Percentage',
                }),
              },
            ]}
            label={t({ id: 'ProjectDetail.virtualConsole.valueType', defaultMessage: 'Value type' })}
            value={control.valueType ?? 'dmx'}
            onChange={value => {
              if (value === 'dmx' || value === 'percentage') {
                onPatch({ valueType: value });
              }
            }}
          />
          <NumberInput
            hideControls
            label={t({ id: 'ProjectDetail.virtualConsole.lowerLimit', defaultMessage: 'Lower limit' })}
            max={255}
            min={0}
            value={control.lowerLimit ?? 0}
            onChange={value => {
              const next = toFiniteNumber(value);
              if (next !== undefined) {
                onPatch({ lowerLimit: Math.round(next) });
              }
            }}
          />
          <NumberInput
            hideControls
            label={t({ id: 'ProjectDetail.virtualConsole.upperLimit', defaultMessage: 'Upper limit' })}
            max={255}
            min={0}
            value={control.upperLimit ?? 255}
            onChange={value => {
              const next = toFiniteNumber(value);
              if (next !== undefined) {
                onPatch({ upperLimit: Math.round(next) });
              }
            }}
          />
        </>
      ) : null}
      {control.type === 'button' ? (
        <Select
          allowDeselect={false}
          data={[
            { value: 'flash', label: t({ id: 'ProjectDetail.virtualConsole.buttonFlash', defaultMessage: 'Flash' }) },
            {
              value: 'toggle',
              label: t({ id: 'ProjectDetail.virtualConsole.buttonToggle', defaultMessage: 'Toggle' }),
            },
            {
              value: 'stopAll',
              label: t({ id: 'ProjectDetail.virtualConsole.buttonStopAll', defaultMessage: 'Stop all' }),
            },
            {
              value: 'blackout',
              label: t({ id: 'ProjectDetail.virtualConsole.buttonBlackout', defaultMessage: 'Blackout' }),
            },
          ]}
          label={t({ id: 'ProjectDetail.virtualConsole.buttonMode', defaultMessage: 'Button mode' })}
          value={control.buttonMode ?? 'flash'}
          onChange={value => {
            if (value === 'flash' || value === 'toggle') {
              onPatch({ buttonMode: value });
            } else if (value === 'stopAll') {
              onPatch({ buttonMode: value, channelBindings: undefined });
            } else if (value === 'blackout') {
              onPatch({ buttonMode: value, channelBindings: undefined, functionPublicIds: undefined });
            }
          }}
        />
      ) : null}
      {control.type === 'button' && control.buttonMode !== 'stopAll' && control.buttonMode !== 'blackout' ? (
        <NumberInput
          hideControls
          label={t({ id: 'ProjectDetail.virtualConsole.upperLimit', defaultMessage: 'Upper limit' })}
          max={255}
          min={0}
          value={control.upperLimit ?? 255}
          onChange={value => {
            const next = toFiniteNumber(value);
            if (next !== undefined) {
              onPatch({ upperLimit: Math.round(next) });
            }
          }}
        />
      ) : null}
      {control.type === 'audioTriggers' ? (
        <>
          <VirtualConsoleAudioFields
            control={control}
            barIndex={audioBarIndex}
            onBarIndexChange={onAudioBarIndexChange}
            onPatch={onPatch}
          />
          <AudioFunctionFields control={control} functions={functions} onPatch={onPatch} />
        </>
      ) : null}
      {control.type === 'globalTap' ? (
        <BeatTimingFields
          timing={control.tapTiming}
          onChange={tapTiming => {
            onPatch({ tapTiming });
          }}
        />
      ) : null}
      {control.type !== 'frame' ? (
        <VirtualConsoleMidiFields projectPublicId={projectPublicId} control={control} onPatch={onPatch} />
      ) : null}
      <Button color="red" variant="light" onClick={onDelete}>
        {t({ id: 'ProjectDetail.virtualConsole.deleteControl', defaultMessage: 'Delete control' })}
      </Button>
    </Stack>
  );
};

export default VirtualConsoleSidebar;
