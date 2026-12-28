export type PackagingTypeId =
  | "box"
  | "rigid-box"
  | "pillow-box"
  | "tin"
  | "canister"
  | "bottle-label"
  | "sleeve"
  | "standup-pouch"
  | "coffee-bag";

export interface PackagingType {
  id: PackagingTypeId;
  name: string;
  category: string;
  description: string;
  defaultDims: {
    width: number;
    height: number;
    depth: number;
    lidHeight: number;
  };
  hasDepth: boolean;
  hasLid: boolean;
}

export const PACKAGING_TYPES: PackagingType[] = [
  {
    id: "box",
    name: "Box Packaging",
    category: "Cartons",
    description:
      "Standard tuck-end folding carton with front, back, sides, and flaps.",
    defaultDims: { width: 90, height: 140, depth: 60, lidHeight: 35 },
    hasDepth: true,
    hasLid: false,
  },
  {
    id: "rigid-box",
    name: "Rigid Gift Box",
    category: "Luxury",
    description:
      "Two-piece telescoping gift box with separate lid height.",
    defaultDims: { width: 120, height: 100, depth: 80, lidHeight: 45 },
    hasDepth: true,
    hasLid: true,
  },
  {
    id: "pillow-box",
    name: "Pillow Box",
    category: "Cartons",
    description:
      "Curved tuck-flap pillow mailer for cosmetics and accessories.",
    defaultDims: { width: 110, height: 150, depth: 40, lidHeight: 25 },
    hasDepth: true,
    hasLid: false,
  },
  {
    id: "tin",
    name: "Metal Tin",
    category: "Containers",
    description: "Cylindrical metal tin wrap label with top lid face.",
    defaultDims: { width: 100, height: 85, depth: 100, lidHeight: 25 },
    hasDepth: true,
    hasLid: true,
  },
  {
    id: "canister",
    name: "Canister",
    category: "Containers",
    description:
      "Tall cylindrical canister with wrap-around body & lid sticker.",
    defaultDims: { width: 85, height: 165, depth: 85, lidHeight: 30 },
    hasDepth: true,
    hasLid: true,
  },
  {
    id: "bottle-label",
    name: "Bottle Label",
    category: "Labels",
    description:
      "Front & back wrap-around label dieline for jars and bottles.",
    defaultDims: { width: 160, height: 95, depth: 0, lidHeight: 0 },
    hasDepth: false,
    hasLid: false,
  },
  {
    id: "sleeve",
    name: "Sleeve / Belly Band",
    category: "Wraps",
    description:
      "Sliding paper sleeve wrapping around a tray or product box.",
    defaultDims: { width: 100, height: 70, depth: 50, lidHeight: 0 },
    hasDepth: true,
    hasLid: false,
  },
  {
    id: "standup-pouch",
    name: "Stand-Up Pouch",
    category: "Flexible",
    description:
      "Doypack stand-up pouch with front, back, and bottom gusset.",
    defaultDims: { width: 130, height: 190, depth: 60, lidHeight: 0 },
    hasDepth: true,
    hasLid: false,
  },
  {
    id: "coffee-bag",
    name: "Coffee Bag (Gusseted)",
    category: "Flexible",
    description:
      "Flat-bottom coffee bag with front, back, and side gussets.",
    defaultDims: { width: 100, height: 210, depth: 65, lidHeight: 0 },
    hasDepth: true,
    hasLid: false,
  },
];