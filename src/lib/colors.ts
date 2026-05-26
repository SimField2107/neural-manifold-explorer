export const PAPER = "#f4f1e8";
export const PAPER_LIGHT = "#faf8f3";
export const INK = "#1f2937";
export const INK_SOFT = "#4b5563";
export const CYAN = "#3a7ca5";
export const CYAN_SOFT = "#c8d8e2";
export const RULE_FADED = "#d4c9a8";
export const OXBLOOD = "#c25450";

export const CLASS_PALETTE = [
  "#2A4858", // deep teal
  "#A03830", // brick red
  "#D17A22", // ochre
  "#5B6F3E", // olive
  "#3C6478", // navy
  "#7F3D6B", // plum
  "#A28330", // mustard
  "#6B4C2A", // umber
  "#4D7A85", // slate blue
  "#8C4A2B", // rust
] as const;

export function getClassColor(classIndex: number): string {
  return CLASS_PALETTE[classIndex % CLASS_PALETTE.length];
}

export function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return [1, 1, 1];
  return [
    parseInt(result[1], 16) / 255,
    parseInt(result[2], 16) / 255,
    parseInt(result[3], 16) / 255,
  ];
}

export function hexToThreeColor(hex: string): number {
  return parseInt(hex.replace("#", ""), 16);
}
