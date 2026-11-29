import { GetProjectsDocument, ImportProjectsDocument } from '@/shared/types/graphql/graphql';
import { renderWithProviders } from '@/testhelpers/render-with-providers';
import { CombinedGraphQLErrors } from '@apollo/client';
import { notifications } from '@mantine/notifications';
import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProjectListToolbar from './project-list-toolbar';

vi.mock('@mantine/notifications', () => ({
  notifications: { show: vi.fn() },
}));

function fileInput(): HTMLInputElement {
  const input = window.document.querySelector('input[type="file"]');
  if (!(input instanceof HTMLInputElement)) {
    throw new Error('Expected a file input');
  }
  return input;
}

describe('ProjectListToolbar', () => {
  beforeEach(() => {
    vi.mocked(notifications.show).mockClear();
  });

  it('GIVEN the toolbar WHEN rendered THEN Export downloads the zip bundle from the backend', () => {
    renderWithProviders(<ProjectListToolbar />, { apolloMocks: [] });

    const link = screen.getByRole('link', { name: 'Export projects' });

    expect(link.getAttribute('href')).toMatch(/\/projects\/export\.zip$/);
  });

  it('GIVEN a zip bundle WHEN imported THEN it is uploaded and the import is confirmed', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 201 }));
    vi.stubGlobal('fetch', fetchMock);
    const { user } = renderWithProviders(<ProjectListToolbar />, { apolloMocks: [] });

    await user.upload(fileInput(), new File(['zip'], 'projects.zip', { type: 'application/zip' }));

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'green', title: 'Projects imported', message: 'projects.zip' }),
      );
    });
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toMatch(/\/projects\/import\.zip$/);
    expect(init?.method).toBe('POST');
    vi.unstubAllGlobals();
  });

  it('GIVEN a zip bundle the server refuses WHEN imported THEN its reason is shown', async () => {
    const refusal = JSON.stringify({ statusCode: 400, message: 'Unexpected file notes.txt in project bundle' });
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(new Response(refusal, { status: 400 })));
    const { user } = renderWithProviders(<ProjectListToolbar />, { apolloMocks: [] });

    await user.upload(fileInput(), new File(['zip'], 'projects.zip', { type: 'application/zip' }));

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'red', message: 'Unexpected file notes.txt in project bundle' }),
      );
    });
    vi.unstubAllGlobals();
  });

  it('GIVEN a zip bundle refused without a readable reason WHEN imported THEN the generic error is shown', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(new Response('oops', { status: 500 })));
    const { user } = renderWithProviders(<ProjectListToolbar />, { apolloMocks: [] });

    await user.upload(fileInput(), new File(['zip'], 'projects.zip', { type: 'application/zip' }));

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'red', message: 'Failed to import projects' }),
      );
    });
    vi.unstubAllGlobals();
  });

  it('imports a JSON file and refetches projects', async () => {
    const importDocument = { schemaVersion: 1, projects: [] };
    const { user } = renderWithProviders(<ProjectListToolbar />, {
      apolloMocks: [
        {
          request: { query: ImportProjectsDocument, variables: { document: importDocument } },
          result: { data: { importProjects: { importedCount: 0, projects: [] } } },
        },
        {
          request: { query: GetProjectsDocument },
          result: { data: { projects: [] } },
        },
      ],
    });

    const file = new File([JSON.stringify(importDocument)], 'projects.json', { type: 'application/json' });
    await user.upload(fileInput(), file);

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'green', title: 'Projects imported', message: 'projects.json' }),
      );
    });
  });

  it('shows the GraphQL error message when import fails', async () => {
    const importDocument = { schemaVersion: 1, projects: [] };
    const { user } = renderWithProviders(<ProjectListToolbar />, {
      apolloMocks: [
        {
          request: { query: ImportProjectsDocument, variables: { document: importDocument } },
          error: new CombinedGraphQLErrors({
            errors: [{ message: 'Scene object type publicId missing for project "Test-001"' }],
          }),
        },
      ],
    });

    const file = new File([JSON.stringify(importDocument)], 'projects.json', { type: 'application/json' });
    await user.upload(fileInput(), file);

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({
          color: 'red',
          message: 'Scene object type publicId missing for project "Test-001"',
        }),
      );
    });
  });

  it('shows an error notification when import fails with a generic error', async () => {
    const importDocument = { schemaVersion: 1, projects: [] };
    const { user } = renderWithProviders(<ProjectListToolbar />, {
      apolloMocks: [
        {
          request: { query: ImportProjectsDocument, variables: { document: importDocument } },
          error: new Error('network'),
        },
      ],
    });

    const file = new File([JSON.stringify(importDocument)], 'projects.json', { type: 'application/json' });
    await user.upload(fileInput(), file);

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'red', message: 'Failed to import projects' }),
      );
    });
  });

  it('falls back when a GraphQL import error has no message', async () => {
    const importDocument = { schemaVersion: 1, projects: [] };
    const { user } = renderWithProviders(<ProjectListToolbar />, {
      apolloMocks: [
        {
          request: { query: ImportProjectsDocument, variables: { document: importDocument } },
          error: new CombinedGraphQLErrors({ errors: [{}] }),
        },
      ],
    });

    const file = new File([JSON.stringify(importDocument)], 'projects.json', { type: 'application/json' });
    await user.upload(fileInput(), file);

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'red', message: 'Failed to import projects' }),
      );
    });
  });

  it('shows an error notification when the selected file is not JSON', async () => {
    const { user } = renderWithProviders(<ProjectListToolbar />, { apolloMocks: [] });
    const file = new File(['not json'], 'projects.json', { type: 'application/json' });
    await user.upload(fileInput(), file);

    await waitFor(() => {
      expect(notifications.show).toHaveBeenCalledWith(
        expect.objectContaining({ color: 'red', message: 'Failed to import projects' }),
      );
    });
  });
});
