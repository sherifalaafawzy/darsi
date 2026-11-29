/** A practice copy of a home router (cyber-h2 lesson 4): nine devices, seven doors left open. Pure data, no words. */
export interface Device { id: string; name: string; ours: boolean }

/** The router's list: seven are the family's (the family list), two are not (android-8f3c is a visitor's, Galaxy-A12 is nobody's). */
export const DEVICES: readonly Device[] = [
  { id: "tv", name: "Living-TV", ours: true },
  { id: "laptop", name: "My-laptop", ours: true },
  { id: "phone", name: "My-phone", ours: true },
  { id: "android", name: "android-8f3c", ours: false },
  { id: "ziad", name: "Ziad-phone", ours: true },
  { id: "mum", name: "Mum-laptop", ours: true },
  { id: "dad", name: "Dad-phone", ours: true },
  { id: "grandpa", name: "Grandpa-tablet", ours: true },
  { id: "galaxy", name: "Galaxy-A12", ours: false },
];

export type Security = "wpa2" | "mixed" | "wpa3";
export interface Settings {
  security: Security; wifiPass: "weak" | "words"; wps: boolean; admin: "default" | "changed"; firmware: "old" | "new";
  remote: boolean; guest: boolean; apart: boolean; tvOnGuest: boolean; hideName: boolean;
}

/** How the router starts: WPA2, the password "12345678", WPS on, the admin password it shipped with, 2023 firmware, remote management on, no guest network. */
export const START: Settings = { security: "wpa2", wifiPass: "weak", wps: true, admin: "default", firmware: "old", remote: true, guest: false, apart: false, tvOnGuest: false, hideName: false };

export type Door = "security" | "pass" | "wps" | "admin" | "firmware" | "remote" | "guest";
export const DOORS: readonly Door[] = ["security", "pass", "wps", "admin", "firmware", "remote", "guest"];

/** The doors still open. Hiding the network's name is not one of them: it changes nothing. */
export function openDoors(s: Settings): Door[] {
  const open: Door[] = [];
  if (s.security === "wpa2") open.push("security");
  if (s.wifiPass === "weak") open.push("pass");
  if (s.wps) open.push("wps");
  if (s.admin === "default") open.push("admin");
  if (s.firmware === "old") open.push("firmware");
  if (s.remote) open.push("remote");
  if (!(s.guest && s.apart && s.tvOnGuest)) open.push("guest");
  return open;
}

/** After the password changes, the family's devices join again with the new passphrase; the other two drop off. */
export function afterPassword(s: Settings): { rejoin: string[]; dropped: string[] } {
  if (s.wifiPass !== "words") return { rejoin: [], dropped: [] };
  return { rejoin: DEVICES.filter((d) => d.ours).map((d) => d.name), dropped: DEVICES.filter((d) => !d.ours).map((d) => d.name) };
}

/** Each device is right when its mark matches the family list. */
export function markRight(d: Device, mark: "ours" | "check" | undefined): boolean {
  return mark !== undefined && (mark === "ours") === d.ours;
}
