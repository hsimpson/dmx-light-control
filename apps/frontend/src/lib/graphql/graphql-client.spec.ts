import { GetProjectIoDevicesDocument, IoDeviceKind } from '@/shared/types/graphql/graphql';
import { gql } from '@apollo/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { graphqlClient } from './graphql-client';

const ftdi = {
  __typename: 'IoDeviceDto' as const,
  kind: IoDeviceKind.DmxSerial,
  name: 'FT232R USB UART',
  manufacturer: 'FTDI',
  serial: 'A50285BI',
  vendorId: '0403',
  productId: '6001',
  usbLocation: '3-10',
};

const marquee = {
  __typename: 'MidiAnimationDto' as const,
  name: 'Marquee',
  frameMs: 120,
  colors: [],
  controllers: [],
  frames: [['.']],
};

const writeIoDevices = (ioDevices: (typeof ftdi)[], midiAnimations: (typeof marquee)[] = []) => {
  graphqlClient.cache.writeQuery({
    query: GetProjectIoDevicesDocument,
    variables: { publicId: 'proj-1' },
    data: { project: { __typename: 'ProjectDto', publicId: 'proj-1', ioDevices, midiAnimations } },
  });
};

describe('graphqlClient cache', () => {
  afterEach(async () => {
    vi.restoreAllMocks();
    await graphqlClient.clearStore();
  });

  it('GIVEN cached project devices WHEN a saved list replaces them THEN the new list wins without a merge warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    writeIoDevices([ftdi]);

    writeIoDevices([]);

    const cached = graphqlClient.cache.readQuery({
      query: GetProjectIoDevicesDocument,
      variables: { publicId: 'proj-1' },
    });
    expect(cached?.project?.ioDevices).toEqual([]);
    expect(warn).not.toHaveBeenCalled();
  });

  it('GIVEN cached animations WHEN a saved list replaces them THEN the new list wins without a merge warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    writeIoDevices([], [marquee]);

    writeIoDevices([], []);

    const cached = graphqlClient.cache.readQuery({
      query: GetProjectIoDevicesDocument,
      variables: { publicId: 'proj-1' },
    });
    expect(cached?.project?.midiAnimations).toEqual([]);
    expect(warn).not.toHaveBeenCalled();
  });

  it('GIVEN a project with more values than the default cache holds WHEN its name changes THEN unchanged steps are reused', () => {
    const query = gql`
      query LargeProject {
        project {
          publicId
          name
          steps {
            dmxValues {
              channel
              value
            }
          }
        }
      }
    `;
    const steps = Array.from({ length: 12_000 }, () => ({
      __typename: 'StepDto',
      dmxValues: Array.from({ length: 5 }, (_, channel) => ({ __typename: 'DmxValueDto', channel, value: 255 })),
    }));
    const project = { __typename: 'ProjectDto', publicId: 'proj-1', name: 'Before', steps };
    const readSteps = () => graphqlClient.cache.readQuery<{ project: typeof project }>({ query })?.project.steps;
    graphqlClient.cache.writeQuery({ query, data: { project } });
    const before = readSteps();

    graphqlClient.cache.modify({ id: 'ProjectDto:proj-1', fields: { name: () => 'After' } });

    expect(before).toHaveLength(12_000);
    expect(readSteps()).toBe(before);
    // Exceeding the default cache limit takes 60,000 values, which needs 3-7 s on CI runners.
  }, 20_000);
});
