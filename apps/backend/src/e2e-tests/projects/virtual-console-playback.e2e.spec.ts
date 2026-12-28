import { AppEventEmitter } from '@/events/app-event-emitter';
import { VirtualConsolePlaybackService } from '@/io/virtual-console-playback/virtual-console-playback.service';
import { createE2eApp } from '@/testhelpers/e2e-app';
import { graphqlQuery } from '@/testhelpers/graphql-test-client';
import { exportedDocument, importDocument } from '@/testhelpers/project-bundle';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import gql from 'graphql-tag';
import type { App } from 'supertest/types';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

const BUTTON_ID = '33333333-3333-4333-8333-333333333333';

const consoleWith = (controls: unknown[]) => ({
  schemaVersion: 1,
  width: 1280,
  height: 720,
  pages: [{ id: '11111111-1111-4111-8111-111111111111', name: 'Page 1', controls }],
});

const button = {
  id: BUTTON_ID,
  type: 'button',
  x: 0,
  y: 0,
  width: 80,
  height: 80,
  label: 'Flash',
  backgroundColor: '#000000',
  foregroundColor: '#ffffff',
  buttonMode: 'flash',
};

describe('Virtual console playback of the active project', () => {
  let app: NestFastifyApplication;
  let server: App;
  let states: Record<string, number>[];

  beforeAll(async () => {
    app = await createE2eApp();
    server = app.getHttpAdapter().getInstance().server;
    states = [];
    app.get(AppEventEmitter).on('virtualConsole.state', ({ values }) => {
      states.push(values);
    });
  });

  afterAll(async () => {
    await app.close();
  });

  async function createProject(name: string): Promise<string> {
    const body = await graphqlQuery<{ createProject: { publicId: string } }>(
      server,
      gql`
        mutation ($input: CreateProjectInput!) {
          createProject(input: $input) {
            publicId
          }
        }
      `,
      { variables: { input: { name } } },
    );
    const publicId = body.data?.createProject.publicId;
    if (!publicId) throw new Error(`createProject failed: ${JSON.stringify(body.errors)}`);
    return publicId;
  }

  async function mutate(mutation: string, variables: Record<string, unknown>) {
    const body = await graphqlQuery(server, mutation, { variables });
    expect(body.errors).toBeUndefined();
  }

  const press = (value: number) => {
    app.get(AppEventEmitter).emit('virtualConsole.input', { controlId: BUTTON_ID, value });
  };

  it('GIVEN the active project WHEN its console is saved, played and the project deleted THEN playback follows', async () => {
    const publicId = await createProject('VC Playback Project');
    await mutate('mutation ($publicId: UUID!) { activateProject(publicId: $publicId) { publicId } }', { publicId });

    await vi.waitFor(() => {
      expect(states.at(-1)).toEqual({});
    });
    press(1);
    expect(states.at(-1)).toEqual({});

    await mutate(
      'mutation ($input: UpdateProjectVirtualConsoleInput!) { updateProjectVirtualConsole(input: $input) { publicId } }',
      { input: { publicId, virtualConsole: consoleWith([button]) } },
    );
    await vi.waitFor(() => {
      press(1);
      expect(states.at(-1)).toEqual({ [BUTTON_ID]: 255 });
    });

    await mutate('mutation ($publicId: UUID!) { deleteProject(publicId: $publicId) { deleted } }', { publicId });
    await vi.waitFor(() => {
      expect(states.at(-1)).toEqual({});
    });
  });

  it('GIVEN a button bound to a MIDI entry with a feedback override WHEN saved THEN both are returned', async () => {
    const publicId = await createProject('VC MIDI Binding Project');
    const feedback = {
      off: { behavior: 0, color: 0 },
      on: { behavior: 6, color: 5 },
      monitor: { behavior: 13, color: 9 },
    };
    const midiEntryPublicId = '44444444-4444-4444-8444-444444444444';

    const body = await graphqlQuery<{
      updateProjectVirtualConsole: { virtualConsole: { pages: { controls: unknown[] }[] } };
    }>(
      server,
      `mutation ($input: UpdateProjectVirtualConsoleInput!) {
        updateProjectVirtualConsole(input: $input) {
          virtualConsole { pages { controls {
            midiEntryPublicId
            feedback { off { behavior color } on { behavior color } monitor { behavior color } }
          } } }
        }
      }`,
      { variables: { input: { publicId, virtualConsole: consoleWith([{ ...button, midiEntryPublicId, feedback }]) } } },
    );

    expect(body.errors).toBeUndefined();
    expect(body.data?.updateProjectVirtualConsole.virtualConsole.pages[0]?.controls).toEqual([
      { midiEntryPublicId, feedback },
    ]);
  });

  describe('MIDI device scope', () => {
    const midiEntryPublicId = '44444444-4444-4444-8444-444444444444';
    const SAVE_SCOPE = `mutation ($input: UpdateProjectVirtualConsoleInput!) {
      updateProjectVirtualConsole(input: $input) {
        virtualConsole { pages { controls { midiDeviceSerials } } }
      }
    }`;
    const saveScope = async (publicId: string, midiDeviceSerials: unknown) =>
      graphqlQuery<{
        updateProjectVirtualConsole: { virtualConsole: { pages: { controls: unknown[] }[] } };
      }>(server, SAVE_SCOPE, {
        variables: {
          input: { publicId, virtualConsole: consoleWith([{ ...button, midiEntryPublicId, midiDeviceSerials }]) },
        },
      });

    it('GIVEN a scoped control WHEN saved, exported and re-imported THEN the scope round-trips', async () => {
      const publicId = await createProject('VC MIDI Scope Project');
      const saved = await saveScope(publicId, ['25082560709810']);

      const exported = await exportedDocument<{
        projects: { publicId: string; virtualConsole: { pages: { controls: { midiDeviceSerials?: string[] }[] }[] } }[];
      }>(app);
      const imported = await importDocument(app, {
        schemaVersion: 13,
        projects: [
          {
            publicId,
            name: 'VC MIDI Scope Project',
            virtualConsole: consoleWith([{ ...button, midiEntryPublicId, midiDeviceSerials: ['26062560878750'] }]),
          },
        ],
      });
      const reloaded = await graphqlQuery<{ project: { virtualConsole: { pages: { controls: unknown[] }[] } } }>(
        server,
        `query ($publicId: UUID!) { project(publicId: $publicId) { virtualConsole { pages { controls { midiDeviceSerials } } } } }`,
        { variables: { publicId } },
      );

      expect(saved.errors).toBeUndefined();
      expect(saved.data?.updateProjectVirtualConsole.virtualConsole.pages[0]?.controls).toEqual([
        { midiDeviceSerials: ['25082560709810'] },
      ]);
      expect(
        exported.projects
          .find(project => project.publicId === publicId)
          ?.virtualConsole.pages[0]?.controls.map(control => control.midiDeviceSerials),
      ).toEqual([['25082560709810']]);
      expect(imported.statusCode).toBe(201);
      expect(reloaded.data?.project.virtualConsole.pages[0]?.controls).toEqual([
        { midiDeviceSerials: ['26062560878750'] },
      ]);
    });

    it.each([
      ['too many serials', Array.from({ length: 33 }, (_, index) => `serial-${index}`)],
      ['an over-long serial', ['x'.repeat(256)]],
      ['an empty serial', ['']],
    ])('GIVEN %s WHEN saved THEN the input is rejected', async (_case, midiDeviceSerials) => {
      const publicId = await createProject(`VC MIDI Scope Invalid ${_case}`);

      const body = await saveScope(publicId, midiDeviceSerials);

      expect(body.errors?.[0]?.extensions?.code).toBe('BAD_USER_INPUT');
    });
  });

  describe('button with several functions', () => {
    const frame = {
      ...button,
      id: '77777777-7777-4777-8777-777777777777',
      type: 'frame',
      buttonMode: undefined,
      borderWidth: 2,
      borderColor: '#868e96',
    };
    const importButton = async (
      publicId: string,
      schemaVersion: number,
      functionPublicIds: string[],
      binding: Record<string, unknown>,
    ) =>
      importDocument(app, {
        schemaVersion,
        projects: [
          {
            publicId,
            name: `VC Functions v${schemaVersion}`,
            projectFunctions: functionPublicIds.map((id, index) => ({
              publicId: id,
              name: `Chase ${index}`,
              type: 'Sequence',
              sequence: {
                direction: 'forward',
                runOrder: 'loop',
                steps: [{ fadeIn: 0, hold: 5000, fadeOut: 0, dmxValues: [{ channel: index + 1, value: 200 }] }],
              },
            })),
            virtualConsole: consoleWith([{ ...frame, children: [{ ...button, ...binding }] }]),
          },
        ],
      });
    const exportedFunctions = async (publicId: string) => {
      const document = await exportedDocument<{
        projects: {
          publicId: string;
          virtualConsole: { pages: { controls: { children: { functionPublicIds?: string[] }[] }[] }[] };
        }[];
      }>(app);
      return document.projects.find(project => project.publicId === publicId)?.virtualConsole.pages[0]?.controls[0]
        ?.children[0]?.functionPublicIds;
    };
    const saveButton = async (publicId: string, functionPublicIds: unknown) =>
      graphqlQuery<{ updateProjectVirtualConsole: { virtualConsole: { pages: { controls: unknown[] }[] } } }>(
        server,
        `mutation ($input: UpdateProjectVirtualConsoleInput!) {
          updateProjectVirtualConsole(input: $input) { virtualConsole { pages { controls { functionPublicIds } } } }
        }`,
        { variables: { input: { publicId, virtualConsole: consoleWith([{ ...button, functionPublicIds }]) } } },
      );

    it('GIVEN two functions WHEN imported, exported and saved over GraphQL THEN both stay bound', async () => {
      const publicId = await createProject('VC Functions v16');
      const functionPublicIds = [crypto.randomUUID(), crypto.randomUUID()];

      const imported = await importButton(publicId, 16, functionPublicIds, { functionPublicIds });
      const exported = await exportedFunctions(publicId);
      const saved = await saveButton(publicId, functionPublicIds);

      expect(imported.statusCode).toBe(201);
      expect(exported).toEqual(functionPublicIds);
      expect(saved.errors).toBeUndefined();
      expect(saved.data?.updateProjectVirtualConsole.virtualConsole.pages[0]?.controls).toEqual([
        { functionPublicIds },
      ]);
    });

    it('GIVEN a toggle button with two functions WHEN pressed twice THEN both really run and stop, and it reports on', async () => {
      const publicId = await createProject('VC Functions v13');
      const functionPublicIds = [crypto.randomUUID(), crypto.randomUUID()].sort();
      await importButton(publicId, 13, functionPublicIds, { functionPublicIds, buttonMode: 'toggle' });
      await app.get(VirtualConsolePlaybackService).reload(publicId);
      const events = app.get(AppEventEmitter);
      let running: string[] = [];
      events.on('function.state', state => {
        running = state.running;
      });

      press(1);
      press(0);
      await vi.waitFor(() => {
        expect(running).toEqual(functionPublicIds);
      });
      const whileOn = states.at(-1)?.[BUTTON_ID];
      press(1);

      expect(whileOn).toBe(255);
      expect(running).toEqual([]);
      expect(states.at(-1)?.[BUTTON_ID]).toBeUndefined();
    });

    it('GIVEN a playing show with an end function and a running function WHEN its stop-all button is pressed THEN only its own function runs', async () => {
      const publicId = await createProject('VC Functions v18');
      const own = crypto.randomUUID();
      const other = crypto.randomUUID();
      const clip = crypto.randomUUID();
      const end = crypto.randomUUID();
      await importButton(publicId, 18, [own, other, clip, end], { functionPublicIds: [own], buttonMode: 'stopAll' });
      const created = await graphqlQuery<{ addShow: { publicId: string } }>(
        server,
        'mutation ($input: AddShowInput!) { addShow(input: $input) { publicId } }',
        { variables: { input: { projectPublicId: publicId, name: 'Stopped show' } } },
      );
      const showPublicId = created.data?.addShow.publicId;
      const clips = [{ id: 'c1', functionPublicId: clip, startMs: 0, durationMs: 60_000, followBeat: false }];
      await mutate('mutation ($input: UpdateShowInput!) { updateShow(input: $input) { publicId } }', {
        input: {
          publicId: showPublicId,
          endFunctionPublicIds: [end],
          lightTracks: [{ id: 't1', name: 'Track 1', clips }],
        },
      });
      await app.get(VirtualConsolePlaybackService).reload(publicId);
      const events = app.get(AppEventEmitter);
      let running: string[] = [];
      let started: string[] = [];
      let showStatus = '';
      events.on('function.state', state => {
        running = state.running;
      });
      events.on('function.start', ({ functionPublicId }) => {
        started.push(functionPublicId);
      });
      events.on('show.state', ({ status }) => {
        showStatus = status;
      });
      events.emit('function.start', { functionPublicId: other });
      events.emit('show.play', { showPublicId: showPublicId ?? '' });
      await vi.waitFor(() => {
        expect(running).toEqual([other, clip].sort());
      });
      started = [];

      press(1);
      press(0);

      await vi.waitFor(() => {
        expect(running).toEqual([own]);
      });
      expect(started).toEqual([own]);
      expect(showStatus).toBe('stopped');
      expect(states.at(-1)?.[BUTTON_ID]).toBe(255);
      events.emit('function.stop', { functionPublicId: own });
    });

    it('GIVEN a v15 file with one function per button WHEN imported THEN the button keeps it', async () => {
      const publicId = await createProject('VC Functions v15');
      const functionPublicId = crypto.randomUUID();

      const imported = await importButton(publicId, 15, [functionPublicId], {
        functionPublicId,
        functionName: 'Chase 0',
      });

      expect(imported.statusCode).toBe(201);
      expect(await exportedFunctions(publicId)).toEqual([functionPublicId]);
    });

    it.each([
      ['a duplicate', [BUTTON_ID, BUTTON_ID]],
      ['too many functions', Array.from({ length: 33 }, () => crypto.randomUUID())],
    ])('GIVEN %s WHEN saved THEN the input is rejected', async (invalid, functionPublicIds) => {
      const body = await saveButton(await createProject(`VC Functions with ${invalid}`), functionPublicIds);

      expect(body.errors?.[0]?.extensions?.code).toBe('BAD_USER_INPUT');
    });
  });

  describe('solo frame', () => {
    const SECOND_BUTTON_ID = '44444444-4444-4444-8444-444444444444';
    const importSoloFrame = async (publicId: string, name: string, functionPublicIds: [string, string]) =>
      importDocument(app, {
        schemaVersion: 18,
        projects: [
          {
            publicId,
            name,
            projectFunctions: functionPublicIds.map((id, index) => ({
              publicId: id,
              name: `Colour ${index}`,
              type: 'Sequence',
              sequence: {
                direction: 'forward',
                runOrder: 'loop',
                steps: [{ fadeIn: 0, hold: 5000, fadeOut: 0, dmxValues: [{ channel: index + 1, value: 200 }] }],
              },
            })),
            virtualConsole: consoleWith([
              {
                ...button,
                id: '77777777-7777-4777-8777-777777777777',
                type: 'frame',
                buttonMode: undefined,
                borderWidth: 2,
                borderColor: '#868e96',
                solo: true,
                showHeader: false,
                children: [BUTTON_ID, SECOND_BUTTON_ID].map((id, index) => ({
                  ...button,
                  id,
                  buttonMode: 'toggle',
                  functionPublicIds: [functionPublicIds[index]],
                })),
              },
            ]),
          },
        ],
      });

    it('GIVEN a solo frame WHEN imported, exported and read over GraphQL THEN it stays solo with a hidden header', async () => {
      const publicId = await createProject('VC Solo Export');

      const imported = await importSoloFrame(publicId, 'VC Solo Export', [crypto.randomUUID(), crypto.randomUUID()]);
      const exported = await exportedDocument<{
        projects: {
          publicId: string;
          virtualConsole: { pages: { controls: { solo?: boolean; showHeader?: boolean }[] }[] };
        }[];
      }>(app);
      const read = await graphqlQuery<{
        project: { virtualConsole: { pages: { controls: { solo: boolean | null; showHeader: boolean | null }[] }[] } };
      }>(
        server,
        `query ($publicId: UUID!) { project(publicId: $publicId) { virtualConsole { pages { controls { solo showHeader } } } } }`,
        { variables: { publicId } },
      );

      expect(imported.statusCode).toBe(201);
      expect(
        exported.projects.find(project => project.publicId === publicId)?.virtualConsole.pages[0]?.controls[0],
      ).toMatchObject({ solo: true, showHeader: false });
      expect(read.data?.project.virtualConsole.pages[0]?.controls).toEqual([{ solo: true, showHeader: false }]);
    });

    it('GIVEN a solo frame WHEN its second button is pressed THEN only the second function really runs', async () => {
      const publicId = await createProject('VC Solo Playback');
      const first = crypto.randomUUID();
      const second = crypto.randomUUID();
      await importSoloFrame(publicId, 'VC Solo Playback', [first, second]);
      await app.get(VirtualConsolePlaybackService).reload(publicId);
      const events = app.get(AppEventEmitter);
      let running: string[] = [];
      events.on('function.state', state => {
        running = state.running;
      });

      press(1);
      await vi.waitFor(() => {
        expect(running).toEqual([first]);
      });
      events.emit('virtualConsole.input', { controlId: SECOND_BUTTON_ID, value: 1 });

      await vi.waitFor(() => {
        expect(running).toEqual([second]);
      });
      expect(states.at(-1)?.[BUTTON_ID]).toBeUndefined();
      expect(states.at(-1)?.[SECOND_BUTTON_ID]).toBe(255);
    });
  });

  describe('audio triggers', () => {
    const saveAudioTriggers = async (audioBars: unknown[]) =>
      graphqlQuery<{ updateProjectVirtualConsole: { virtualConsole: { pages: { controls: unknown[] }[] } } }>(
        server,
        `mutation ($input: UpdateProjectVirtualConsoleInput!) {
          updateProjectVirtualConsole(input: $input) {
            virtualConsole { pages { controls { type bandCount audioBars { mode minThreshold maxThreshold functionPublicId } } } }
          }
        }`,
        {
          variables: {
            input: {
              publicId: await createProject(`VC Audio ${audioBars.length}`),
              virtualConsole: consoleWith([
                { ...button, buttonMode: undefined, type: 'audioTriggers', bandCount: audioBars.length - 1, audioBars },
              ]),
            },
          },
        },
      );

    it('GIVEN a volume bar and two bands WHEN saved THEN they are returned', async () => {
      const audioBars = [
        { mode: 'function', minThreshold: 20, maxThreshold: 80, functionPublicId: null },
        { mode: 'none', minThreshold: 10, maxThreshold: 90, functionPublicId: null },
        { mode: 'channels', minThreshold: 0, maxThreshold: 100, functionPublicId: null },
      ];

      const body = await saveAudioTriggers(audioBars);

      expect(body.errors).toBeUndefined();
      expect(body.data?.updateProjectVirtualConsole.virtualConsole.pages[0]?.controls).toEqual([
        { type: 'audioTriggers', bandCount: 2, audioBars },
      ]);
    });

    it('GIVEN a bar whose min threshold is not below its max WHEN saved THEN the console is rejected', async () => {
      const body = await saveAudioTriggers([
        { mode: 'none', minThreshold: 20, maxThreshold: 80 },
        { mode: 'none', minThreshold: 60, maxThreshold: 60 },
      ]);

      expect(body.errors?.[0]?.message).toContain('minThreshold must be less than maxThreshold');
    });

    const saveBeatBar = async (beatBar: unknown) =>
      graphqlQuery<{ updateProjectVirtualConsole: { virtualConsole: { pages: { controls: unknown[] }[] } } }>(
        server,
        `mutation ($input: UpdateProjectVirtualConsoleInput!) {
          updateProjectVirtualConsole(input: $input) {
            virtualConsole { pages { controls { beatBar { minThreshold functionPublicId timing { fadeIn hold fadeOut } } } } }
          }
        }`,
        {
          variables: {
            input: {
              publicId: await createProject(`VC Beat ${JSON.stringify(beatBar)}`),
              virtualConsole: consoleWith([
                {
                  ...button,
                  buttonMode: undefined,
                  type: 'audioTriggers',
                  bandCount: 1,
                  audioBars: [
                    { mode: 'none', minThreshold: 20, maxThreshold: 80 },
                    { mode: 'none', minThreshold: 20, maxThreshold: 80 },
                  ],
                  beatBar,
                },
              ]),
            },
          },
        },
      );

    it('GIVEN a beat bar WHEN saved THEN it is returned', async () => {
      const body = await saveBeatBar({ minThreshold: 35 });

      expect(body.errors).toBeUndefined();
      expect(body.data?.updateProjectVirtualConsole.virtualConsole.pages[0]?.controls).toEqual([
        { beatBar: { minThreshold: 35, functionPublicId: null, timing: null } },
      ]);
    });

    it('GIVEN an audio trigger that stops running functions WHEN saved THEN the option is returned', async () => {
      const body = await graphqlQuery<{
        updateProjectVirtualConsole: { virtualConsole: { pages: { controls: unknown[] }[] } };
      }>(
        server,
        `mutation ($input: UpdateProjectVirtualConsoleInput!) {
          updateProjectVirtualConsole(input: $input) {
            virtualConsole { pages { controls { stopRunningFunctions } } }
          }
        }`,
        {
          variables: {
            input: {
              publicId: await createProject('VC Audio Stop Running'),
              virtualConsole: consoleWith([
                {
                  ...button,
                  buttonMode: undefined,
                  type: 'audioTriggers',
                  bandCount: 1,
                  audioBars: [
                    { mode: 'none', minThreshold: 20, maxThreshold: 80 },
                    { mode: 'none', minThreshold: 20, maxThreshold: 80 },
                  ],
                  stopRunningFunctions: true,
                },
              ]),
            },
          },
        },
      );

      expect(body.errors).toBeUndefined();
      expect(body.data?.updateProjectVirtualConsole.virtualConsole.pages[0]?.controls).toEqual([
        { stopRunningFunctions: true },
      ]);
    });

    it('GIVEN a beat bar with beat timing WHEN saved THEN it is returned', async () => {
      const timing = { fadeIn: 0, hold: 40, fadeOut: 60 };

      const body = await saveBeatBar({ minThreshold: 35, timing });

      expect(body.errors).toBeUndefined();
      expect(body.data?.updateProjectVirtualConsole.virtualConsole.pages[0]?.controls).toEqual([
        { beatBar: { minThreshold: 35, functionPublicId: null, timing } },
      ]);
    });

    it.each([
      ['a field above 100', { fadeIn: 0, hold: 101, fadeOut: 0 }, 'BAD_USER_INPUT'],
      ['a total above 100', { fadeIn: 1, hold: 40, fadeOut: 60 }, 'INVALID_VIRTUAL_CONSOLE'],
    ])('GIVEN beat timing with %s WHEN saved THEN it is rejected', async (_case, timing, code) => {
      const body = await saveBeatBar({ minThreshold: 35, timing });

      expect(body.errors?.[0]?.extensions?.code).toBe(code);
    });

    it('GIVEN a beat bar threshold above 100 WHEN saved THEN it is rejected as bad input', async () => {
      const body = await saveBeatBar({ minThreshold: 101 });

      expect(body.errors?.[0]?.extensions?.code).toBe('BAD_USER_INPUT');
    });

    it('GIVEN a beat bar function from outside the project WHEN saved THEN it is rejected', async () => {
      const body = await saveBeatBar({ minThreshold: 20, functionPublicId: '44444444-4444-4444-8444-444444444444' });

      expect(body.errors?.[0]?.message).toContain('does not belong to this project');
    });
  });
});
