'use client';

import { getDmxWebsocketClient } from '@/lib/dmx/dmx-socket-connector';
import { useDmxStore } from '@/lib/dmx/dmx-store';
import { useTranslation } from '@/lib/i18n/use-translation';
import { ActionIcon, Group } from '@mantine/core';
import type { ShowLightTrack } from './show-document';
import classes from './show-timeline.module.css';

type ShowTrackLabelProperties = {
  track: ShowLightTrack;
  selected: boolean;
  onSelect: () => void;
};

/** Name of a light track, which selects it, with its solo and mute buttons. */
const ShowTrackLabel = ({ track, selected, onSelect }: ShowTrackLabelProperties) => {
  const { t } = useTranslation();
  const solo = useDmxStore(state => state.showTracks.solo.includes(track.id));
  const muted = useDmxStore(state => state.showTracks.muted.includes(track.id));

  return (
    <div className={`${classes.label} ${classes.trackLabel} ${selected ? classes.labelSelected : ''}`}>
      <button type="button" className={classes.trackName} title={track.name} aria-pressed={selected} onClick={onSelect}>
        {track.name}
      </button>
      <Group gap={4}>
        <ActionIcon
          size={24}
          fz="xs"
          color="yellow"
          autoContrast
          variant={solo ? 'filled' : 'default'}
          aria-pressed={solo}
          aria-label={t({ id: 'ShowManager.soloTrack', defaultMessage: 'Solo {name}' }, { name: track.name })}
          onClick={() => {
            getDmxWebsocketClient()?.setShowTrack(track.id, { solo: !solo, muted });
          }}
        >
          S
        </ActionIcon>
        <ActionIcon
          size={24}
          fz="xs"
          color="red"
          variant={muted ? 'filled' : 'default'}
          aria-pressed={muted}
          aria-label={t({ id: 'ShowManager.muteTrack', defaultMessage: 'Mute {name}' }, { name: track.name })}
          onClick={() => {
            getDmxWebsocketClient()?.setShowTrack(track.id, { solo, muted: !muted });
          }}
        >
          M
        </ActionIcon>
      </Group>
    </div>
  );
};

export default ShowTrackLabel;
