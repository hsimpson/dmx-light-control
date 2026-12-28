import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { fireEvent, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import {
  createControl,
  createDefaultVirtualConsoleDocument,
  type VirtualConsoleControl,
} from './virtual-console-document';
import VirtualConsoleSidebar from './virtual-console-sidebar';

describe('virtual console sidebar', () => {
  beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });
  it('applies a standard palette swatch to the selected control', async () => {
    const control = createControl('button', 0, 0);
    const document = createDefaultVirtualConsoleDocument();
    const onControlPatch = vi.fn();
    const { user } = renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={onControlPatch}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={control}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: control.id }}
      />,
      { apolloMocks: [] },
    );

    const background = screen.getByLabelText('Background');
    fireEvent.focus(background);
    const redSwatch = await screen.findByRole('button', { name: '#ff0000' });
    await user.click(redSwatch);
    expect(onControlPatch).toHaveBeenCalledWith({ backgroundColor: '#ff0000' });
  });

  it('GIVEN a show control WHEN selected THEN it has no label field', () => {
    const control = createControl('show', 0, 0);
    const document = createDefaultVirtualConsoleDocument();
    renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={vi.fn()}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={control}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: control.id }}
      />,
      { apolloMocks: [] },
    );

    expect(screen.queryByRole('textbox', { name: 'Label' })).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Font' })).toBeInTheDocument();
  });

  describe('Frame switches', () => {
    const renderSidebar = (control: VirtualConsoleControl) => {
      const document = createDefaultVirtualConsoleDocument();
      const onControlPatch = vi.fn();
      const { user } = renderWithProviders(
        <VirtualConsoleSidebar
          projectPublicId="proj-1"
          document={document}
          dirty={false}
          onCanvasSizeChange={vi.fn()}
          onControlPatch={onControlPatch}
          onDeleteControl={vi.fn()}
          onPageNameChange={vi.fn()}
          onSave={vi.fn()}
          onSelectCanvas={vi.fn()}
          saving={false}
          selectedControl={control}
          selectedPage={document.pages[0]}
          selection={{ kind: 'control', controlId: control.id }}
        />,
        { apolloMocks: [] },
      );
      return { user, onControlPatch };
    };

    it.each([
      { state: 'a frame', solo: undefined, patched: true },
      { state: 'a solo frame', solo: true, patched: false },
    ])('GIVEN $state WHEN Solo is clicked THEN solo is patched to $patched', async ({ solo, patched }) => {
      const { user, onControlPatch } = renderSidebar({ ...createControl('frame', 0, 0), solo });

      await user.click(screen.getByRole('switch', { name: /^Solo/ }));

      expect(onControlPatch).toHaveBeenCalledWith({ solo: patched });
    });

    it.each([
      { state: 'a frame', showHeader: undefined, patched: false },
      { state: 'a frame without title bar', showHeader: false, patched: true },
    ])(
      'GIVEN $state WHEN Show title bar is clicked THEN it is patched to $patched',
      async ({ showHeader, patched }) => {
        const { user, onControlPatch } = renderSidebar({ ...createControl('frame', 0, 0), showHeader });

        await user.click(screen.getByRole('switch', { name: 'Show title bar' }));

        expect(onControlPatch).toHaveBeenCalledWith({ showHeader: patched });
      },
    );

    it.each([true, false])('GIVEN a frame with solo %s WHEN selected THEN solo locks its border color', solo => {
      renderSidebar({ ...createControl('frame', 0, 0), solo });

      expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Border color' }).disabled).toBe(solo);
    });

    it('GIVEN a button WHEN selected THEN it has no Solo switch', () => {
      renderSidebar(createControl('button', 0, 0));

      expect(screen.queryByRole('switch', { name: /^Solo/ })).not.toBeInTheDocument();
    });
  });

  it('applies font family, size and weight from the font modal', async () => {
    const control = createControl('button', 0, 0);
    const document = createDefaultVirtualConsoleDocument();
    const onControlPatch = vi.fn();
    const { user } = renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={onControlPatch}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={control}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: control.id }}
      />,
      { apolloMocks: [] },
    );

    expect(screen.getByLabelText('Font')).toHaveValue('System UI · 16px · Semibold');

    await user.click(screen.getByLabelText('Font'));
    expect(await screen.findByTestId('virtual-console-font-preview')).toBeInTheDocument();
    await user.click(screen.getByTestId('virtual-console-font-apply'));
    expect(onControlPatch).toHaveBeenCalledWith({
      fontFamily: control.fontFamily,
      fontSize: control.fontSize,
      fontWeight: control.fontWeight,
    });
  });

  it('GIVEN a global tap WHEN From sequence is picked THEN its tap timing is dropped', async () => {
    const control = createControl('globalTap', 0, 0);
    const document = createDefaultVirtualConsoleDocument();
    const onControlPatch = vi.fn();
    const { user } = renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={onControlPatch}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={control}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: control.id }}
      />,
      { apolloMocks: [] },
    );

    expect(screen.getByRole('textbox', { name: 'Hold (%)' })).toHaveValue('40');
    await user.click(screen.getByRole('combobox', { name: 'Timing' }));
    await user.click(await screen.findByRole('option', { name: 'From sequence', hidden: true }));

    expect(onControlPatch).toHaveBeenLastCalledWith({ tapTiming: undefined });
  });

  it('GIVEN a global fade WHEN a maximum fade time is picked THEN it is patched in ms', async () => {
    const control = createControl('globalFade', 0, 0);
    const document = createDefaultVirtualConsoleDocument();
    const onControlPatch = vi.fn();
    const { user } = renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={onControlPatch}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={control}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: control.id }}
      />,
      { apolloMocks: [] },
    );

    const maximum = screen.getByRole('combobox', { name: 'Maximum fade time' });
    expect(maximum).toHaveValue('5 s');
    await user.click(maximum);
    await user.click(await screen.findByRole('option', { name: '30 s', hidden: true }));

    expect(onControlPatch).toHaveBeenLastCalledWith({ fadeMaxMs: 30_000 });
  });

  it.each([
    ['masterDimmer', 1],
    ['slider', 0],
  ] as const)('GIVEN a %s WHEN selected THEN it has %i master mode fields', (type, count) => {
    const control = createControl(type, 0, 0);
    const document = createDefaultVirtualConsoleDocument();
    renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={vi.fn()}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={control}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: control.id }}
      />,
      { apolloMocks: [] },
    );

    expect(screen.queryAllByRole('combobox', { name: 'Mode' })).toHaveLength(count);
  });

  it('GIVEN a master dimmer WHEN Submaster is picked THEN the mode is patched', async () => {
    const control = createControl('masterDimmer', 0, 0);
    const document = createDefaultVirtualConsoleDocument();
    const onControlPatch = vi.fn();
    const { user } = renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={onControlPatch}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={control}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: control.id }}
      />,
      { apolloMocks: [] },
    );

    const mode = screen.getByRole('combobox', { name: 'Mode' });
    expect(mode).toHaveValue('Grandmaster');
    await user.click(mode);
    await user.click(await screen.findByRole('option', { name: 'Submaster', hidden: true }));

    expect(onControlPatch).toHaveBeenLastCalledWith({ masterMode: 'submaster' });
  });

  describe('Stop all and Blackout', () => {
    const renderButton = (buttonMode: VirtualConsoleControl['buttonMode']) => {
      const control = { ...createControl('button', 0, 0), buttonMode };
      const document = createDefaultVirtualConsoleDocument();
      const onControlPatch = vi.fn();
      const { user } = renderWithProviders(
        <VirtualConsoleSidebar
          projectPublicId="proj-1"
          document={document}
          dirty={false}
          onCanvasSizeChange={vi.fn()}
          onControlPatch={onControlPatch}
          onDeleteControl={vi.fn()}
          onPageNameChange={vi.fn()}
          onSave={vi.fn()}
          onSelectCanvas={vi.fn()}
          saving={false}
          selectedControl={control}
          selectedPage={document.pages[0]}
          selection={{ kind: 'control', controlId: control.id }}
        />,
        { apolloMocks: [] },
      );
      return { user, onControlPatch };
    };

    it.each([
      { from: 'flash', option: 'Stop all', patch: { buttonMode: 'stopAll', channelBindings: undefined } },
      { from: 'stopAll', option: 'Toggle', patch: { buttonMode: 'toggle' } },
      {
        from: 'toggle',
        option: 'Blackout',
        patch: { buttonMode: 'blackout', channelBindings: undefined, functionPublicIds: undefined },
      },
    ] as const)(
      'GIVEN a $from button WHEN $option is picked THEN $patch is patched',
      async ({ from, option, patch }) => {
        const { user, onControlPatch } = renderButton(from);

        await user.click(screen.getByRole('combobox', { name: 'Button mode' }));
        await user.click(await screen.findByRole('option', { name: option, hidden: true }));

        expect(onControlPatch.mock.lastCall).toStrictEqual([patch]);
      },
    );

    it.each([
      { mode: 'stopAll', label: 'Stop all' },
      { mode: 'blackout', label: 'Blackout' },
    ] as const)('GIVEN a $label button WHEN selected THEN it has no upper limit', ({ mode, label }) => {
      renderButton(mode);

      expect(screen.getByRole('combobox', { name: 'Button mode' })).toHaveValue(label);
      expect(screen.queryByLabelText('Upper limit')).not.toBeInTheDocument();
    });
  });

  it('deletes the selected control from the sidebar', async () => {
    const control = createControl('button', 0, 0);
    const document = createDefaultVirtualConsoleDocument();
    const onDeleteControl = vi.fn();
    const { user } = renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={vi.fn()}
        onDeleteControl={onDeleteControl}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={control}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: control.id }}
      />,
      { apolloMocks: [] },
    );

    await user.click(screen.getByRole('button', { name: 'Delete control' }));
    expect(onDeleteControl).toHaveBeenCalledTimes(1);
  });

  it('reports snap changes from the default of 1 pixel', async () => {
    const document = createDefaultVirtualConsoleDocument();
    const onCanvasSizeChange = vi.fn();
    const { user } = renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={onCanvasSizeChange}
        onControlPatch={vi.fn()}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={undefined}
        selectedPage={document.pages[0]}
        selection={{ kind: 'canvas' }}
      />,
      { apolloMocks: [] },
    );

    expect(screen.getByLabelText('Snap')).toHaveValue('1');
    const snap = screen.getByLabelText('Snap');
    await user.clear(snap);
    await user.type(snap, '8');
    expect(onCanvasSizeChange).toHaveBeenCalledWith('snap', 8);
  });

  it('pops the console out and reports canvas width changes', async () => {
    const document = createDefaultVirtualConsoleDocument();
    const onPopOut = vi.fn();
    const onCanvasSizeChange = vi.fn();
    const { user } = renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={onCanvasSizeChange}
        onControlPatch={vi.fn()}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onPopOut={onPopOut}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={undefined}
        selectedPage={document.pages[0]}
        selection={{ kind: 'canvas' }}
      />,
      { apolloMocks: [] },
    );

    await user.click(screen.getByRole('button', { name: 'Pop out' }));
    expect(onPopOut).toHaveBeenCalledTimes(1);

    const width = screen.getByLabelText('Width');
    await user.clear(width);
    await user.type(width, '800');
    expect(onCanvasSizeChange).toHaveBeenCalledWith('width', 800);
  });

  it('renames the selected page', async () => {
    const document = createDefaultVirtualConsoleDocument();
    const page = document.pages[0];
    expect(page).toBeDefined();
    if (!page) {
      return;
    }
    const onPageNameChange = vi.fn();
    const { user } = renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={vi.fn()}
        onDeleteControl={vi.fn()}
        onPageNameChange={onPageNameChange}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={undefined}
        selectedPage={page}
        selection={{ kind: 'page', pageId: page.id }}
      />,
      { apolloMocks: [] },
    );

    const name = screen.getByLabelText('Page name');
    await user.clear(name);
    await user.type(name, 'Intro');
    expect(onPageNameChange).toHaveBeenCalled();
  });

  it('patches frame, slider and button specific fields', async () => {
    const document = createDefaultVirtualConsoleDocument();
    const onControlPatch = vi.fn();
    const frame = createControl('frame', 0, 0);
    const { user, rerender } = renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={onControlPatch}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={frame}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: frame.id }}
      />,
      { apolloMocks: [] },
    );

    await user.type(screen.getByLabelText('X'), '4');
    expect(onControlPatch).toHaveBeenCalled();

    const slider = {
      ...createControl('slider', 0, 0),
      orientation: undefined,
      valueType: undefined,
      lowerLimit: undefined,
      upperLimit: undefined,
    };
    rerender(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={onControlPatch}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={slider}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: slider.id }}
      />,
      { apolloMocks: [] },
    );

    await user.click(screen.getByRole('combobox', { name: 'Orientation' }));
    await user.click(await screen.findByText('Horizontal'));
    expect(onControlPatch).toHaveBeenCalledWith({ orientation: 'horizontal' });
    await user.click(screen.getByRole('combobox', { name: 'Value type' }));
    await user.click(await screen.findByText('Percentage'));
    expect(onControlPatch).toHaveBeenCalledWith({ valueType: 'percentage' });

    const frameAgain = createControl('frame', 0, 0);
    rerender(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={onControlPatch}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={frameAgain}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: frameAgain.id }}
      />,
      { apolloMocks: [] },
    );
    expect(screen.queryByLabelText('Lower limit')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Upper limit')).not.toBeInTheDocument();

    rerender(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={onControlPatch}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={slider}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: slider.id }}
      />,
      { apolloMocks: [] },
    );
    const lowerLimit = screen.getByLabelText('Lower limit');
    const upperLimit = screen.getByLabelText('Upper limit');
    expect(lowerLimit).toHaveValue('0');
    expect(upperLimit).toHaveValue('255');
    await user.clear(lowerLimit);
    await user.type(lowerLimit, '12');
    expect(onControlPatch).toHaveBeenCalledWith({ lowerLimit: 12 });
    await user.clear(upperLimit);
    await user.type(upperLimit, '200');
    expect(onControlPatch).toHaveBeenCalledWith({ upperLimit: 200 });

    const button = { ...createControl('button', 0, 0), upperLimit: undefined };
    rerender(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={onControlPatch}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={button}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: button.id }}
      />,
      { apolloMocks: [] },
    );
    expect(screen.queryByLabelText('Lower limit')).not.toBeInTheDocument();
    const buttonUpper = screen.getByLabelText('Upper limit');
    expect(buttonUpper).toHaveValue('255');
    await user.clear(buttonUpper);
    await user.type(buttonUpper, '180');
    expect(onControlPatch).toHaveBeenCalledWith({ upperLimit: 180 });
  });

  it('shows a custom font family when the value is not in the catalog', () => {
    const document = createDefaultVirtualConsoleDocument();
    const control = {
      ...createControl('button', 0, 0),
      fontFamily: '"Comic Sans MS", cursive',
      fontSize: undefined,
      fontWeight: undefined,
    };
    renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={vi.fn()}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={control}
        selectedPage={document.pages[0]}
        selection={{ kind: 'control', controlId: control.id }}
      />,
      { apolloMocks: [] },
    );

    expect(screen.getByLabelText('Font')).toHaveValue('"Comic Sans MS", cursive · 16px · Default');
  });

  it('starts a palette drag with the control type', () => {
    const document = createDefaultVirtualConsoleDocument();
    renderWithProviders(
      <VirtualConsoleSidebar
        projectPublicId="proj-1"
        document={document}
        dirty={false}
        onCanvasSizeChange={vi.fn()}
        onControlPatch={vi.fn()}
        onDeleteControl={vi.fn()}
        onPageNameChange={vi.fn()}
        onSave={vi.fn()}
        onSelectCanvas={vi.fn()}
        saving={false}
        selectedControl={undefined}
        selectedPage={document.pages[0]}
        selection={{ kind: 'canvas' }}
      />,
      { apolloMocks: [] },
    );

    const dataTransfer = {
      setData: vi.fn(),
      effectAllowed: 'none',
    };
    fireEvent.dragStart(screen.getByText('Button'), { dataTransfer });
    expect(dataTransfer.setData).toHaveBeenCalledWith('application/x-virtual-console-control', 'button');
    expect(dataTransfer.effectAllowed).toBe('copy');
  });
});
