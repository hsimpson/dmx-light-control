'use client';

import { useDmxStore } from '@/lib/dmx/dmx-store';
import { useTranslation } from '@/lib/i18n/use-translation';
import { GetShowsDocument } from '@/shared/types/graphql/graphql';
import { useQuery } from '@apollo/client/react';
import { Badge, Group, Stack, Text } from '@mantine/core';
import { audibleTrackIds } from './show-manager/show-document';
import ShowTransport from './show-manager/show-transport';
import classes from './virtual-console-show-sheet.module.css';

type LoadedShowSheetProperties = {
  projectPublicId: string;
  showPublicId: string;
};

const LoadedShowSheet = ({ projectPublicId, showPublicId }: LoadedShowSheetProperties) => {
  const { t } = useTranslation();
  // The show may have been edited in another window since this one loaded the shows.
  const { data } = useQuery(GetShowsDocument, { variables: { projectPublicId }, fetchPolicy: 'cache-and-network' });
  const show = data?.shows.find(candidate => candidate.publicId === showPublicId);
  const showTracks = useDmxStore(state => state.showTracks);
  const lightTracks = show?.lightTracks ?? [];
  const silentCount = lightTracks.length - audibleTrackIds(lightTracks, showTracks).size;

  return (
    <Stack
      component="section"
      aria-label={show?.name}
      className={classes.sheet}
      data-testid="virtual-console-show-sheet"
    >
      <Group gap="xs" wrap="nowrap">
        <Text fw={600} truncate>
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
      <ShowTransport
        showPublicId={showPublicId}
        durationMs={show?.durationMs ?? 0}
        cues={show?.cues}
        layout="console"
      />
    </Stack>
  );
};

/** Docked below the console while any show plays or is paused, also one started elsewhere. */
const VirtualConsoleShowSheet = ({ projectPublicId }: { projectPublicId: string }) => {
  const showPublicId = useDmxStore(({ showPlayback }) =>
    showPlayback.status === 'stopped' ? null : showPlayback.showPublicId,
  );

  return showPublicId ? <LoadedShowSheet projectPublicId={projectPublicId} showPublicId={showPublicId} /> : null;
};

export default VirtualConsoleShowSheet;
