import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { dmxStore, resetDmxStore } from '@/lib/dmx/dmx-store';
import { act, fireEvent, screen, within } from '@testing-library/react';
import { Profiler } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import VirtualConsoleControlTree from './virtual-console-control-tree';
import { createControl, VIRTUAL_CONSOLE_RESIZE_HANDLES } from './virtual-console-document';

const noop = () => undefined;

describe('VirtualConsoleControlTree', () => {
  afterEach(() => {
    resetDmxStore();
  });

  it('GIVEN many controls WHEN the backend reports a slider value THEN only that slider renders again', () => {
    const slider = { ...createControl('slider', 0, 0), id: 'slider-1', label: 'Dimmer' };
    const button = { ...createControl('button', 0, 0), id: 'btn-1', label: 'Go' };
    const onRender = vi.fn();
    const tree = (id: string, control: typeof slider) => (
      <Profiler id={id} onRender={onRender}>
        <VirtualConsoleControlTree
          controls={[control]}
          mode="play"
          selectedControlId={null}
          onMovePointerDown={noop}
          onResizePointerDown={noop}
          onSelectControl={noop}
        />
      </Profiler>
    );
    renderWithProviders(
      <>
        {tree('slider', slider)}
        {tree('button', button)}
      </>,
    );
    onRender.mockClear();

    act(() => {
      dmxStore.getState().setControlValues({ 'slider-1': 80 });
    });

    expect(screen.getByRole('slider', { name: 'Dimmer' })).toHaveAttribute('aria-valuenow', '80');
    expect(onRender.mock.calls.map(([id]: unknown[]) => id)).not.toContain('button');
  });

  it('shows eight resize handles on a selected control in edit mode', () => {
    const control = { ...createControl('button', 10, 10), id: 'btn-1', label: 'Go' };
    renderWithProviders(
      <VirtualConsoleControlTree
        controls={[control]}
        mode="edit"
        selectedControlId="btn-1"
        onMovePointerDown={noop}
        onResizePointerDown={noop}
        onSelectControl={vi.fn()}
      />,
    );

    for (const handle of VIRTUAL_CONSOLE_RESIZE_HANDLES) {
      expect(screen.getByTestId(`virtual-console-resize-${handle}`)).toBeInTheDocument();
    }
  });

  it('marks a frame as the drop target while parenting', () => {
    const frame = { ...createControl('frame', 0, 0), id: 'frame-1', label: 'Frame' };
    const other = { ...createControl('frame', 240, 0), id: 'frame-2', label: 'Other' };
    renderWithProviders(
      <VirtualConsoleControlTree
        controls={[frame, other]}
        dropTargetControlId="frame-1"
        mode="edit"
        selectedControlId={null}
        onMovePointerDown={noop}
        onResizePointerDown={noop}
        onSelectControl={vi.fn()}
      />,
    );

    const frames = screen.getAllByTestId('virtual-console-frame');
    expect(frames[0]).toHaveAttribute('data-drop-target', 'true');
    expect(frames[1]).not.toHaveAttribute('data-drop-target');
  });

  it('keeps a dragged control and its ancestor frames in front', () => {
    const nested = { ...createControl('button', 10, 10), id: 'btn-1', label: 'Go' };
    const frame = { ...createControl('frame', 0, 0), id: 'frame-1', label: 'Frame', children: [nested] };
    const other = { ...createControl('frame', 240, 0), id: 'frame-2', label: 'Other' };
    renderWithProviders(
      <VirtualConsoleControlTree
        controls={[frame, other]}
        draggingControlId="btn-1"
        mode="edit"
        selectedControlId="btn-1"
        onMovePointerDown={noop}
        onResizePointerDown={noop}
        onSelectControl={vi.fn()}
      />,
    );

    expect(screen.getByTestId('virtual-console-control-btn-1')).toHaveStyle({ zIndex: '2' });
    expect(
      within(screen.getByTestId('virtual-console-control-frame-1'))
        .getByTestId('virtual-console-frame-client')
        .contains(screen.getByTestId('virtual-console-control-btn-1')),
    ).toBe(true);
    expect(screen.getByTestId('virtual-console-control-frame-1')).toHaveStyle({ zIndex: '2' });
    expect(screen.getByTestId('virtual-console-control-frame-2')).not.toHaveStyle({ zIndex: '2' });
  });

  it('does not show resize handles in play mode', () => {
    const control = { ...createControl('button', 10, 10), id: 'btn-1', label: 'Go' };
    renderWithProviders(
      <VirtualConsoleControlTree
        controls={[control]}
        mode="play"
        selectedControlId="btn-1"
        onMovePointerDown={noop}
        onResizePointerDown={noop}
        onSelectControl={vi.fn()}
      />,
    );

    expect(screen.queryByTestId('virtual-console-resize-se')).not.toBeInTheDocument();
  });

  it('does not select or move controls in play mode', () => {
    const control = { ...createControl('button', 10, 10), id: 'btn-1', label: 'Go' };
    const onSelectControl = vi.fn();
    const onMovePointerDown = vi.fn();
    renderWithProviders(
      <VirtualConsoleControlTree
        controls={[control]}
        mode="play"
        selectedControlId="btn-1"
        onMovePointerDown={onMovePointerDown}
        onResizePointerDown={noop}
        onSelectControl={onSelectControl}
      />,
    );

    fireEvent.click(screen.getByTestId('virtual-console-control-btn-1'));
    fireEvent.pointerDown(screen.getByTestId('virtual-console-control-btn-1'));
    expect(onSelectControl).not.toHaveBeenCalled();
    expect(onMovePointerDown).not.toHaveBeenCalled();
  });

  it('renders nested frame children when children is omitted', () => {
    const frame = { ...createControl('frame', 0, 0), id: 'frame-1', label: 'Frame', children: undefined };
    renderWithProviders(
      <VirtualConsoleControlTree
        controls={[frame]}
        mode="edit"
        selectedControlId={null}
        onMovePointerDown={noop}
        onResizePointerDown={noop}
        onSelectControl={vi.fn()}
      />,
    );

    expect(screen.getByTestId('virtual-console-frame-client')).toBeInTheDocument();
  });
});
