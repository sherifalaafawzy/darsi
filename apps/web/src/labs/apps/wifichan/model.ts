/**
 * Wi-Fi that works: the signal a phone hears (dBm, a minus number: closer to zero is stronger) depends on the walls
 * between it and the router; the speed it gets on 2.4 GHz depends on how many neighbours' networks overlap its channel
 * and how busy they are. Channels fewer than five apart overlap.
 */
export type Room = "living" | "kitchen" | "bedroom";
export type Place = "living" | "hallway";
export const ROOMS: Room[] = ["living", "kitchen", "bedroom"];
/** [2.4 GHz, 5 GHz] in dBm for the phone in each room. */
export const SIGNAL: Record<Place, Record<Room, [number, number]>> = {
  living: { living: [-45, -51], kitchen: [-58, -66], bedroom: [-69, -79] },
  hallway: { living: [-54, -60], kitchen: [-57, -65], bedroom: [-55, -63] },
};
export type Quality = "good" | "fair" | "weak" | "drops";
/** −67 or better is good for smooth video; to −70 is fair; to −80 is weak; below that, connections drop. */
export const quality = (dbm: number): Quality => (dbm >= -67 ? "good" : dbm >= -70 ? "fair" : dbm >= -80 ? "weak" : "drops");

export const NEIGHBOURS = [1, 6, 6, 6, 11, 3];
export const CHANNELS = [1, 6, 11];
export const overlaps = (channel: number, others = NEIGHBOURS) => others.filter((n) => Math.abs(channel - n) < 5).length;
export type Time = "morning" | "evening";
/** The router's 2.4 GHz rate on a quiet channel, in Mbps. */
export const TOP = 72;
/** How much of the air time is left: each overlapping neighbour takes a share, a full one at nine in the evening, a quarter by day. */
export const airShare = (channel: number, time: Time) => 1 / (1 + overlaps(channel) * (time === "evening" ? 1 : 0.25));
export const speed = (channel: number, time: Time) => TOP * airShare(channel, time);
