import { renderWithProviders } from '@/testhelpers/render-with-providers';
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
});
