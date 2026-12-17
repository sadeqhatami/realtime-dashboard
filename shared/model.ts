export interface Sample {
  sequence: number;
  timestamp: string;
  service: string;
  requests: number;
  latencyMs: number;
  errors: number;
}
export type Snapshot = { type: 'snapshot'; samples: Sample[] };
export type Update = { type: 'sample'; sample: Sample };
export type StreamMessage = Snapshot | Update;
export function appendSample(history: Sample[], sample: Sample, limit = 180): Sample[] {
  if (history.some(x => x.sequence === sample.sequence)) return history;
  return [...history, sample].sort((a,b) => a.sequence-b.sequence).slice(-limit);
}
export function parseMessage(raw: string): StreamMessage | undefined {
  try {
    const msg = JSON.parse(raw);
    const valid = (s: any): s is Sample => s && Number.isSafeInteger(s.sequence) &&
      typeof s.timestamp === 'string' && typeof s.service === 'string' &&
      ['requests','latencyMs','errors'].every(k => Number.isFinite(s[k]) && s[k] >= 0);
    if (msg.type === 'sample' && valid(msg.sample)) return msg;
    if (msg.type === 'snapshot' && Array.isArray(msg.samples) && msg.samples.every(valid)) return msg;
  } catch { /* malformed input is ignored */ }
}
