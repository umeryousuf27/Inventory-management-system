export const PROPERTY_TYPES = ["flat", "house", "plot", "shop", "office", "other"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const UNIT_STATUSES = ["available", "reserved", "sold"] as const;
export type UnitStatus = (typeof UNIT_STATUSES)[number];

export const ACTIVITY_ACTIONS = ["listed", "reserved", "sold", "available", "updated"] as const;
export type ActivityAction = (typeof ACTIVITY_ACTIONS)[number];

export const ROLES = ["owner", "manager", "member"] as const;
export type Role = (typeof ROLES)[number];

// Size suggestions (free text; users may type anything). Pakistani real-estate norms.
export const SIZE_SUGGESTIONS = [
  "3 Marla", "5 Marla", "7 Marla", "10 Marla", "1 Kanal",
  "80 sq.yd", "120 sq.yd", "240 sq.yd", "400 sq.yd", "500 sq.yd",
  "2 Bed D/D", "3 Bed D/D", "4 Bed D/D",
] as const;

// Spec Board material look per property type — drives the Swatch tile.
export const TYPE_SWATCH: Record<PropertyType, { label: string; css: string }> = {
  flat:   { label: "Flat / Apartment", css: "#3f5a66" },
  house:  { label: "House", css: "linear-gradient(135deg,#9c7a4e,#8a6a40)" },
  plot:   { label: "Plot", css: "repeating-linear-gradient(45deg,#b9b4a8,#b9b4a8 6px,#b0ab9e 6px,#b0ab9e 12px)" },
  shop:   { label: "Shop", css: "repeating-linear-gradient(0deg,#c98f3f,#c98f3f 9px,#bb7f32 9px,#bb7f32 18px)" },
  office: { label: "Office", css: "#4a4e57" },
  other:  { label: "Other", css: "linear-gradient(180deg,#9aa0a3,#7d8488)" },
};

export const STATUS_LABEL: Record<UnitStatus, string> = {
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
};
