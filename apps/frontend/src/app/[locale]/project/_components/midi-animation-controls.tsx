'use client';

import { getDmxWebsocketClient } from '@/lib/dmx/dmx-socket-connector';
import { useDmxStore } from '@/lib/dmx/dmx-store';
import { useTranslation } from '@/lib/i18n/use-translation';
import {
  GetProjectIoDevicesDocument,
  UpdateProjectMidiAnimationsDocument,
  type MidiAnimationFieldsFragment,
  type MidiAnimationInput,
} from '@/shared/types/graphql/graphql';
import { useMutation } from '@apollo/client/react';
import { Button, Group, JsonInput, Modal, Select, Stack } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { PencilSimpleIcon, PlayIcon, StopIcon } from '@phosphor-icons/react';
import { useState } from 'react';

type MidiAnimationControlsProperties = {
  projectPublicId: string;
  animations: MidiAnimationFieldsFragment[];
};

const toJson = (animations: MidiAnimationFieldsFragment[]) =>
  JSON.stringify(animations, (key, value: unknown) => (key === '__typename' ? undefined : value), 2);

// Only the outer shape is checked here; the backend validates every field.
const isAnimationList = (value: unknown): value is MidiAnimationInput[] =>
  Array.isArray(value) &&
  value.every(item => typeof item === 'object' && item !== null && typeof Reflect.get(item, 'name') === 'string');

const parseAnimations = (text: string): MidiAnimationInput[] | undefined => {
  try {
    const parsed: unknown = JSON.parse(text);
    return isAnimationList(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
};

const MidiAnimationControls = ({ projectPublicId, animations }: MidiAnimationControlsProperties) => {
  const { t } = useTranslation();
  const playing = useDmxStore(state => state.midiAnimation);
  const [picked, setPicked] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [updateAnimations, { loading: saving }] = useMutation(UpdateProjectMidiAnimationsDocument);

  const names = animations.map(animation => animation.name);
  const selected = picked !== null && names.includes(picked) ? picked : (names[0] ?? null);

  const openEditor = () => {
    setDraft(toJson(animations));
    setInvalid(false);
    setEditing(true);
  };

  const save = async () => {
    const midiAnimations = parseAnimations(draft);
    if (!midiAnimations) {
      setInvalid(true);
      return;
    }
    try {
      await updateAnimations({
        variables: { input: { publicId: projectPublicId, midiAnimations } },
        refetchQueries: [{ query: GetProjectIoDevicesDocument, variables: { publicId: projectPublicId } }],
      });
      setEditing(false);
    } catch (error) {
      notifications.show({
        color: 'red',
        message:
          error instanceof Error
            ? error.message
            : t({ id: 'ProjectDetail.io.animations.saveFailed', defaultMessage: 'Could not save the animations.' }),
      });
    }
  };

  return (
    <Group align="flex-end">
      <Select
        size="xs"
        data={names}
        value={selected}
        disabled={names.length === 0}
        label={t({ id: 'ProjectDetail.io.animations.select', defaultMessage: 'LED animation' })}
        placeholder={t({ id: 'ProjectDetail.io.animations.none', defaultMessage: 'No animations' })}
        onChange={setPicked}
      />
      {playing === null ? (
        <Button
          size="xs"
          leftSection={<PlayIcon weight="fill" />}
          disabled={selected === null}
          onClick={() => {
            if (selected !== null) getDmxWebsocketClient()?.startMidiAnimation(selected);
          }}
        >
          {t({ id: 'ProjectDetail.io.animations.start', defaultMessage: 'Start' })}
        </Button>
      ) : (
        <Button
          size="xs"
          color="red"
          leftSection={<StopIcon weight="fill" />}
          onClick={() => {
            getDmxWebsocketClient()?.stopMidiAnimation();
          }}
        >
          {t({ id: 'ProjectDetail.io.animations.stop', defaultMessage: 'Stop' })}
        </Button>
      )}
      <Button size="xs" variant="default" leftSection={<PencilSimpleIcon weight="duotone" />} onClick={openEditor}>
        {t({ id: 'ProjectDetail.io.animations.edit', defaultMessage: 'Edit animations' })}
      </Button>
      <Modal
        opened={editing}
        size="xl"
        title={t({ id: 'ProjectDetail.io.animations.title', defaultMessage: 'LED animations' })}
        onClose={() => {
          setEditing(false);
        }}
      >
        <Stack>
          <JsonInput
            autosize
            minRows={16}
            maxRows={30}
            formatOnBlur
            value={draft}
            aria-label={t({ id: 'ProjectDetail.io.animations.title', defaultMessage: 'LED animations' })}
            error={
              invalid
                ? t({
                    id: 'ProjectDetail.io.animations.invalidJson',
                    defaultMessage: 'Not a valid JSON list of animations',
                  })
                : undefined
            }
            onChange={value => {
              setDraft(value);
              setInvalid(false);
            }}
          />
          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={() => {
                setEditing(false);
              }}
            >
              {t({ id: 'ProjectDetail.io.animations.cancel', defaultMessage: 'Cancel' })}
            </Button>
            <Button loading={saving} onClick={() => void save()}>
              {t({ id: 'ProjectDetail.io.animations.save', defaultMessage: 'Save' })}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Group>
  );
};

export default MidiAnimationControls;
