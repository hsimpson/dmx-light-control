import { pk, timestamps } from '@/db/columns.helpers';
import project from '@/projects/entities/project.entity';
import type { ShowCue, ShowLightTrack } from '@/shows/show';
import * as d from 'drizzle-orm/pg-core';
import { boolean, jsonb, varchar } from 'drizzle-orm/pg-core';

const show = d.snakeCase.table(
  'shows',
  {
    ...pk,
    projectId: d
      .integer()
      .notNull()
      .references(() => project.id, { onDelete: 'cascade' }),
    name: varchar({ length: 255 }).notNull(),
    lightTracks: jsonb().$type<ShowLightTrack[]>().notNull().default([]),
    cues: jsonb().$type<ShowCue[]>().notNull().default([]),
    stopRunningFunctions: boolean().notNull().default(false),
    startFunctionPublicIds: jsonb().$type<string[]>().notNull().default([]),
    endFunctionPublicIds: jsonb().$type<string[]>().notNull().default([]),
    ...timestamps,
  },
  table => [d.unique().on(table.projectId, table.name)],
);

export default show;
