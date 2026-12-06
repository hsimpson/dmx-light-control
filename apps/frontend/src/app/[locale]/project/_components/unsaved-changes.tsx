'use client';

import { useTranslation } from '@/lib/i18n/use-translation';
import { Button, Group, Modal, Stack, Text } from '@mantine/core';
import { useEffect } from 'react';

/** Asks the browser to confirm closing or reloading the tab while there are unsaved changes. */
export const useBeforeUnloadWarning = (dirty: boolean) => {
  useEffect(() => {
    if (!dirty) {
      return;
    }
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
    };
  }, [dirty]);
};

type UnsavedChangesModalProperties = {
  opened: boolean;
  onCancel: () => void;
  onLeave: () => void;
};

export const UnsavedChangesModal = ({ opened, onCancel, onLeave }: UnsavedChangesModalProperties) => {
  const { t } = useTranslation();
  return (
    <Modal
      opened={opened}
      title={t({ id: 'ProjectFunction.unsavedTitle', defaultMessage: 'Unsaved changes' })}
      onClose={onCancel}
    >
      <Stack>
        <Text>
          {t({
            id: 'ProjectFunction.unsavedMessage',
            defaultMessage: 'You have unsaved changes. Leave without saving?',
          })}
        </Text>
        <Group justify="flex-end">
          <Button variant="default" onClick={onCancel}>
            {t({ id: 'ProjectFunction.cancel', defaultMessage: 'Cancel' })}
          </Button>
          <Button color="red" onClick={onLeave}>
            {t({ id: 'ProjectFunction.leave', defaultMessage: 'Leave' })}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};
