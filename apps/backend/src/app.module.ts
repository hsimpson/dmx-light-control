import { relations } from '@/db/relations';
import { AppEventEmitter } from '@/events/app-event-emitter';
import { DmxModule } from '@/io/dmx/dmx.module';
import { FunctionPlaybackModule } from '@/io/function-playback/function-playback.module';
import { VirtualConsolePlaybackModule } from '@/io/virtual-console-playback/virtual-console-playback.module';
import { IoBridgeModule } from '@/io/io-bridge/io-bridge.module';
import { IoDevicesModule } from '@/io/devices/io-devices.module';
import { MidiModule } from '@/io/midi/midi.module';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { GraphQLModule } from '@nestjs/graphql';
import { GraphQLUUID } from 'graphql-scalars';
import { loadConfig } from './config/config';
import { resolveDatabaseUrl } from './db/connection';
import { DrizzleDbModule } from './db/drizzle-db/drizzle-db.module';
import { FixturesModule } from './fixtures/fixtures.module';
import { GlobalGqlExceptionFilter } from './graphql/graphql-exception.filter';
import { formatErrorHandler } from './graphql/graphql-format-error';
import { MidiMappingsModule } from './midi-mappings/midi-mappings.module';
import { ProjectsModule } from './projects/projects.module';
import { ProjectBundleModule } from './project-bundle/project-bundle.module';
import { ShowsModule } from './shows/shows.module';
import { ShowPlaybackModule } from './io/show-playback/show-playback.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      expandVariables: true,
      load: [loadConfig],
    }),
    DrizzleDbModule.forRoot({
      url: resolveDatabaseUrl(),
      relations,
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      graphiql: false,
      autoSchemaFile: true,
      sortSchema: true,
      resolvers: { UUID: GraphQLUUID },
      formatError: formatErrorHandler,
    }),
    EventEmitterModule.forRoot(),
    DmxModule,
    FunctionPlaybackModule,
    VirtualConsolePlaybackModule,
    MidiModule,
    IoBridgeModule,
    IoDevicesModule,
    FixturesModule,
    MidiMappingsModule,
    ProjectsModule,
    ShowsModule,
    ShowPlaybackModule,
    ProjectBundleModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalGqlExceptionFilter,
    },
    AppEventEmitter,
  ],
  exports: [AppEventEmitter],
})
export class AppModule {}
