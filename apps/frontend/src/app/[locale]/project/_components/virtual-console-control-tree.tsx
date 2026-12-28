'use client';

import AudioTriggersControl from '@/app/[locale]/project/_components/virtual-console-controls/audio-triggers-control';
import ButtonControl from '@/app/[locale]/project/_components/virtual-console-controls/button-control';
import FrameControl from '@/app/[locale]/project/_components/virtual-console-controls/frame-control';
import ResizeHandles from '@/app/[locale]/project/_components/virtual-console-controls/resize-handles';
import ShowControl from '@/app/[locale]/project/_components/virtual-console-controls/show-control';
import SliderControl from '@/app/[locale]/project/_components/virtual-console-controls/slider-control';
import type {
  VirtualConsoleControlMode,
  VirtualConsoleControlProperties,
} from '@/app/[locale]/project/_components/virtual-console-controls/virtual-console-control-properties';
import {
  findControl,
  type VirtualConsoleControl,
  type VirtualConsoleResizeHandle,
} from '@/app/[locale]/project/_components/virtual-console-document';
import { useDmxStore } from '@/lib/dmx/dmx-store';
import type { PointerEvent } from 'react';

type VirtualConsoleControlTreeProperties = {
  controls: VirtualConsoleControl[];
  mode: VirtualConsoleControlMode;
  selectedControlId: string | null;
  draggingControlId?: string | null;
  dropTargetControlId?: string | null;
  onSelectControl: (id: string) => void;
  onMovePointerDown: (controlId: string, event: PointerEvent<HTMLDivElement>) => void;
  onResizePointerDown: (
    controlId: string,
    handle: VirtualConsoleResizeHandle,
    event: PointerEvent<HTMLDivElement>,
  ) => void;
  onPlayValue?: (control: VirtualConsoleControl, value: number) => void;
};

/** Subscribes to its own value only: the backend sends all control values on every slider move. */
const LiveSliderControl = (properties: VirtualConsoleControlProperties) => {
  const value = useDmxStore(state => state.controlValues[properties.control.id]);
  return <SliderControl {...properties} value={value} />;
};

const VirtualConsoleControlTree = ({
  controls,
  mode,
  selectedControlId,
  draggingControlId = null,
  dropTargetControlId = null,
  onSelectControl,
  onMovePointerDown,
  onResizePointerDown,
  onPlayValue,
}: VirtualConsoleControlTreeProperties) => {
  return (
    <>
      {controls.map(control => {
        const selected = selectedControlId === control.id;
        const dragging = draggingControlId === control.id;
        const draggingInside = Boolean(draggingControlId && findControl(control.children ?? [], draggingControlId));
        const raised = dragging || draggingInside;
        return (
          <div
            key={control.id}
            data-testid={`virtual-console-control-${control.id}`}
            style={{
              height: control.height,
              left: control.x,
              overflow: 'visible',
              position: 'absolute',
              top: control.y,
              width: control.width,
              zIndex: raised ? 2 : selected ? 1 : undefined,
            }}
            onClick={event => {
              event.stopPropagation();
              if (mode === 'edit') {
                onSelectControl(control.id);
              }
            }}
            onPointerDown={event => {
              if (mode === 'edit') {
                onMovePointerDown(control.id, event);
              }
            }}
          >
            {control.type === 'frame' ? (
              <FrameControl
                control={control}
                dropTarget={dropTargetControlId === control.id}
                liftOverflow={draggingInside}
                mode={mode}
                selected={selected}
              >
                <VirtualConsoleControlTree
                  controls={control.children ?? []}
                  draggingControlId={draggingControlId}
                  dropTargetControlId={dropTargetControlId}
                  mode={mode}
                  selectedControlId={selectedControlId}
                  onSelectControl={onSelectControl}
                  onMovePointerDown={onMovePointerDown}
                  onPlayValue={onPlayValue}
                  onResizePointerDown={onResizePointerDown}
                />
              </FrameControl>
            ) : null}
            {control.type === 'slider' || control.type === 'globalFade' || control.type === 'masterDimmer' ? (
              <LiveSliderControl
                control={control}
                mode={mode}
                selected={selected}
                onPlayValue={value => {
                  onPlayValue?.(control, value);
                }}
              />
            ) : null}
            {control.type === 'button' || control.type === 'globalTap' ? (
              <ButtonControl
                control={control}
                mode={mode}
                selected={selected}
                onPlayValue={value => {
                  onPlayValue?.(control, value);
                }}
              />
            ) : null}
            {control.type === 'audioTriggers' ? (
              <AudioTriggersControl
                control={control}
                mode={mode}
                selected={selected}
                onPlayValue={value => {
                  onPlayValue?.(control, value);
                }}
              />
            ) : null}
            {control.type === 'show' ? (
              <ShowControl
                control={control}
                mode={mode}
                selected={selected}
                onPlayValue={value => {
                  onPlayValue?.(control, value);
                }}
              />
            ) : null}
            {mode === 'edit' && selected ? (
              <ResizeHandles
                onResizePointerDown={(handle, event) => {
                  onSelectControl(control.id);
                  onResizePointerDown(control.id, handle, event);
                }}
              />
            ) : null}
          </div>
        );
      })}
    </>
  );
};

export default VirtualConsoleControlTree;
