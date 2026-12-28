'use client';

import { useDmxStore } from '@/lib/dmx/dmx-store';
import { useTranslation } from '@/lib/i18n/use-translation';
import { GetShowsDocument } from '@/shared/types/graphql/graphql';
import { skipToken, useQuery } from '@apollo/client/react';
import { useParams } from 'next/navigation';
import ButtonControl from './button-control';
import type { VirtualConsoleControlProperties } from './virtual-console-control-properties';

/** A toggle for one show: the backend starts or stops it on a press, so MIDI pads and every open console agree. */
const ShowControl = ({ control, ...properties }: VirtualConsoleControlProperties) => {
  const { t } = useTranslation();
  const { publicId: projectPublicId } = useParams<{ publicId?: string }>();
  const { data } = useQuery(
    GetShowsDocument,
    projectPublicId && control.showPublicId ? { variables: { projectPublicId } } : skipToken,
  );
  const on = useDmxStore(
    ({ showPlayback }) => showPlayback.status !== 'stopped' && showPlayback.showPublicId === control.showPublicId,
  );
  const label = control.showPublicId
    ? (data?.shows.find(show => show.publicId === control.showPublicId)?.name ?? '')
    : t({ id: 'ProjectDetail.virtualConsole.noShow', defaultMessage: 'No show selected' });

  return <ButtonControl {...properties} control={{ ...control, label }} pressed={on} />;
};

export default ShowControl;
