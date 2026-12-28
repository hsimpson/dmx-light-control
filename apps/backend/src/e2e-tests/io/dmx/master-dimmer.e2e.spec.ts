import { AppEventEmitter } from '@/events/app-event-emitter';
import { setupCatalogFixture } from '@/e2e-tests/fixtures/catalog-fixture';
import { DmxSendService } from '@/io/dmx/dmx-send.service';
import { DmxUniverseService } from '@/io/dmx/dmx-universe.service';
import { createE2eApp } from '@/testhelpers/e2e-app';
import { graphqlQuery } from '@/testhelpers/graphql-test-client';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import type { App } from 'supertest/types';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

const GRAND_ID = '33333333-3333-4333-8333-333333333301';
const SUB_ID = '33333333-3333-4333-8333-333333333302';
const FRAME_ID = '33333333-3333-4333-8333-333333333303';
const SLIDER_ID = '33333333-3333-4333-8333-333333333304';
const BUTTON_ID = '33333333-3333-4333-8333-333333333305';
const OUTSIDE_ID = '33333333-3333-4333-8333-333333333306';
const BLACKOUT_ID = '33333333-3333-4333-8333-333333333307';
const UNPATCHED_CHANNEL = 100;

const layout = { x: 0, y: 0, width: 80, height: 80, backgroundColor: '#000000' };
const fader = { ...layout, foregroundColor: '#ffffff', orientation: 'vertical' };

describe('Master dimmer', () => {
  let app: NestFastifyApplication;
  let server: App;
  let projectPublicId: string;

  async function mutate<T>(mutation: string, variables: Record<string, unknown>): Promise<T> {
    const body = await graphqlQuery<T>(server, mutation, { variables });
    expect(body.errors).toBeUndefined();
    if (!body.data) throw new Error('no data');
    return body.data;
  }

  const input = (controlId: string, value: number) => {
    app.get(AppEventEmitter).emit('virtualConsole.input', { controlId, value });
  };
  const level = (channel: number) => app.get(DmxUniverseService).getFrame()[channel];

  /** Patches a red/green fixture at 1 and a sequence that lights its green channel (2). */
  async function patchProject() {
    const catalog = await setupCatalogFixture(server, { fixtureName: 'E2E Master Dimmer Par' });
    const { addProjectFixture } = await mutate<{
      addProjectFixture: {
        publicId: string;
        channelMode: { fixtureChannelAssignments: { publicId: string; channelNumber: number }[] };
      };
    }>(
      `mutation ($input: AddProjectFixtureInput!) { addProjectFixture(input: $input) {
        publicId channelMode { fixtureChannelAssignments { publicId channelNumber } }
      } }`,
      {
        input: {
          projectPublicId,
          fixturePublicId: catalog.fixturePublicId,
          channelModePublicId: catalog.fourChannelModePublicId,
          startAddress: 1,
        },
      },
    );
    const { addProjectFunction } = await mutate<{ addProjectFunction: { publicId: string } }>(
      'mutation ($input: AddProjectFunctionInput!) { addProjectFunction(input: $input) { publicId } }',
      {
        input: {
          projectPublicId,
          name: 'Green',
          type: 'Sequence',
          sequence: {
            direction: 'Forward',
            runOrder: 'Loop',
            steps: [{ fadeIn: 0, hold: 1000, fadeOut: 0, dmxValues: [{ channel: 2, value: 200 }] }],
          },
        },
      },
    );
    const bindingOf = (channelNumber: number) => ({
      projectFixturePublicId: addProjectFixture.publicId,
      channelAssignmentPublicId: addProjectFixture.channelMode.fixtureChannelAssignments.find(
        assignment => assignment.channelNumber === channelNumber,
      )?.publicId,
    });
    return { bindingOf, functionPublicId: addProjectFunction.publicId };
  }

  beforeAll(async () => {
    app = await createE2eApp(builder => builder.overrideProvider(DmxSendService).useClass(DmxSendService));
    server = app.getHttpAdapter().getInstance().server;
    const { createProject } = await mutate<{ createProject: { publicId: string } }>(
      'mutation ($input: CreateProjectInput!) { createProject(input: $input) { publicId } }',
      { input: { name: 'Master Dimmer Project' } },
    );
    projectPublicId = createProject.publicId;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GIVEN a saved console WHEN its masters move THEN a submaster dims its frame, a grandmaster everything and a blackout hides it', async () => {
    const { bindingOf, functionPublicId } = await patchProject();
    const slider = { ...fader, type: 'slider', label: 'Level', valueType: 'dmx' };
    const controls = [
      { ...fader, id: GRAND_ID, type: 'masterDimmer', label: 'Grand', masterMode: 'grandmaster' },
      {
        ...layout,
        id: BLACKOUT_ID,
        type: 'button',
        label: 'Blackout',
        foregroundColor: '#ffffff',
        buttonMode: 'blackout',
      },
      { ...slider, id: OUTSIDE_ID, channelBindings: [bindingOf(3)] },
      {
        ...layout,
        id: FRAME_ID,
        type: 'frame',
        label: 'Board',
        borderWidth: 1,
        borderColor: '#ffffff',
        children: [
          { ...fader, id: SUB_ID, type: 'masterDimmer', label: 'Sub', masterMode: 'submaster' },
          { ...slider, id: SLIDER_ID, channelBindings: [bindingOf(1)] },
          {
            ...layout,
            id: BUTTON_ID,
            type: 'button',
            label: 'Green',
            foregroundColor: '#ffffff',
            buttonMode: 'toggle',
            functionPublicIds: [functionPublicId],
          },
        ],
      },
    ];
    await mutate(
      'mutation ($input: UpdateProjectVirtualConsoleInput!) { updateProjectVirtualConsole(input: $input) { publicId } }',
      {
        input: {
          publicId: projectPublicId,
          virtualConsole: {
            schemaVersion: 1,
            width: 1280,
            height: 720,
            pages: [{ id: '11111111-1111-4111-8111-111111111111', name: 'Page 1', controls }],
          },
        },
      },
    );
    await mutate('mutation ($publicId: UUID!) { activateProject(publicId: $publicId) { publicId } }', {
      publicId: projectPublicId,
    });
    await vi.waitFor(() => {
      input(SLIDER_ID, 200);
      expect(level(1)).toBe(200);
    });
    input(OUTSIDE_ID, 200);
    input(BUTTON_ID, 1);
    await vi.waitFor(() => {
      expect([level(1), level(2), level(3)]).toEqual([200, 200, 200]);
    });

    input(SUB_ID, 50);
    expect([level(1), level(2), level(3)]).toEqual([100, 100, 200]);

    input(GRAND_ID, 50);
    expect([level(1), level(2), level(3)]).toEqual([50, 50, 100]);

    input(SUB_ID, 100);
    input(GRAND_ID, 100);
    expect([level(1), level(2), level(3)]).toEqual([200, 200, 200]);

    app.get(AppEventEmitter).emit('dmx.manualValues', [{ channel: UNPATCHED_CHANNEL, value: 90 }]);
    input(BLACKOUT_ID, 1);
    input(BLACKOUT_ID, 0);
    input(OUTSIDE_ID, 150);
    expect([level(1), level(2), level(3), level(UNPATCHED_CHANNEL)]).toEqual([0, 0, 0, 90]);

    input(BLACKOUT_ID, 1);
    expect([level(1), level(2), level(3)]).toEqual([200, 200, 150]);
  });
});
