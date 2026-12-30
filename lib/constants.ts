export const CATEGORIES = [
  "construction",
  "electrical",
  "plumbing",
  "office",
  "marketing",
  "furniture",
  "other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const UNITS = [
  "bags",
  "pieces",
  "boxes",
  "kg",
  "sqft",
  "meters",
  "liters",
  "sets",
] as const;
export type Unit = (typeof UNITS)[number];

export const ROLES = ["owner", "manager", "member"] as const;
export type Role = (typeof ROLES)[number];

export const MOVEMENT_TYPES = ["in", "out", "adjustment"] as const;
export type MovementType = (typeof MOVEMENT_TYPES)[number];

// Swatch material look per category — drives the Spec Board tiles.
export const CATEGORY_SWATCH: Record<Category, { label: string; css: string; ink: string }> = {
  construction: { label: "Construction", css: "repeating-linear-gradient(45deg,#b9b4a8,#b9b4a8 6px,#b0ab9e 6px,#b0ab9e 12px)", ink: "#201f1c" },
  electrical:   { label: "Electrical",   css: "linear-gradient(90deg,#7a4a2a,#6d421f)", ink: "#f4ece2" },
  plumbing:     { label: "Plumbing",     css: "#3f5a66", ink: "#eaf1f3" },
  office:       { label: "Office",       css: "#4a4e57", ink: "#eef0f3" },
  marketing:    { label: "Marketing",    css: "#2f3f52", ink: "#eaf0f6" },
  furniture:    { label: "Furniture",    css: "linear-gradient(135deg,#9fb6ba,#c4d2d2)", ink: "#1c2426" },
  other:        { label: "Other",        css: "repeating-linear-gradient(0deg,#c98f3f,#c98f3f 9px,#bb7f32 9px,#bb7f32 18px)", ink: "#201f1c" },
};
