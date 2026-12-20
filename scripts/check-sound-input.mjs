/**
 * Times how a sound input delivers its audio, with the stream flag used before and after the fix for issue #148.
 * Measures timing only; no audio is stored or sent. Stop the backend first, then run in the repo root:
 *
 *   node scripts/check-sound-input.mjs ["part of the input name"]
 */
import audify from 'audify';
import { monitorEventLoopDelay, performance } from 'node:perf_hooks';

const { RtAudio, RtAudioFormat, RtAudioStreamFlags } = audify;

const FRAMES_PER_BUFFER = 1024;
const RUN_MS = 8000;

const rt = new RtAudio();
const inputs = rt.getDevices().filter(d => d.inputChannels > 0);
const wanted = process.argv[2];
const device = wanted ? inputs.find(d => d.name.includes(wanted)) : (inputs.find(d => d.isDefaultInput) ?? inputs[0]);
console.log('inputs:', inputs.map(d => `${d.name} (${d.preferredSampleRate} Hz)`).join(' | '));
if (!device) throw new Error('no matching input');
const listStart = performance.now();
for (let i = 0; i < 20; i++) rt.getDevices();
console.log(`using: ${device.name}, device list takes ${((performance.now() - listStart) / 20).toFixed(1)} ms`);
const rate = device.preferredSampleRate || 48000;
const run = (label, flags) =>
  new Promise(done => {
    let blocks = 0,
      samples = 0,
      first = 0,
      last = 0,
      maxGap = 0;
    const size = rt.openStream(
      null,
      { deviceId: device.id, nChannels: 1 },
      RtAudioFormat.RTAUDIO_SINT16,
      rate,
      FRAMES_PER_BUFFER,
      'check',
      pcm => {
        const now = performance.now();
        if (blocks++ === 0) first = now;
        else {
          samples += pcm.length / 2;
          maxGap = Math.max(maxGap, now - last);
        }
        last = now;
      },
      null,
      flags,
      (type, message) => console.log('  stream message:', type, message),
    );
    const loop = monitorEventLoopDelay({ resolution: 5 });
    loop.enable();
    const cpu = process.cpuUsage();
    rt.start();
    setTimeout(() => {
      const used = process.cpuUsage(cpu);
      loop.disable();
      const late = last - first - (samples / rate) * 1000;
      console.log(
        `${label}: ${size} samples/block, ${(blocks / (RUN_MS / 1000)).toFixed(0)} blocks/s, longest gap ${maxGap.toFixed(0)} ms, ` +
          `sound behind or missing ${late.toFixed(0)} ms, CPU ${((used.user + used.system) / (RUN_MS * 10)).toFixed(0)} %, main thread delay max ${(loop.max / 1e6).toFixed(0)} ms`,
      );
      rt.closeStream();
      setTimeout(done, 300);
    }, RUN_MS);
  });
await run('MINIMIZE_LATENCY (before)', RtAudioStreamFlags.RTAUDIO_MINIMIZE_LATENCY);
await run('SCHEDULE_REALTIME (now)', RtAudioStreamFlags.RTAUDIO_SCHEDULE_REALTIME);
process.exit(0);
