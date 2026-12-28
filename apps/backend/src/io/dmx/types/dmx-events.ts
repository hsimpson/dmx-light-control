import { DmxValue, ManualDmxValue } from './dmx.types';

export type DmxEvents = {
  /** Already applied to the universe. Listeners broadcast or transmit these deltas. */
  'dmx.channelValues': DmxValue[];
  /** Request to write the manual layer. DmxSendService applies this and emits dmx.channelValues. */
  'dmx.manualValues': ManualDmxValue[];
  /** Scales every intensity channel of the output, 0 to 1. DmxSendService applies it and emits dmx.channelValues. */
  'dmx.grandMaster': { level: number };
};
