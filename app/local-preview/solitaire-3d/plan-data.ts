// DEV-ONLY PREVIEW — returns 404 in production builds.
// Approximate 3D massing of Solitaire Pallazzo, traced from the architect's
// "Typical Floor Plan" (SOC Planning Studio, 12-10-2024). Units: feet.
// x → right, z → down the sheet. Unit 301 (Building A, top-left) is the
// reference flat; 302/303/304 are mirrors of it around the lift core.

export type RoomType =
  | "bed"
  | "living"
  | "kitchen"
  | "toilet"
  | "utility"
  | "foyer"
  | "balcony"
  | "core"
  | "lift"
  | "stair";

export type Furniture = "bed" | "sofa" | "dining" | "wc";

export interface Room {
  id: string;
  name: string;
  dims?: string;
  type: RoomType;
  x: number;
  z: number;
  w: number;
  d: number;
  furniture?: Furniture;
}

export const ROOM_COLORS: Record<RoomType, string> = {
  bed: "#EADBC0",
  living: "#D9C4A0",
  kitchen: "#CFC3A6",
  toilet: "#BCD0D2",
  utility: "#DCCFB4",
  foyer: "#E6D8BC",
  balcony: "#A88A62",
  core: "#CFCAC0",
  lift: "#8E959C",
  stair: "#B5AEA2",
};

export const ROOM_LEGEND: { type: RoomType; label: string }[] = [
  { type: "bed", label: "Bedrooms" },
  { type: "living", label: "Living" },
  { type: "kitchen", label: "Kitchen & dining" },
  { type: "toilet", label: "Toilets" },
  { type: "balcony", label: "Balconies" },
  { type: "core", label: "Lobby / core" },
];

/** Flat 301 — 3 BHK reference unit. */
export const UNIT_ROOMS: Room[] = [
  { id: "mbed1", name: "Master Bedroom", dims: `10'6" × 14'0"`, type: "bed", x: 0, z: 0, w: 10.5, d: 14, furniture: "bed" },
  { id: "bed2", name: "Bedroom", dims: `10'0" × 10'0"`, type: "bed", x: 11, z: 0, w: 10, d: 10, furniture: "bed" },
  { id: "living", name: "Living Room", dims: `11'0" × 18'8"`, type: "living", x: 21.5, z: 3.5, w: 11, d: 15, furniture: "sofa" },
  { id: "balcony", name: "Balcony", dims: `11'0" × 5'6"`, type: "balcony", x: 21.5, z: -2, w: 11, d: 5.5 },
  { id: "kitdin", name: "Kitchen & Dining", dims: `9'7" × 13'6"`, type: "kitchen", x: 11.5, z: 10.5, w: 9.6, d: 13.5, furniture: "dining" },
  { id: "mbed2", name: "Master Bedroom 2", dims: `10'0" × 13'6"`, type: "bed", x: 33, z: 0, w: 10, d: 13.5, furniture: "bed" },
  { id: "atoilet2", name: "Attached Toilet", dims: `7'0" × 4'0"`, type: "toilet", x: 33, z: 14, w: 7, d: 4, furniture: "wc" },
  { id: "ctoilet", name: "Common Toilet", dims: `6'0" × 4'0"`, type: "toilet", x: 5.5, z: 14.5, w: 6, d: 4, furniture: "wc" },
  { id: "atoilet1", name: "Attached Toilet", dims: `4'6" × 7'5"`, type: "toilet", x: 0.5, z: 14.5, w: 4.5, d: 7.4, furniture: "wc" },
  { id: "wash", name: "Wash Area", dims: `6'0" × 5'10"`, type: "utility", x: 5.5, z: 19, w: 6, d: 5.8 },
  { id: "puja", name: "Puja", type: "utility", x: 21.5, z: 19, w: 3.5, d: 3 },
  { id: "store", name: "Store", type: "utility", x: 25, z: 19, w: 4.5, d: 3 },
  { id: "foyer", name: "Foyer", dims: `11'4" × 3'7"`, type: "foyer", x: 29.5, z: 19, w: 11.3, d: 3.6 },
  { id: "sbal1", name: "Standing Balcony", dims: `2'0" wide`, type: "balcony", x: 0, z: -2, w: 21.5, d: 2 },
  { id: "sbal2", name: "Standing Balcony", dims: `2'0" wide`, type: "balcony", x: 33, z: -2, w: 10, d: 2 },
  { id: "sbal3", name: "Standing Balcony", dims: `2'0" wide`, type: "balcony", x: -2, z: 0, w: 2, d: 14 },
];

/** Shared lift / stair core between the four flats. */
export const CORE_ROOMS: Room[] = [
  { id: "passage", name: "Lift Lobby / Passage", dims: `20'9" × 21'10"`, type: "core", x: 33.4, z: 23.2, w: 19.8, d: 21 },
  { id: "lift1", name: "Lift", dims: `10'7" × 6'0"`, type: "lift", x: 53.4, z: 23.2, w: 10.6, d: 6 },
  { id: "lift2", name: "Lift", dims: `10'7" × 6'0"`, type: "lift", x: 53.4, z: 38.2, w: 10.6, d: 6 },
  { id: "stair", name: "Staircase", type: "stair", x: 17, z: 27.5, w: 16.4, d: 13.2 },
];

/** Mirror axes of the four-flat cluster. */
export const MIRROR_X = 86.6; // x' = MIRROR_X - x
export const MIRROR_Z = 67.4; // z' = MIRROR_Z - z

export const FLOOR_UNITS = [
  { label: "301 – 1401", flipX: false, flipZ: false },
  { label: "302 – 1402", flipX: true, flipZ: false },
  { label: "304 – 1404", flipX: false, flipZ: true },
  { label: "303 – 1403", flipX: true, flipZ: true },
] as const;

export const BUILDINGS = ["A", "B", "C"] as const;
export const BUILDING_SPACING = 92;
export const FLOOR_HEIGHT = 10;
export const UPPER_FLOORS = 14; // G+14

/** Area statement from the drawing (second floor, sq ft). */
export const AREA_STATEMENT = [
  { flat: "201 / 204 (corner)", rca: 899.21, rba: 949.89, aca: 1049.5, aba: 1172.0 },
  { flat: "202 / 203", rca: 899.21, rba: 949.89, aca: 1011.0, aba: 1123.88 },
];
