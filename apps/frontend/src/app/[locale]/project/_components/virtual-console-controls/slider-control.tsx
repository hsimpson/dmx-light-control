'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { useTranslation } from '@/lib/i18n/use-translation';
import { formatFadeTime, globalFadeMs } from '../virtual-console-document';
import { controlFontStyle } from '../virtual-console-fonts';
import classes from './slider-control.module.css';
import type { VirtualConsoleControlProperties } from './virtual-console-control-properties';

const HANDLE_SIZE_PX = 24;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const valueFromPointer = (
  clientX: number,
  clientY: number,
  rect: DOMRect,
  isVertical: boolean,
  min: number,
  max: number,
) => {
  const ratio = isVertical
    ? 1 - (clientY - rect.top) / Math.max(rect.height, 1)
    : (clientX - rect.left) / Math.max(rect.width, 1);
  return clamp(Math.round(min + ratio * (max - min)), min, max);
};

const SliderControl = ({
  control,
  mode,
  selected = false,
  onPlayValue,
  value: controlledValue,
}: VirtualConsoleControlProperties & { value?: number }) => {
  const { t } = useTranslation();
  const orientation = control.orientation ?? 'vertical';
  const fade = control.type === 'globalFade';
  const master = control.type === 'masterDimmer';
  const percentage = control.valueType === 'percentage' || fade || master;
  const lowerLimit = control.lowerLimit ?? 0;
  const upperLimit = control.upperLimit ?? 255;
  const min = percentage ? 0 : lowerLimit;
  const max = percentage ? 100 : upperLimit;
  const [uncontrolledValue, setUncontrolledValue] = useState(master ? max : min);
  // While dragging, the handle follows the pointer: the controlled value only arrives after a backend round trip.
  const [dragValue, setDragValue] = useState<number | null>(null);
  const value = dragValue ?? controlledValue ?? uncontrolledValue;
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);
  const commitValue = useCallback(
    (next: number) => {
      valueRef.current = next;
      if (controlledValue === undefined) {
        setUncontrolledValue(next);
      }
      onPlayValue?.(next);
    },
    [controlledValue, onPlayValue],
  );
  const ratio = max === min ? 0 : (value - min) / (max - min);
  const isVertical = orientation === 'vertical';
  const fadeValue = () =>
    value === 0
      ? t({ id: 'ProjectDetail.virtualConsole.fadeOff', defaultMessage: 'Off' })
      : formatFadeTime(globalFadeMs(value, control.fadeMaxMs));
  const displayValue = fade ? fadeValue() : percentage ? `${value}%` : String(value);
  const handleSize = isVertical ? control.width / 2 : control.height / 2;
  const handleOffset = `clamp(0px, calc(${ratio} * (100% - ${HANDLE_SIZE_PX}px)), calc(100% - ${HANDLE_SIZE_PX}px))`;
  const fillColor = control.foregroundColor ?? '#4dabf7';
  const fontStyle = controlFontStyle(control);
  const draggingRef = useRef(false);

  const dragTo = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const next = valueFromPointer(event.clientX, event.clientY, rect, isVertical, min, max);
    if (draggingRef.current && next === valueRef.current) {
      return;
    }
    draggingRef.current = true;
    setDragValue(next);
    commitValue(next);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (mode !== 'play') {
      return;
    }
    event.preventDefault();
    if (typeof event.currentTarget.setPointerCapture === 'function') {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    dragTo(event);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) {
      dragTo(event);
    }
  };

  const endPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    setDragValue(null);
    if (typeof event.currentTarget.releasePointerCapture === 'function') {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (mode !== 'play') {
      return;
    }
    const delta =
      event.key === 'ArrowUp' || event.key === 'ArrowRight'
        ? 1
        : event.key === 'ArrowDown' || event.key === 'ArrowLeft'
          ? -1
          : 0;
    if (delta === 0) {
      return;
    }
    event.preventDefault();
    commitValue(clamp(valueRef.current + delta, min, max));
  };

  return (
    <div
      aria-label={mode === 'play' ? control.label : undefined}
      aria-orientation={mode === 'play' ? orientation : undefined}
      aria-valuemax={mode === 'play' ? max : undefined}
      aria-valuemin={mode === 'play' ? min : undefined}
      aria-valuenow={mode === 'play' ? value : undefined}
      className={`${classes.slider} ${isVertical ? classes.vertical : classes.horizontal}${mode === 'play' ? ` ${classes.play}` : ''}${selected ? ` ${classes.selected}` : ''}`}
      data-testid="virtual-console-slider"
      onKeyDown={onKeyDown}
      role={mode === 'play' ? 'slider' : undefined}
      style={{ backgroundColor: control.backgroundColor, color: fillColor, ...fontStyle }}
      tabIndex={mode === 'play' ? 0 : undefined}
    >
      {isVertical ? (
        <div className={classes.value} data-testid="virtual-console-slider-value" style={fontStyle}>
          {displayValue}
        </div>
      ) : (
        <div className={classes.label} data-testid="virtual-console-slider-label" style={fontStyle}>
          {control.label}
        </div>
      )}
      <div
        className={classes.rail}
        data-testid="virtual-console-slider-rail"
        onPointerCancel={endPointer}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
      >
        <div className={classes.groove}>
          <div
            className={classes.fill}
            data-testid="virtual-console-slider-fill"
            style={
              isVertical
                ? { backgroundColor: fillColor, height: `${ratio * 100}%` }
                : { backgroundColor: fillColor, width: `${ratio * 100}%` }
            }
          />
        </div>
        <div
          className={classes.handle}
          data-testid="virtual-console-slider-handle"
          style={
            isVertical
              ? {
                  backgroundColor: fillColor,
                  bottom: handleOffset,
                  height: HANDLE_SIZE_PX,
                  left: '50%',
                  marginLeft: -handleSize / 2,
                  width: handleSize,
                }
              : {
                  backgroundColor: fillColor,
                  height: handleSize,
                  left: handleOffset,
                  marginTop: -handleSize / 2,
                  top: '50%',
                  width: HANDLE_SIZE_PX,
                }
          }
        />
      </div>
      {isVertical ? (
        <div className={classes.label} data-testid="virtual-console-slider-label" style={fontStyle}>
          {control.label}
        </div>
      ) : (
        <div className={classes.value} data-testid="virtual-console-slider-value" style={fontStyle}>
          {displayValue}
        </div>
      )}
    </div>
  );
};

export default SliderControl;
