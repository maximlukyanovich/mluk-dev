/** Where a click landed on the fitted picture, as a share of its size, and
 * where it was on the screen: the zoomed picture keeps that point under it. */
export type ZoomAnchor = {
  /** 0–1 across the picture. */
  x: number;
  /** 0–1 down the picture. */
  y: number;
  /** The point on the screen, CSS px from the dialog's left and top. */
  screenX: number;
  screenY: number;
};

/**
 * The zoomed picture's width in CSS px: twice its fitted width, or the file's
 * own pixels one to one on this screen when that is larger — a phone's
 * fitted picture is narrow, a 3200 px file on a 1x screen is wider still.
 */
export function zoomWidth(
  fittedWidth: number,
  naturalWidth: number,
  pixelRatio: number,
): number {
  return Math.round(
    Math.max(fittedWidth * 2, naturalWidth / Math.max(pixelRatio, 1)),
  );
}

/**
 * The dialog's scroll position that puts the anchor's point of the zoomed
 * picture under the spot it was clicked at — clamped to what the dialog can
 * scroll. `picture` is the zoomed picture's box in the dialog's scrolled
 * content, `view` the dialog's visible size.
 */
export function zoomScroll(
  anchor: ZoomAnchor,
  picture: { left: number; top: number; width: number; height: number },
  view: { width: number; height: number },
): { left: number; top: number } {
  const clamp = (value: number, max: number) =>
    Math.round(Math.min(Math.max(value, 0), Math.max(max, 0)));
  return {
    left: clamp(
      picture.left + anchor.x * picture.width - anchor.screenX,
      picture.left + picture.width - view.width,
    ),
    top: clamp(
      picture.top + anchor.y * picture.height - anchor.screenY,
      picture.top + picture.height - view.height,
    ),
  };
}

/** A CSS time (`.2s`, `200ms`) in ms; 200 when it is not one. The build's
 * CSS minifier rewrites a token's time: `200ms` ships as `.2s`. */
export function milliseconds(time: string): number {
  const value = parseFloat(time);
  if (Number.isNaN(value)) return 200;
  return time.trim().endsWith("ms") ? value : value * 1000;
}
