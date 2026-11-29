/**
 * TCP or UDP?: ten packets cross a link with a round trip (RTT) of 20, 50 or 100 ms. TCP shakes hands (one RTT), sends
 * the packets and waits for acknowledgements, and sends again whatever has none, one more RTT each round. UDP just
 * sends: it arrives after one way (RTT / 2) and what was lost is gone.
 */
export const PACKETS = 10;
export type Loss = 0 | 10 | 30;
export const LOSSES: Loss[] = [0, 10, 30];
export const RTTS = [20, 50, 100] as const;
/** The packets still missing after each round of sending: the first entry is what the first send loses. */
export const LOST_ROUNDS: Record<Loss, number[][]> = { 0: [[]], 10: [[4], []], 30: [[4, 6, 9], [9], []] };
/** A call carries 20 ms of sound in each packet. */
export const SOUND_MS = 20;

export type Proto = "tcp" | "udp";
export interface Event { t: number; kind: "hello" | "back" | "ready" | "send" | "ack"; packets: number[] }
export interface Result { proto: Proto; delivered: number; time: number; lost: number[]; events: Event[]; gap: number }

const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

export function run(proto: Proto, loss: Loss, rtt: number): Result {
  const rounds = LOST_ROUNDS[loss];
  if (proto === "udp") {
    const lost = rounds[0];
    return { proto, delivered: PACKETS - lost.length, time: rtt / 2, lost, events: [{ t: 0, kind: "send", packets: range(PACKETS) }], gap: lost.length * SOUND_MS };
  }
  const events: Event[] = [{ t: 0, kind: "hello", packets: [] }, { t: rtt / 2, kind: "back", packets: [] }, { t: rtt, kind: "ready", packets: [] }];
  let sending = range(PACKETS);
  rounds.forEach((lostAfter, i) => {
    const t = rtt * (1 + i);
    events.push({ t, kind: "send", packets: sending });
    events.push({ t: t + rtt, kind: "ack", packets: sending.filter((p) => !lostAfter.includes(p)) });
    sending = lostAfter;
  });
  // The sound after a lost packet waits one round trip for each round of sending it again.
  return { proto, delivered: PACKETS, time: rtt * (1 + rounds.length), lost: [], events, gap: rtt * (rounds.length - 1) };
}
/** "1–3, 5–10" for a list of numbers in order. */
export function spans(list: number[]): string {
  const out: string[] = [];
  for (let i = 0; i < list.length;) {
    let j = i;
    while (j + 1 < list.length && list[j + 1] === list[j] + 1) j++;
    out.push(j > i ? `${list[i]}–${list[j]}` : `${list[i]}`);
    i = j + 1;
  }
  return out.join(", ");
}
