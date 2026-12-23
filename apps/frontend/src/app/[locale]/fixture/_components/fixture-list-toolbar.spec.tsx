import {
  ExportFixturesDocument,
  GetFixtureVendorsDocument,
  GetFixturesDocument,
  ImportFixturesDocument,
} from '@/shared/types/graphql/graphql';
import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { CombinedGraphQLErrors } from '@apollo/client';
import { notifications } from '@mantine/notifications';
import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import FixtureListToolbar from './fixture-list-toolbar';

vi.mock('@mantine/notifications', () => ({
  notifications: { show: vi.fn() },
}));

vi.mock('@/lib/download-json-file', () => ({
  downloadJsonFile: vi.fn(),
}));

const exportDocument = {
  schemaVersion: 1,
  vendors: [],
  fixtures: [],
};

function fileInput(): HTMLInputElement {
  const input = window.document.querySelector('input[type="file"]');
  if (!(input instanceof HTMLInputElement)) {
    throw new Error('Expected a file input');
  }
  return input;
}

describe('FixtureListToolbar', () => {
  beforeEach(() => {
    vi.mocked(notifications.show).mockClear();
  });

  it('exports fixtures as JSON', async () => {
    const { downloadJsonFile } = await import('@/lib/download-json-file');
    const { user } = renderWithProviders(<FixtureListToolbar />, {
      apolloMocks: [
        {
          request: { query: ExportFixturesDocument },
          result: { data: { exportFixtures: exportDocument } },
        },
      ],
    });

    await user.click(screen.getByRole('button', { name: 'Export fixtures' }));

    await waitFor(() => {
      expect(downloadJsonFile).toHaveBeenCalledWith('fixtures.json', exportDocument);
    });
    expect(notifications.show).toHaveBeenCalledWith(
      expect.objectContaining({ color: 'green', title: 'Fixtures exported' }),
    );
  });

  it('GIVEN a mode with an assignment WHEN fixtures are exported THEN the file keeps the assignment publicId', async () => {
    const { downloadJsonFile } = await import('@/lib/download-json-file');
    const time = { createdAt: new Date(0), updatedAt: new Date(0) };
    const vendor = { publicId: 'vendor-1', name: 'Vendor', ...time };
    const assignment = {
      publicId: 'assignment-1',
      channelNumber: 1,
      channelDefinitionPublicId: 'definition-1',
      ...time,
    };
    const { user } = renderWithProviders(<FixtureListToolbar />, {
      apolloMocks: [
        {
          request: { query: ExportFixturesDocument },
          result: {
            data: {
              exportFixtures: {
                schemaVersion: 1,
                vendors: [vendor],
                fixtures: [
                  {
                    publicId: 'fixture-1',
                    name: 'Par',
                    weight: null,
                    width: null,
                    length: null,
                    height: null,
                    beamAngle: 25,
                    picturePath: null,
                    picture2dPath: null,
                    model3dPath: null,
                    ...time,
                    vendor,
                    channelDefinitions: [],
                    channelModes: [{ publicId: 'mode-1', name: '1ch', order: 0, ...time, assignments: [assignment] }],
                  },
                ],
              },
            },
          },
        },
      ],
    });

    await user.click(screen.getByRole('button', { name: 'Export fixtures' }));

    await waitFor(() => {
      expect(downloadJsonFile).toHaveBeenCalledWith(
        'fixtures.json',
        expect.objectContaining({
          fixtures: [
            expect.objectContaining({
              channelModes: [
                expect.objectContaining({ assignments: [expect.objectContaining({ publicId: 'assignment-1' })] }),
              ],
            }),
          ],
        }),
      );
    });
  });

  it('shows an error notification when export returns no data', async () => {
    const { user } = renderWithProviders(<FixtureListToolbar />, {
      apolloMocks: [
        {
          request: { query: ExportFixturesDocument },
          result: { data: null },
        },
      ],
    });

    await user.click(screen.getByRole('button', { name: 'Export fixtures' }));

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'red', message: 'Failed to export fixtures' }),
      );
    });
  });

  it('shows an error notification when export fails', async () => {
    const { user } = renderWithProviders(<FixtureListToolbar />, {
      apolloMocks: [
        {
          request: { query: ExportFixturesDocument },
          error: new Error('network'),
        },
      ],
    });

    await user.click(screen.getByRole('button', { name: 'Export fixtures' }));

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'red', message: 'Failed to export fixtures' }),
      );
    });
  });

  it('imports a JSON file and refetches fixtures', async () => {
    const importDocument = { schemaVersion: 1, fixtures: [] };
    const { user } = renderWithProviders(<FixtureListToolbar />, {
      apolloMocks: [
        {
          request: { query: ImportFixturesDocument, variables: { document: importDocument } },
          result: { data: { importFixtures: { importedCount: 0, fixtures: [] } } },
        },
        {
          request: { query: GetFixturesDocument },
          result: { data: { fixtures: [] } },
        },
        {
          request: { query: GetFixtureVendorsDocument },
          result: { data: { fixtureVendors: [] } },
        },
      ],
    });

    const file = new File([JSON.stringify(importDocument)], 'fixtures.json', { type: 'application/json' });
    await user.upload(fileInput(), file);

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'green', title: 'Fixtures imported', message: 'fixtures.json' }),
      );
    });
  });

  it('shows the GraphQL error message when import fails', async () => {
    const importDocument = { schemaVersion: 1, fixtures: [] };
    const { user } = renderWithProviders(<FixtureListToolbar />, {
      apolloMocks: [
        {
          request: { query: ImportFixturesDocument, variables: { document: importDocument } },
          error: new CombinedGraphQLErrors({
            errors: [{ message: 'Fixture vendor publicId missing for fixture "Test-001"' }],
          }),
        },
      ],
    });

    const file = new File([JSON.stringify(importDocument)], 'fixtures.json', { type: 'application/json' });
    await user.upload(fileInput(), file);

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({
          color: 'red',
          message: 'Fixture vendor publicId missing for fixture "Test-001"',
        }),
      );
    });
  });

  it('falls back when a GraphQL import error has no message', async () => {
    const importDocument = { schemaVersion: 1, fixtures: [] };
    const { user } = renderWithProviders(<FixtureListToolbar />, {
      apolloMocks: [
        {
          request: { query: ImportFixturesDocument, variables: { document: importDocument } },
          error: new CombinedGraphQLErrors({ errors: [{}] }),
        },
      ],
    });

    const file = new File([JSON.stringify(importDocument)], 'fixtures.json', { type: 'application/json' });
    await user.upload(fileInput(), file);

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'red', message: 'Failed to import fixtures' }),
      );
    });
  });

  it('shows an error notification when import fails with a generic error', async () => {
    const importDocument = { schemaVersion: 1, fixtures: [] };
    const { user } = renderWithProviders(<FixtureListToolbar />, {
      apolloMocks: [
        {
          request: { query: ImportFixturesDocument, variables: { document: importDocument } },
          error: new Error('network'),
        },
      ],
    });

    const file = new File([JSON.stringify(importDocument)], 'fixtures.json', { type: 'application/json' });
    await user.upload(fileInput(), file);

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'red', message: 'Failed to import fixtures' }),
      );
    });
  });

  it('shows an error notification when the selected file is not JSON', async () => {
    const { user } = renderWithProviders(<FixtureListToolbar />, { apolloMocks: [] });
    const file = new File(['not json'], 'fixtures.json', { type: 'application/json' });
    await user.upload(fileInput(), file);

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'red', message: 'Failed to import fixtures' }),
      );
    });
  });
});
