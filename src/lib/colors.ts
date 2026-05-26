export const ACCENT = "#4fb3a9";
export const ACCENT_DIM = "#3a8a82";
export const BACKGROUND = "#0b0c0e";

export const CLASS_PALETTE = [
  "#e07a5f", // terracotta
  "#81b29a", // sage
  "#f2cc8f", // sand
  "#3d405b", // slate blue
  "#a8dadc", // powder blue
  "#e9c46a", // golden
  "#f4a261", // sandy brown
  "#264653", // dark teal
  "#9c89b8", // lavender
  "#f08080", // light coral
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
