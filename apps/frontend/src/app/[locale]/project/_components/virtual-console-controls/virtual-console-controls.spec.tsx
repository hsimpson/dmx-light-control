import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { dmxStore, resetDmxStore } from '@/lib/dmx/dmx-store';
import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createControl } from '../virtual-console-document';
import ButtonControl from './button-control';
import FrameControl from './frame-control';
import SliderControl from './slider-control';

const mockRailRect = (rail: HTMLElement, rect: Pick<DOMRect, 'top' | 'left' | 'width' | 'height'>) => {
  vi.spyOn(rail, 'getBoundingClientRect').mockReturnValue({
    x: rect.left,
    y: rect.top,
    top: rect.top,
    left: rect.left,
    bottom: rect.top + rect.height,
    right: rect.left + rect.width,
    width: rect.width,
    height: rect.height,
    toJSON: () => ({}),
  });
};

describe('virtual console controls', () => {
  afterEach(() => {
    resetDmxStore();
  });

  it('renders a frame label', () => {
    const control = { ...createControl('frame', 0, 0), label: 'Group' };
    renderWithProviders(<FrameControl control={control} mode="edit" />);
    expect(screen.getByTestId('virtual-console-frame-header')).toHaveTextContent('Group');
    expect(screen.getByTestId('virtual-console-frame-client')).toBeInTheDocument();
  });

  it.each(['edit', 'play'] as const)(
    'GIVEN a frame with its own border color WHEN shown in %s mode THEN solo overrides it with red until switched off',
    mode => {
      const control = { ...createControl('frame', 0, 0), borderWidth: 3, borderColor: '#00ff00' };
      const { rerender } = renderWithProviders(<FrameControl control={{ ...control, solo: true }} mode={mode} />);
      expect(screen.getByTestId('virtual-console-frame')).toHaveStyle({ border: '3px solid #ff0000' });

      rerender(<FrameControl control={{ ...control, solo: false }} mode={mode} />);
      expect(screen.getByTestId('virtual-console-frame')).toHaveStyle({ border: '3px solid #00ff00' });
    },
  );

  it('GIVEN a solo frame without a border width WHEN shown THEN it still has a red border', () => {
    const control = { ...createControl('frame', 0, 0), borderWidth: 0, solo: true };
    renderWithProviders(<FrameControl control={control} mode="play" />);
    expect(screen.getByTestId('virtual-console-frame')).toHaveStyle({ border: '1px solid #ff0000' });
  });

  it('GIVEN a frame with a hidden header WHEN shown THEN only its content area is there', () => {
    const control = { ...createControl('frame', 0, 0), label: 'Group', showHeader: false };
    renderWithProviders(<FrameControl control={control} mode="play" />);
    expect(screen.queryByText('Group')).not.toBeInTheDocument();
    expect(screen.getByTestId('virtual-console-frame-client')).toBeInTheDocument();
  });

  it('renders a button label and disables the button in edit mode', () => {
    const control = { ...createControl('button', 0, 0), label: 'Go' };
    renderWithProviders(<ButtonControl control={control} mode="edit" />);
    expect(screen.getByRole('button', { name: 'Go' })).toBeDisabled();
  });

  it.each(['edit', 'play'] as const)(
    'GIVEN a global tap in %s mode WHEN a tempo is held THEN it shows the BPM',
    mode => {
      renderWithProviders(<ButtonControl control={createControl('globalTap', 0, 0)} mode={mode} />);
      expect(screen.getByTestId('virtual-console-tap-bpm')).toHaveTextContent('– BPM');

      act(() => {
        dmxStore.getState().setTapBpm(128);
      });

      expect(screen.getByTestId('virtual-console-tap-bpm')).toHaveTextContent('128 BPM');
    },
  );

  it('GIVEN a global tap WHEN hovered in play mode THEN a tooltip explains how to clear the tempo', async () => {
    renderWithProviders(<ButtonControl control={createControl('globalTap', 0, 0)} mode="play" />);

    fireEvent.mouseEnter(screen.getByTestId('virtual-console-button'));

    expect(await screen.findByText('Hold for 1 s to clear the tempo')).toBeInTheDocument();
  });

  it('GIVEN a pressed button WHEN a long touch opens the context menu THEN it is suppressed, so the press goes on', () => {
    renderWithProviders(<ButtonControl control={createControl('globalTap', 0, 0)} mode="play" />);

    expect(fireEvent.contextMenu(screen.getByTestId('virtual-console-button'))).toBe(false);
  });

  it('GIVEN a plain button WHEN a tempo is held THEN it shows no BPM', () => {
    dmxStore.getState().setTapBpm(128);
    renderWithProviders(<ButtonControl control={createControl('button', 0, 0)} mode="play" />);
    expect(screen.queryByTestId('virtual-console-tap-bpm')).not.toBeInTheDocument();
  });

  it('GIVEN the backend control state WHEN it changes THEN the play-mode button shows it as pressed', () => {
    const control = { ...createControl('button', 0, 0), label: 'Go' };
    renderWithProviders(<ButtonControl control={control} mode="play" />);
    const button = screen.getByRole('button', { name: 'Go' });
    expect(button).not.toHaveAttribute('data-pressed');

    act(() => {
      dmxStore.getState().setControlValues({ [control.id]: 255 });
    });
    expect(button).toHaveAttribute('data-pressed', 'true');

    act(() => {
      dmxStore.getState().setControlValues({ [control.id]: 0 });
    });
    expect(button).not.toHaveAttribute('data-pressed');
  });

  it('shows the slider label, value and handle', () => {
    const control = { ...createControl('slider', 0, 0), label: 'Dimmer' };
    renderWithProviders(<SliderControl control={control} mode="edit" />);
    expect(screen.getByTestId('virtual-console-slider')).toHaveTextContent('Dimmer');
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('0');
    expect(screen.getByTestId('virtual-console-slider-handle')).toBeInTheDocument();
  });

  it('GIVEN a global fade WHEN shown THEN its position reads as a fade time, off at 0', () => {
    const control = createControl('globalFade', 0, 0);
    const { rerender } = renderWithProviders(<SliderControl control={control} mode="play" value={0} />);
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('Off');
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuemax', '100');

    rerender(<SliderControl control={control} mode="play" value={100} />);
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('5.0 s');

    rerender(<SliderControl control={{ ...control, fadeMaxMs: 2_000 }} mode="play" value={100} />);
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('2.0 s');
  });

  it('GIVEN a master dimmer WHEN shown THEN it is fully open until the backend reports a position', () => {
    const control = createControl('masterDimmer', 0, 0);
    const { rerender } = renderWithProviders(<SliderControl control={control} mode="play" />);
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('100%');

    rerender(<SliderControl control={control} mode="play" value={40} />);
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('40%');
  });

  it('GIVEN an open master dimmer WHEN arrow down is pressed THEN it closes by one percent', () => {
    const onPlayValue = vi.fn();
    const control = createControl('masterDimmer', 0, 0);
    renderWithProviders(<SliderControl control={control} mode="play" value={100} onPlayValue={onPlayValue} />);

    fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowDown' });

    expect(onPlayValue).toHaveBeenCalledWith(99);
  });

  it('applies the slider foreground color to the text, fill and handle', () => {
    const control = { ...createControl('slider', 0, 0), foregroundColor: '#ff00ff' };
    renderWithProviders(<SliderControl control={control} mode="edit" />);
    expect(screen.getByTestId('virtual-console-slider')).toHaveStyle({ color: '#ff00ff' });
    expect(screen.getByTestId('virtual-console-slider-fill')).toHaveStyle({ backgroundColor: '#ff00ff' });
    expect(screen.getByTestId('virtual-console-slider-handle')).toHaveStyle({ backgroundColor: '#ff00ff' });
  });

  it('applies font family, size and weight to buttons, frames and sliders', () => {
    const font = { fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 700 };
    renderWithProviders(
      <>
        <ButtonControl control={{ ...createControl('button', 0, 0), ...font, label: 'Go' }} mode="edit" />
        <FrameControl control={{ ...createControl('frame', 0, 0), ...font, label: 'Group' }} mode="edit" />
        <SliderControl control={{ ...createControl('slider', 0, 0), ...font, label: 'Dimmer' }} mode="edit" />
      </>,
    );
    expect(screen.getByTestId('virtual-console-button')).toHaveStyle({
      fontFamily: 'Georgia, serif',
      fontSize: '20px',
      fontWeight: '700',
    });
    expect(screen.getByTestId('virtual-console-frame-header')).toHaveStyle({
      fontFamily: 'Georgia, serif',
      fontSize: '20px',
      fontWeight: '700',
      height: '28px',
    });
    expect(screen.getByTestId('virtual-console-slider-label')).toHaveStyle({
      fontFamily: 'Georgia, serif',
      fontSize: '20px',
      fontWeight: '700',
    });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveStyle({
      fontFamily: 'Georgia, serif',
      fontSize: '20px',
      fontWeight: '700',
    });
  });

  it('shows percentage values with a percent sign', () => {
    const control = { ...createControl('slider', 0, 0), label: 'Master', valueType: 'percentage' as const };
    renderWithProviders(<SliderControl control={control} mode="edit" />);
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('0%');
  });

  it('follows a controlled play value from the caller', () => {
    const onPlayValue = vi.fn();
    const control = { ...createControl('slider', 0, 0), label: 'Dimmer' };
    const { rerender } = renderWithProviders(
      <SliderControl control={control} mode="play" value={80} onPlayValue={onPlayValue} />,
    );
    expect(screen.getByRole('slider', { name: 'Dimmer' })).toHaveAttribute('aria-valuenow', '80');
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Dimmer' }), { key: 'ArrowUp' });
    expect(onPlayValue).toHaveBeenCalledWith(81);
    expect(screen.getByRole('slider', { name: 'Dimmer' })).toHaveAttribute('aria-valuenow', '80');
    rerender(<SliderControl control={control} mode="play" value={81} onPlayValue={onPlayValue} />);
    expect(screen.getByRole('slider', { name: 'Dimmer' })).toHaveAttribute('aria-valuenow', '81');
  });

  it('exposes a range input in play mode for sliders', () => {
    const control = { ...createControl('slider', 0, 0), label: 'Dimmer' };
    renderWithProviders(<SliderControl control={control} mode="play" />);
    expect(screen.getByRole('slider', { name: 'Dimmer' })).toBeInTheDocument();
  });

  it('does not expose a range input in edit mode for sliders', () => {
    const control = { ...createControl('slider', 0, 0), label: 'Dimmer' };
    renderWithProviders(<SliderControl control={control} mode="edit" />);
    expect(screen.queryByRole('slider', { name: 'Dimmer' })).not.toBeInTheDocument();
  });

  it('maps vertical pointer position to the slider value in play mode', () => {
    const control = { ...createControl('slider', 0, 0), label: 'Dimmer' };
    renderWithProviders(<SliderControl control={control} mode="play" />);
    const rail = screen.getByTestId('virtual-console-slider-rail');
    mockRailRect(rail, { top: 0, left: 0, width: 40, height: 100 });

    fireEvent.pointerDown(rail, { clientX: 20, clientY: 0, pointerId: 1 });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('255');

    fireEvent.pointerMove(rail, { clientX: 20, clientY: 100, pointerId: 1 });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('0');

    fireEvent.pointerMove(rail, { clientX: 38, clientY: 50, pointerId: 1 });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('128');
  });

  it('maps horizontal pointer position to the slider value in play mode', () => {
    const control = { ...createControl('slider', 0, 0), label: 'Pan', orientation: 'horizontal' as const };
    renderWithProviders(<SliderControl control={control} mode="play" />);
    const rail = screen.getByTestId('virtual-console-slider-rail');
    mockRailRect(rail, { top: 0, left: 0, width: 100, height: 24 });

    fireEvent.pointerDown(rail, { clientX: 100, clientY: 12, pointerId: 1 });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('255');
  });

  it('sizes the handle to half the slider width when vertical and half the height when horizontal', () => {
    const { unmount } = renderWithProviders(
      <SliderControl control={{ ...createControl('slider', 0, 0), width: 56, height: 160 }} mode="edit" />,
    );
    expect(screen.getByTestId('virtual-console-slider-handle')).toHaveStyle({ height: '24px', width: '28px' });
    unmount();

    renderWithProviders(
      <SliderControl
        control={{
          ...createControl('slider', 0, 0),
          orientation: 'horizontal',
          width: 160,
          height: 40,
        }}
        mode="edit"
      />,
    );
    expect(screen.getByTestId('virtual-console-slider-handle')).toHaveStyle({ height: '20px', width: '24px' });
  });

  it('ignores pointer and keyboard input on sliders in edit mode', () => {
    const control = { ...createControl('slider', 0, 0), label: 'Dimmer' };
    renderWithProviders(<SliderControl control={control} mode="edit" selected />);
    const rail = screen.getByTestId('virtual-console-slider-rail');
    mockRailRect(rail, { top: 0, left: 0, width: 40, height: 100 });

    fireEvent.pointerDown(rail, { clientX: 20, clientY: 0, pointerId: 1 });
    fireEvent.keyDown(screen.getByTestId('virtual-console-slider'), { key: 'ArrowUp' });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('0');
  });

  it('clamps a play-mode slider to configured dmx limits', () => {
    const onPlayValue = vi.fn();
    const control = {
      ...createControl('slider', 0, 0),
      label: 'Dimmer',
      lowerLimit: 10,
      upperLimit: 20,
    };
    renderWithProviders(<SliderControl control={control} mode="play" onPlayValue={onPlayValue} />);
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('10');
    const slider = screen.getByRole('slider', { name: 'Dimmer' });
    fireEvent.keyDown(slider, { key: 'ArrowDown' });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('10');
    expect(onPlayValue).toHaveBeenLastCalledWith(10);
    fireEvent.keyDown(slider, { key: 'ArrowUp' });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('11');
    expect(onPlayValue).toHaveBeenLastCalledWith(11);

    const rail = screen.getByTestId('virtual-console-slider-rail');
    mockRailRect(rail, { top: 0, left: 0, width: 40, height: 100 });
    fireEvent.pointerDown(rail, { clientX: 20, clientY: 0, pointerId: 1 });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('20');
    expect(onPlayValue).toHaveBeenLastCalledWith(20);
  });

  it('keeps a percentage slider on 0-100 while limits apply to dmx output', () => {
    const onPlayValue = vi.fn();
    const control = {
      ...createControl('slider', 0, 0),
      label: 'Master',
      valueType: 'percentage' as const,
      lowerLimit: 10,
      upperLimit: 110,
    };
    renderWithProviders(<SliderControl control={control} mode="play" onPlayValue={onPlayValue} />);
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('0%');
    const rail = screen.getByTestId('virtual-console-slider-rail');
    mockRailRect(rail, { top: 0, left: 0, width: 40, height: 100 });
    fireEvent.pointerDown(rail, { clientX: 20, clientY: 0, pointerId: 1 });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('100%');
    expect(onPlayValue).toHaveBeenLastCalledWith(100);
  });

  it('GIVEN play mode WHEN a button is pressed, released or cancelled THEN it sends 1 then 0', () => {
    const onPlayValue = vi.fn();
    const control = { ...createControl('button', 0, 0), label: 'Go', buttonMode: 'toggle' as const };
    renderWithProviders(<ButtonControl control={control} mode="play" onPlayValue={onPlayValue} />);
    const button = screen.getByRole('button', { name: 'Go' });

    fireEvent.pointerDown(button, { pointerId: 1 });
    fireEvent.pointerUp(button, { pointerId: 1 });
    fireEvent.pointerDown(button, { pointerId: 1 });
    fireEvent.pointerCancel(button);

    expect(onPlayValue.mock.calls).toEqual([[1], [0], [1], [0]]);
  });

  it('GIVEN a function button WHEN the server reports it on THEN it shows as pressed, whichever functions run', () => {
    const bound = { ...createControl('button', 0, 0), label: 'Run', functionPublicIds: ['fn-1', 'fn-2'] };
    renderWithProviders(<ButtonControl control={bound} mode="play" />);

    act(() => {
      dmxStore.getState().setRunningFunctionIds(['fn-1']);
    });
    expect(screen.getByRole('button', { name: 'Run' })).not.toHaveAttribute('data-pressed');

    act(() => {
      dmxStore.getState().setControlValues({ [bound.id]: 255 });
    });
    expect(screen.getByRole('button', { name: 'Run' })).toHaveAttribute('data-pressed', 'true');
  });

  it('steps a play-mode slider with arrow keys and ignores other keys', () => {
    const control = { ...createControl('slider', 0, 0), label: 'Dimmer' };
    renderWithProviders(<SliderControl control={control} mode="play" />);
    const slider = screen.getByRole('slider', { name: 'Dimmer' });

    fireEvent.keyDown(slider, { key: 'ArrowUp' });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('1');
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('2');
    fireEvent.keyDown(slider, { key: 'ArrowDown' });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('1');
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('0');
    fireEvent.keyDown(slider, { key: 'a' });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('0');
  });

  it('does not move a play-mode slider until a pointer is captured', () => {
    const control = { ...createControl('slider', 0, 0), label: 'Dimmer' };
    renderWithProviders(<SliderControl control={control} mode="play" />);
    const rail = screen.getByTestId('virtual-console-slider-rail');
    mockRailRect(rail, { top: 0, left: 0, width: 40, height: 100 });

    fireEvent.pointerMove(rail, { clientX: 20, clientY: 0, pointerId: 1 });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('0');

    fireEvent.pointerDown(rail, { clientX: 20, clientY: 0, pointerId: 1 });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('255');
    fireEvent.pointerCancel(rail, { pointerId: 1 });
    expect(screen.getByTestId('virtual-console-slider-value')).toHaveTextContent('255');
  });

  it('GIVEN a backend that has not answered yet WHEN the slider is dragged THEN it follows the pointer and sends each value once', () => {
    const onPlayValue = vi.fn();
    const control = { ...createControl('slider', 0, 0), label: 'Dimmer' };
    const { rerender } = renderWithProviders(
      <SliderControl control={control} mode="play" value={0} onPlayValue={onPlayValue} />,
    );
    const rail = screen.getByTestId('virtual-console-slider-rail');
    mockRailRect(rail, { top: 0, left: 0, width: 40, height: 100 });

    fireEvent.pointerDown(rail, { clientX: 20, clientY: 50, pointerId: 1 });
    fireEvent.pointerMove(rail, { clientX: 20, clientY: 0, pointerId: 1 });
    fireEvent.pointerMove(rail, { clientX: 25, clientY: 0, pointerId: 1 });
    expect(onPlayValue.mock.calls).toEqual([[128], [255]]);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '255');

    rerender(<SliderControl control={control} mode="play" value={128} onPlayValue={onPlayValue} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '255');

    fireEvent.pointerUp(rail, { pointerId: 1 });
    rerender(<SliderControl control={control} mode="play" value={40} onPlayValue={onPlayValue} />);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '40');
  });

  it('GIVEN a cancelled drag WHEN the pointer moves on THEN the slider stays where it is', () => {
    const onPlayValue = vi.fn();
    const control = { ...createControl('slider', 0, 0), label: 'Dimmer' };
    renderWithProviders(<SliderControl control={control} mode="play" onPlayValue={onPlayValue} />);
    const rail = screen.getByTestId('virtual-console-slider-rail');
    mockRailRect(rail, { top: 0, left: 0, width: 40, height: 100 });

    fireEvent.pointerDown(rail, { clientX: 20, clientY: 0, pointerId: 1 });
    fireEvent.pointerCancel(rail, { pointerId: 1 });
    fireEvent.pointerMove(window, { clientX: 20, clientY: 100, pointerId: 1 });

    expect(onPlayValue.mock.calls).toEqual([[255]]);
  });

  it('does not press a button in edit mode', () => {
    const control = { ...createControl('button', 0, 0), label: 'Go' };
    renderWithProviders(<ButtonControl control={control} mode="edit" selected />);
    const button = screen.getByRole('button', { name: 'Go' });
    fireEvent.pointerDown(button, { pointerId: 1 });
    expect(button).not.toHaveAttribute('data-pressed');
  });

  it('reports play-mode slider and button values and stays quiet in edit mode', () => {
    const onSlider = vi.fn();
    const onButton = vi.fn();
    const slider = { ...createControl('slider', 0, 0), label: 'Dimmer' };
    const button = { ...createControl('button', 0, 0), label: 'Go' };
    const { unmount } = renderWithProviders(
      <>
        <SliderControl control={slider} mode="play" onPlayValue={onSlider} />
        <ButtonControl control={button} mode="play" onPlayValue={onButton} />
      </>,
    );
    const rail = screen.getByTestId('virtual-console-slider-rail');
    mockRailRect(rail, { top: 0, left: 0, width: 40, height: 100 });
    fireEvent.pointerDown(rail, { clientX: 20, clientY: 0, pointerId: 1 });
    expect(onSlider).toHaveBeenCalledWith(255);
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Dimmer' }), { key: 'ArrowDown' });
    expect(onSlider).toHaveBeenLastCalledWith(254);

    const playButton = screen.getByRole('button', { name: 'Go' });
    fireEvent.pointerDown(playButton, { pointerId: 1 });
    expect(onButton).toHaveBeenCalledWith(1);
    fireEvent.pointerUp(playButton, { pointerId: 1 });
    expect(onButton).toHaveBeenLastCalledWith(0);
    unmount();

    const onEdit = vi.fn();
    renderWithProviders(<SliderControl control={slider} mode="edit" onPlayValue={onEdit} />);
    const editRail = screen.getByTestId('virtual-console-slider-rail');
    mockRailRect(editRail, { top: 0, left: 0, width: 40, height: 100 });
    fireEvent.pointerDown(editRail, { clientX: 20, clientY: 0, pointerId: 1 });
    expect(onEdit).not.toHaveBeenCalled();
  });

  it('GIVEN a label with a slash WHEN the button renders THEN the line may break after the slash and the name stays whole', () => {
    renderWithProviders(
      <ButtonControl control={{ ...createControl('button', 0, 0), label: 'Tuerkis/Weiss' }} mode="play" />,
    );

    const button = screen.getByRole('button', { name: 'Tuerkis/Weiss' });
    expect(button.querySelector('wbr')?.previousSibling).toHaveTextContent('Tuerkis/');
  });
});
