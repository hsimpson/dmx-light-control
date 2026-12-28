'use client';

import { useDmxStore } from '@/lib/dmx/dmx-store';
import { useTranslation } from '@/lib/i18n/use-translation';
import { Tooltip } from '@mantine/core';
import { Fragment } from 'react';
import { controlFontStyle } from '../virtual-console-fonts';
import classes from './button-control.module.css';
import type { VirtualConsoleControlProperties } from './virtual-console-control-properties';

const AFTER_SLASH = /(?<=\/)/;

/** The tempo held by the backend, the same on every global tap. */
const TapBpm = () => {
  const { t } = useTranslation();
  const bpm = useDmxStore(state => state.tapBpm);

  return (
    <span className={classes.bpm} data-testid="virtual-console-tap-bpm">
      {bpm === null
        ? t({ id: 'ProjectDetail.virtualConsole.audio.bpmUnknown', defaultMessage: '– BPM' })
        : t({ id: 'ProjectDetail.virtualConsole.audio.bpm', defaultMessage: '{bpm} BPM' }, { bpm })}
    </span>
  );
};

type ButtonControlProperties = VirtualConsoleControlProperties & {
  /** Overrides the pressed look, which otherwise follows the control's own value. */
  pressed?: boolean;
};

/** Sends press (1) and release (0); flash/toggle and function start/stop run on the backend. */
const ButtonControl = ({ control, mode, selected = false, pressed, onPlayValue }: ButtonControlProperties) => {
  const valueOn = useDmxStore(state => (state.controlValues[control.id] ?? 0) > 0);
  const on = pressed ?? valueOn;
  const { t } = useTranslation();
  const play = mode === 'play';
  const tap = control.type === 'globalTap';
  const release = () => {
    if (play) {
      onPlayValue?.(0);
    }
  };

  return (
    <Tooltip
      disabled={!play || !tap}
      label={t({
        id: 'ProjectDetail.virtualConsole.globalTap.holdToClear',
        defaultMessage: 'Hold for 1 s to clear the tempo',
      })}
      openDelay={200}
      withArrow
    >
      <button
        className={`${classes.button}${play ? ` ${classes.play}` : ''}${selected ? ` ${classes.selected}` : ''}`}
        data-pressed={play && on ? 'true' : undefined}
        data-testid="virtual-console-button"
        style={{
          backgroundColor: control.backgroundColor,
          color: control.foregroundColor,
          ...controlFontStyle(control),
        }}
        type="button"
        disabled={mode === 'edit'}
        // A long touch opens the context menu, which would cancel the press.
        onContextMenu={event => {
          if (play) {
            event.preventDefault();
          }
        }}
        onPointerCancel={release}
        onPointerDown={event => {
          if (!play) {
            return;
          }
          if (typeof event.currentTarget.setPointerCapture === 'function') {
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          onPlayValue?.(1);
        }}
        onPointerUp={release}
      >
        <span className={classes.label}>
          {control.label.split(AFTER_SLASH).map((part, index) => (
            <Fragment key={`${index}-${part}`}>
              {index > 0 ? <wbr /> : null}
              {part}
            </Fragment>
          ))}
        </span>
        {tap ? <TapBpm /> : null}
      </button>
    </Tooltip>
  );
};

export default ButtonControl;
