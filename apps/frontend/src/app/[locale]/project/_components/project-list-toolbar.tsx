'use client';

import { importErrorMessage } from '@/lib/graphql/import-error-message';
import { graphqlApiOrigin } from '@/lib/graphql/graphql-api-origin';
import { ICON_SIZE } from '@/lib/constants';
import { globalMessages } from '@/lib/i18n/global-messages';
import { useTranslation } from '@/lib/i18n/use-translation';
import { GetProjectsDocument, ImportProjectsDocument, ImportProjectsInput } from '@/shared/types/graphql/graphql';
import { useApolloClient, useMutation } from '@apollo/client/react';
import { Button, FileButton, Group } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { DownloadSimpleIcon, UploadSimpleIcon } from '@phosphor-icons/react';
import { useState } from 'react';

const BUNDLE_PATH = '/projects';

/** The server refused the bundle; its message says why. */
class BundleImportError extends Error {}

/** The REST error body of a refused bundle; Nest sends `message` as text or a list. */
async function bundleErrorMessage(response: Response): Promise<string | undefined> {
  try {
    const body: unknown = await response.json();
    if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') {
      return body.message;
    }
  } catch {
    // Not JSON: fall back to the generic message.
  }
  return undefined;
}

const ProjectListToolbar = () => {
  const { t } = useTranslation();
  const client = useApolloClient();
  const [importProjects, { loading: importingJson }] = useMutation(ImportProjectsDocument);
  const [importingBundle, setImportingBundle] = useState(false);
  const importFailed = t({ id: 'ProjectList.importError', defaultMessage: 'Failed to import projects' });

  const importBundle = async (file: File) => {
    setImportingBundle(true);
    try {
      const body = new FormData();
      body.append('file', file);
      const response = await fetch(`${graphqlApiOrigin()}${BUNDLE_PATH}/import.zip`, { method: 'POST', body });
      if (!response.ok) {
        throw new BundleImportError((await bundleErrorMessage(response)) ?? importFailed);
      }
      await client.refetchQueries({ include: [GetProjectsDocument] });
    } finally {
      setImportingBundle(false);
    }
  };

  // Older exports are plain JSON without show audio; they still import through GraphQL.
  const importJson = async (file: File) => {
    const document = JSON.parse(await file.text()) as ImportProjectsInput;
    await importProjects({
      variables: { document },
      refetchQueries: [{ query: GetProjectsDocument }],
    });
  };

  const handleImport = async (file: File | null) => {
    if (!file) {
      return;
    }

    try {
      await (file.name.toLowerCase().endsWith('.zip') ? importBundle(file) : importJson(file));
      notifications.show({
        color: 'green',
        title: t({ id: 'ProjectList.imported', defaultMessage: 'Projects imported' }),
        message: file.name,
      });
    } catch (error) {
      notifications.show({
        color: 'red',
        title: t(globalMessages.error),
        message: error instanceof BundleImportError ? error.message : importErrorMessage(error, importFailed),
      });
    }
  };

  return (
    <Group gap="sm">
      <FileButton accept="application/zip,.zip,application/json,.json" onChange={file => void handleImport(file)}>
        {props => (
          <Button
            {...props}
            variant="default"
            loading={importingJson || importingBundle}
            rightSection={<UploadSimpleIcon size={ICON_SIZE} weight="duotone" />}
          >
            {t({ id: 'ProjectList.import', defaultMessage: 'Import projects' })}
          </Button>
        )}
      </FileButton>
      {/* The browser streams the zip to disk; it can hold hours of show audio. */}
      <Button
        component="a"
        href={`${graphqlApiOrigin()}${BUNDLE_PATH}/export.zip`}
        download="projects.zip"
        variant="default"
        rightSection={<DownloadSimpleIcon size={ICON_SIZE} weight="duotone" />}
      >
        {t({ id: 'ProjectList.export', defaultMessage: 'Export projects' })}
      </Button>
    </Group>
  );
};

export default ProjectListToolbar;
