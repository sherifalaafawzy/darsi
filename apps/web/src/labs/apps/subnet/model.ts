/**
 * Inside your home network: the router's DHCP lends each device that joins the next private address (from .100, for 24
 * hours); its NAT sends everyone out under one public address and writes a row per conversation, so each reply goes
 * back to the device that asked. All addresses are from ranges set aside for examples (RFC 5737) or private use.
 */
export interface Plan { id: "home" | "school"; prefix: string; first: number; gateway: string; pub: string; devices: string[] }
export const PLANS: Plan[] = [
  { id: "home", prefix: "192.168.1.", first: 100, gateway: "192.168.1.1", pub: "203.0.113.50", devices: ["tv", "laptop", "ziad", "tablet", "work", "mine", "father"] },
  { id: "school", prefix: "10.20.0.", first: 50, gateway: "10.20.0.1", pub: "198.51.100.77", devices: ["pc1", "pc2", "teacher", "printer"] },
];
export const LEASE_HOURS = 24, PRIVATE_PORT = 51000, FIRST_TICKET = 62001, MOBILE_ADDRESS = "100.72.15.9";

export interface Row { device: string; ticket: number }
export interface Net { joined: string[]; rows: Row[]; mobile: boolean }
export const empty = (): Net => ({ joined: [], rows: [], mobile: false });

export const address = (p: Plan, n: Net, device: string) => {
  const i = n.joined.indexOf(device);
  return i < 0 ? null : `${p.prefix}${p.first + i}`;
};
export const join = (n: Net, device: string): Net => (n.joined.includes(device) ? n : { ...n, joined: [...n.joined, device] });
/** A device opens video.example: NAT writes a row (one per device), the next free public ticket. */
export const visit = (n: Net, device: string): Net => (!n.joined.includes(device) || n.rows.some((r) => r.device === device) ? n : { ...n, rows: [...n.rows, { device, ticket: FIRST_TICKET + n.rows.length }] });
/** A reply arrives for this public ticket: which device gets it, or null when no row matches (it is dropped). */
export const reply = (n: Net, ticket: number) => n.rows.find((r) => r.ticket === ticket)?.device ?? null;

export type Kind = "private" | "shared" | "public" | "linklocal";
/** Which kind of IPv4 address this is: private (RFC 1918), shared by a mobile company (RFC 6598), self-assigned, or public. */
export function kindOf(ip: string): Kind {
  const [a, b] = ip.split(".").map(Number);
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return "private";
  if (a === 100 && b >= 64 && b <= 127) return "shared";
  if (a === 169 && b === 254) return "linklocal";
  return "public";
}
