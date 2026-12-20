'use client';

import { useDmxStore } from '@/lib/dmx/dmx-store';
import { useTranslation } from '@/lib/i18n/use-translation';
import { GetShowsDocument } from '@/shared/types/graphql/graphql';
import { skipToken, useQuery } from '@apollo/client/react';
import { Badge, Group, Stack, Text } from '@mantine/core';
import { useParams } from 'next/navigation';
import { audibleTrackIds } from '../show-manager/show-document';
import ShowTransport from '../show-manager/show-transport';
import { controlFontStyle } from '../virtual-console-fonts';
import type { VirtualConsoleControlProperties } from './virtual-console-control-properties';

/** An audio-player style transport for one show; it plays on the backend, so every open console follows it. */
const ShowControl = ({ control, mode, selected = false }: Omit<VirtualConsoleControlProperties, 'onPlayValue'>) => {
  const { t } = useTranslation();
  const { publicId: projectPublicId } = useParams<{ publicId?: string }>();
  const { data } = useQuery(
    GetShowsDocument,
    projectPublicId && control.showPublicId ? { variables: { projectPublicId } } : skipToken,
  );
  const show = data?.shows.find(candidate => candidate.publicId === control.showPublicId);
  const showTracks = useDmxStore(state => state.showTracks);
  const lightTracks = show?.lightTracks ?? [];
  const silentCount = lightTracks.length - audibleTrackIds(lightTracks, showTracks).size;

  return (
    <Stack
      gap={4}
      p="xs"
      h="100%"
      style={{
        backgroundColor: control.backgroundColor,
        color: control.foregroundColor,
        borderRadius: 4,
        // Lets the transport size itself from the control's height.
        containerType: 'size',
        outline: selected ? '2px solid var(--mantine-color-yellow-filled)' : undefined,
        // Edit mode moves and resizes the control; its buttons must not catch the pointer.
        pointerEvents: mode === 'edit' ? 'none' : undefined,
        ...controlFontStyle(control),
      }}
      data-testid="virtual-console-show"
    >
      <Group gap="xs" wrap="nowrap">
        <Text inherit truncate>
          {show?.name}
        </Text>
        {silentCount > 0 ? (
          <Badge color="yellow" autoContrast tt="none" miw={0}>
            {t(
              {
                id: 'ProjectDetail.virtualConsole.mutedTracks',
                defaultMessage: '{count} of {total} light tracks muted',
              },
              { count: silentCount, total: lightTracks.length },
            )}
          </Badge>
        ) : null}
      </Group>
      {control.showPublicId ? (
        <ShowTransport
          showPublicId={control.showPublicId}
          durationMs={show?.durationMs ?? 0}
          cues={show?.cues}
          layout="console"
        />
      ) : (
        <Text size="xs" c="dimmed">
          {t({ id: 'ProjectDetail.virtualConsole.noShow', defaultMessage: 'No show selected' })}
        </Text>
      )}
    </Stack>
  );
};

export default ShowControl;
