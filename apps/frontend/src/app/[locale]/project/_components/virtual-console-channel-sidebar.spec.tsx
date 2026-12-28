import { FixtureChannelPreset } from '@/shared/types/graphql/graphql';
import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createControl } from './virtual-console-document';
import VirtualConsoleChannelSidebar, { type VirtualConsoleAssignableFixture } from './virtual-console-channel-sidebar';

describe('virtual console channel sidebar', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('assigns and removes fixture channels', async () => {
    const control = createControl('slider', 0, 0);
    const onPatch = vi.fn();
    const fixtures: VirtualConsoleAssignableFixture[] = [
      {
        publicId: 'pf-b',
        startAddress: 20,
        fixture: { name: 'Wash', fixtureVendor: { name: 'Acme' } },
        channelMode: {
          name: '2ch',
          fixtureChannelAssignments: [
            {
              publicId: 'assign-dimmer',
              channelNumber: 1,
              fixtureChannelDefinition: {
                name: 'Dimmer',
                preset: FixtureChannelPreset.IntensityDimmer,
                fixtureChannelRanges: [],
              },
            },
          ],
        },
      },
      {
        publicId: 'pf-a',
        startAddress: 1,
        fixture: { name: 'Par', fixtureVendor: { name: 'Generic' } },
        channelMode: {
          name: '3ch',
          fixtureChannelAssignments: [
            {
              publicId: 'assign-red',
              channelNumber: 1,
              fixtureChannelDefinition: {
                name: 'Red',
                preset: FixtureChannelPreset.IntensityRed,
                fixtureChannelRanges: [],
              },
            },
          ],
        },
      },
    ];
    const { user } = renderWithProviders(
      <VirtualConsoleChannelSidebar
        control={{
          ...control,
          channelBindings: [
            { projectFixturePublicId: 'pf-missing', channelAssignmentPublicId: 'assign-missing' },
            { projectFixturePublicId: 'pf-a', channelAssignmentPublicId: 'assign-red' },
          ],
        }}
        fixtures={fixtures}
        onPatch={onPatch}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Clear assignments' }));
    expect(onPatch).toHaveBeenCalledWith({ channelBindings: undefined });
    onPatch.mockClear();

    const par = screen.getByRole('button', { name: 'Par [1] 1/1' });
    expect(screen.getByRole('button', { name: 'Wash [2] 0/1' })).toHaveAttribute('aria-expanded', 'false');
    expect(par).toHaveAttribute('aria-expanded', 'false');

    await user.click(par);
    expect(par).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('virtual-console-channel-icon-assign-red').querySelector('svg')).not.toBeNull();

    await user.click(screen.getByRole('checkbox', { name: '1 · Red' }));
    expect(onPatch).toHaveBeenCalledWith({
      channelBindings: [{ projectFixturePublicId: 'pf-missing', channelAssignmentPublicId: 'assign-missing' }],
    });

    onPatch.mockClear();
    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onPatch).toHaveBeenCalledWith({
      channelBindings: [{ projectFixturePublicId: 'pf-a', channelAssignmentPublicId: 'assign-red' }],
    });

    await user.click(par);
    expect(par).toHaveAttribute('aria-expanded', 'false');
  });

  it('GIVEN an audio bar in function mode WHEN a function is picked THEN only the function select is shown', async () => {
    const onPatch = vi.fn();
    const { user } = renderWithProviders(
      <VirtualConsoleChannelSidebar
        control={{ channelBindings: undefined }}
        fixedKind="function"
        fixtures={[]}
        functions={[{ publicId: 'fn-1', name: 'Chase' }]}
        onPatch={onPatch}
      />,
    );

    expect(screen.queryByRole('combobox', { name: 'Binding' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear assignments' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('combobox', { name: 'Function' }));
    await user.click(await screen.findByRole('option', { name: 'Chase', hidden: true }));

    expect(onPatch).toHaveBeenCalledWith({ functionPublicId: 'fn-1', channelBindings: undefined });
  });

  it('GIVEN an audio bar in function mode WHEN typing in the function select THEN only matching functions are listed', async () => {
    const onPatch = vi.fn();
    const { user } = renderWithProviders(
      <VirtualConsoleChannelSidebar
        control={{ functionPublicId: 'fn-1' }}
        fixedKind="function"
        fixtures={[]}
        functions={[
          { publicId: 'fn-1', name: 'Chase' },
          { publicId: 'fn-2', name: 'Strobe' },
        ]}
        onPatch={onPatch}
      />,
    );

    const select = screen.getByRole('combobox', { name: 'Function' });
    await user.clear(select);
    await user.type(select, 'stro');

    expect(screen.queryByRole('option', { name: 'Chase', hidden: true })).not.toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: 'Strobe', hidden: true }));
    expect(onPatch).toHaveBeenLastCalledWith({ functionPublicId: 'fn-2', channelBindings: undefined });
  });

  it('GIVEN an audio bar with a function WHEN the function is cleared THEN the binding is removed', async () => {
    const onPatch = vi.fn();
    const { user } = renderWithProviders(
      <VirtualConsoleChannelSidebar
        control={{ functionPublicId: 'fn-1' }}
        fixedKind="function"
        fixtures={[]}
        functions={[{ publicId: 'fn-1', name: 'Chase' }]}
        onPatch={onPatch}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Clear function' }));

    expect(onPatch).toHaveBeenCalledWith({ functionPublicId: undefined });
  });

  describe('button functions', () => {
    const functions = [
      { publicId: 'fn-1', name: 'Chase' },
      { publicId: 'fn-2', name: 'Strobe' },
    ];
    const renderButton = (functionPublicIds?: string[]) => {
      const onPatch = vi.fn();
      const { user } = renderWithProviders(
        <VirtualConsoleChannelSidebar
          control={{ type: 'button', functionPublicIds }}
          fixtures={[]}
          functions={functions}
          onPatch={onPatch}
        />,
      );
      return { onPatch, user };
    };

    it('GIVEN a button with a function WHEN another one is picked THEN both are bound', async () => {
      const { onPatch, user } = renderButton(['fn-1']);

      await user.click(screen.getByRole('combobox', { name: 'Functions' }));
      await user.click(await screen.findByRole('option', { name: 'Strobe', hidden: true }));

      expect(onPatch).toHaveBeenCalledWith({ functionPublicIds: ['fn-1', 'fn-2'] });
    });

    it('GIVEN a button with one function WHEN it is removed THEN the list is empty', async () => {
      const { onPatch, user } = renderButton(['fn-1']);

      await user.click(screen.getByRole('combobox', { name: 'Functions' }));
      await user.keyboard('{Backspace}');

      expect(onPatch).toHaveBeenCalledWith({ functionPublicIds: [] });
    });

    it('GIVEN a function pill WHEN removed with the mouse THEN the field has focus, so Delete cannot hit the control', async () => {
      const { onPatch, user } = renderButton(['fn-1', 'fn-2']);
      const pill = screen.getByText('Chase', { selector: '.mantine-Pill-label' }).parentElement;
      const remove = pill?.querySelector('button');
      if (!remove) throw new Error('pill has no remove button');

      await user.click(remove);

      expect(onPatch).toHaveBeenCalledWith({ functionPublicIds: ['fn-2'] });
      expect(screen.getByRole('combobox', { name: 'Functions' })).toHaveFocus();
    });

    it('GIVEN a button with an empty function list WHEN rendered THEN it still binds functions', () => {
      renderButton([]);

      expect(screen.getByRole('combobox', { name: 'Binding' })).toHaveValue('Function');
      expect(screen.getByRole('combobox', { name: 'Functions' })).toBeInTheDocument();
    });

    it('GIVEN a button WHEN the binding kind is switched THEN the other binding is removed', async () => {
      const { onPatch, user } = renderButton();

      await user.click(screen.getByRole('combobox', { name: 'Binding' }));
      await user.click(await screen.findByRole('option', { name: 'Function', hidden: true }));

      expect(onPatch).toHaveBeenCalledWith({ channelBindings: undefined, functionPublicIds: ['fn-1'] });
    });

    it('GIVEN a function button WHEN switched to channels THEN its functions are removed', async () => {
      const { onPatch, user } = renderButton(['fn-1', 'fn-2']);

      await user.click(screen.getByRole('combobox', { name: 'Binding' }));
      await user.click(await screen.findByRole('option', { name: 'Channels', hidden: true }));

      expect(onPatch).toHaveBeenCalledWith({ functionPublicIds: undefined });
    });
  });

  it.each([{ bound: undefined }, { bound: [] }])(
    'GIVEN a stop-all button with functions $bound WHEN one is picked THEN it is bound, and channels are not offered',
    async ({ bound }) => {
      const onPatch = vi.fn();
      const { user } = renderWithProviders(
        <VirtualConsoleChannelSidebar
          control={{ type: 'button', buttonMode: 'stopAll', functionPublicIds: bound }}
          fixtures={[]}
          functions={[{ publicId: 'fn-1', name: 'Gold' }]}
          onPatch={onPatch}
        />,
      );

      expect(screen.queryByRole('combobox', { name: 'Binding' })).not.toBeInTheDocument();
      expect(screen.queryByText('No patched fixtures')).not.toBeInTheDocument();
      await user.click(screen.getByRole('combobox', { name: 'Start after stopping' }));
      await user.click(await screen.findByRole('option', { name: 'Gold', hidden: true }));

      expect(onPatch).toHaveBeenCalledWith({ functionPublicIds: ['fn-1'] });
    },
  );

  it('GIVEN an audio bar in channels mode WHEN rendered THEN it lists channels without a binding kind', () => {
    renderWithProviders(
      <VirtualConsoleChannelSidebar control={{}} fixedKind="channels" fixtures={[]} onPatch={vi.fn()} />,
    );

    expect(screen.queryByRole('combobox', { name: 'Binding' })).not.toBeInTheDocument();
    expect(screen.getByText('No patched fixtures')).toBeInTheDocument();
  });
});
