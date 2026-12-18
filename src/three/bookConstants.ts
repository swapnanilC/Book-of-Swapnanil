export const BOOK_DIM = {
  /** Width of a single interior paper page (from spine gutter to fore-edge) */
  PAGE_W: 2.05,
  /** Height of a single interior paper page */
  PAGE_H: 2.86,
  /** Hardcover overhang past the paper block on top, bottom, and fore-edge */
  COVER_OVERHANG: 0.08,
  /** Board width = PAGE_W + COVER_OVERHANG */
  COVER_W: 2.13,
  /** Board height = PAGE_H + COVER_OVERHANG * 2 */
  COVER_H: 3.02,
  /** Physical thickness of front & back leather boards */
  COVER_THICKNESS: 0.075,
  /** Total thickness of the interior paper block */
  BLOCK_THICKNESS: 0.34,
  /** Physical thickness of each turning 3D page mesh */
  LEAF_THICKNESS: 0.0055,
  /** Spine hinge Y height */
  HINGE_Y: 0.075 + 0.34 / 2, // COVER_THICKNESS + BLOCK_THICKNESS / 2 = 0.245
} as const;

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}
