import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUDIO_OUTPUT_FRAMES, AUDIO_OUTPUT_QUEUED_BUFFERS, AudioOutputService } from './audio-output.service';

const { audio } = vi.hoisted(() => {
  const state = {
    devices: [] as { id: number; name: string; inputChannels: number; outputChannels: number }[],
    /** Buffers the device has not played yet. */
    queue: [] as Buffer[],
    stream: null as {
      output: { deviceId: number; nChannels: number };
      sampleRate: number;
      onFrame: () => void;
      onError: (type: number, message: string) => void;
    } | null,
  };

  class FakeRtAudio {
    public readonly start = vi.fn<() => void>();
    public getDevices(): typeof state.devices {
      return state.devices;
    }
    public openStream(
      output: { deviceId: number; nChannels: number },
      _input: null,
      _format: number,
      sampleRate: number,
      _frames: number,
      _name: string,
      _onInput: null,
      onFrame: () => void,
      flags: number,
      onError: (type: number, message: string) => void,
    ): void {
      // Like the native binding, which throws "A number was expected" otherwise.
      if (typeof flags !== 'number') throw new TypeError('A number was expected');
      state.stream = { output, sampleRate, onFrame, onError };
    }
    public write(pcm: Buffer): void {
      state.queue.push(pcm);
    }
    public clearOutputQueue(): void {
      state.queue = [];
    }
    public isStreamOpen(): boolean {
      return state.stream !== null;
    }
    public closeStream(): void {
      state.stream = null;
    }
  }

  return { audio: { state, FakeRtAudio } };
});

vi.mock('audify', () => ({
  RtAudio: audio.FakeRtAudio,
  RtAudioApi: { LINUX_PULSE: 4 },
  RtAudioFormat: { RTAUDIO_SINT16: 2 },
  RtAudioStreamFlags: { RTAUDIO_MINIMIZE_LATENCY: 2, RTAUDIO_SCHEDULE_REALTIME: 8 },
  RtAudioErrorType: { WARNING: 0, DEBUG_WARNING: 1, DRIVER_ERROR: 8 },
}));

const FRAME_BYTES = AUDIO_OUTPUT_FRAMES * 4;

const SILENCE = Buffer.alloc(FRAME_BYTES);

const playBuffer = (): Buffer | undefined => {
  const played = audio.state.queue.shift();
  audio.state.stream?.onFrame();
  return played;
};

describe('AudioOutputService', () => {
  let service: AudioOutputService;

  beforeEach(() => {
    audio.state.devices = [
      { id: 1, name: 'Mic', inputChannels: 1, outputChannels: 0 },
      { id: 2, name: 'Speakers', inputChannels: 0, outputChannels: 2 },
    ];
    audio.state.queue = [];
    audio.state.stream = null;
    service = new AudioOutputService();
  });

  afterEach(() => {
    service.onModuleDestroy();
  });

  it('GIVEN devices WHEN listing THEN only playback-capable ones are outputs', () => {
    expect(service.listOutputs()).toEqual([{ name: 'Speakers' }]);
  });

  it('GIVEN an output WHEN opened THEN it plays 48 kHz stereo and queues silence first', () => {
    service.sync('Speakers');

    expect(service.openHandle()).toBe('Speakers');
    expect(audio.state.stream?.output).toEqual({ deviceId: 2, nChannels: 2 });
    expect(audio.state.stream?.sampleRate).toBe(48000);
    expect(audio.state.queue).toEqual(Array.from({ length: AUDIO_OUTPUT_QUEUED_BUFFERS }, () => SILENCE));
  });

  it('GIVEN a source WHEN a buffer finished playing THEN the next one is pulled from it, silence without it', () => {
    service.sync('Speakers');
    const music = Buffer.alloc(FRAME_BYTES, 7);
    let pulled = 0;
    service.setSource(() => {
      pulled++;
      return music;
    });

    playBuffer();
    expect(pulled).toBe(AUDIO_OUTPUT_QUEUED_BUFFERS + 1);

    service.setSource(null);
    playBuffer();
    expect(pulled).toBe(AUDIO_OUTPUT_QUEUED_BUFFERS + 1);
    expect(audio.state.queue).toHaveLength(AUDIO_OUTPUT_QUEUED_BUFFERS);
  });

  it('GIVEN a full queue WHEN the source changes THEN the next buffer already comes from the new one', () => {
    service.sync('Speakers');
    const music = Buffer.alloc(FRAME_BYTES, 7);

    service.setSource(() => music);
    expect(playBuffer()).toEqual(music);

    service.setSource(null);
    expect(playBuffer()).toEqual(SILENCE);
  });

  it('GIVEN music WHEN the event loop is blocked for half a second THEN the device does not run dry', () => {
    service.sync('Speakers');
    service.setSource(() => Buffer.alloc(FRAME_BYTES, 7));

    const blockedBuffers = Math.ceil((0.5 * 48000) / AUDIO_OUTPUT_FRAMES);

    expect(audio.state.queue.length).toBeGreaterThan(blockedBuffers);
  });

  it('GIVEN no open output WHEN a source is set THEN nothing is pulled from it', () => {
    const source = vi.fn(() => SILENCE);

    service.setSource(source);

    expect(source).not.toHaveBeenCalled();
    expect(audio.state.queue).toHaveLength(0);
  });

  it('GIVEN an unknown name WHEN synced THEN nothing opens', () => {
    service.sync('Mic');

    expect(service.openHandle()).toBeNull();
    expect(audio.state.stream).toBeNull();
  });

  it('GIVEN an open output WHEN the driver fails THEN the stream closes, a warning keeps it', async () => {
    service.sync('Speakers');

    audio.state.stream?.onError(0, 'underrun');
    await new Promise(resolve => setImmediate(resolve));
    expect(service.openHandle()).toBe('Speakers');

    audio.state.stream?.onError(8, 'device removed');
    await new Promise(resolve => setImmediate(resolve));
    expect(service.openHandle()).toBeNull();
    expect(audio.state.stream).toBeNull();
  });
});
