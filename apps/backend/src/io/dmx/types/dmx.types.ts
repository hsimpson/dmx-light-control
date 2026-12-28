export type DmxValue = {
  channel: number;
  value: number;
};

/** `resting`: only a slider's lowest position, so on LTP channels a running function wins over it. */
export type ManualDmxValue = DmxValue & { resting?: boolean };
