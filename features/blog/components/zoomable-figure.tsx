"use client";

import { Maximize2, X, ZoomIn, ZoomOut } from "lucide-react";
import type { StaticImageData } from "next/image";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

import { FadeImage } from "@/shared/ui/fade-image";

import { zoomScroll, zoomWidth, type ZoomAnchor } from "../lib/zoom";

type ZoomableFigureProps = {
  src: StaticImageData;
  alt: string;
  caption?: string;
  labels: { open: string; close: string; zoomIn: string; zoomOut: string };
};

/** The full-size picture: FadeImage keeps its own ref. */
const pictureOf = (lightbox: HTMLDialogElement | null) =>
  lightbox?.querySelector<HTMLImageElement>(".mk-lightbox-picture") ?? null;

/** The text column's width: the inline image never needs more. */
const inlineSizes = "(min-width: 790px) 740px, 100vw";

/**
 * The kit's Figure: a button around the image opens it full size in a modal
 * `<dialog>`, which follows the figure as in the kit — inside it,
 * `.mk-figure img` would frame the full-size picture too. Escape, a click on the backdrop or ✕ closes it and
 * focus returns to the button; the kit blocks the page's scroll while it is
 * open. A page Next hides after a navigation (`<Activity>`) closes it first:
 * a modal left open there would keep the new page from scrolling and from
 * taking a click. Without scripts the button does nothing and the kit hides
 * its icon.
 *
 * Inside the dialog a click on the picture zooms it once, keeping the
 * clicked point under the cursor (`../lib/zoom`), and the next click fits it
 * back; the dialog then scrolls, and a mouse drags the picture around. The
 * button beside ✕ does the same from the keyboard, towards the centre.
 * Closing the dialog fits the picture again.
 */
export function ZoomableFigure({
  src,
  alt,
  caption,
  labels,
}: ZoomableFigureProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  // A press that starts or ends on the picture (a drag either way) is no
  // click on the backdrop, though the click lands on the dialog.
  const pressedBackdrop = useRef(false);
  const [zoom, setZoom] = useState<{
    width: number;
    anchor: ZoomAnchor;
  } | null>(null);
  // A mouse drag on the zoomed picture pans it; one that moved is no click.
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
    moved: boolean;
  } | null>(null);
  const dragged = useRef(false);

  useLayoutEffect(() => {
    const lightbox = dialog.current;
    return () => lightbox?.close();
  }, []);

  useLayoutEffect(() => {
    const lightbox = dialog.current;
    const image = pictureOf(lightbox);
    if (!zoom || !lightbox || !image) return;
    const box = lightbox.getBoundingClientRect();
    const rect = image.getBoundingClientRect();
    const { left, top } = zoomScroll(
      zoom.anchor,
      {
        left: rect.left - box.left + lightbox.scrollLeft,
        top: rect.top - box.top + lightbox.scrollTop,
        width: rect.width,
        height: rect.height,
      },
      { width: lightbox.clientWidth, height: lightbox.clientHeight },
    );
    lightbox.scrollTo({ left, top, behavior: "instant" });
  }, [zoom]);

  /** Zoom towards a point on the screen, or fit back when zoomed. */
  function toggleZoom(screenX?: number, screenY?: number) {
    const lightbox = dialog.current;
    const image = pictureOf(lightbox);
    if (zoom) {
      setZoom(null);
      return;
    }
    if (!lightbox || !image || !image.naturalWidth) return;
    const box = lightbox.getBoundingClientRect();
    const rect = image.getBoundingClientRect();
    const x = screenX ?? rect.left + rect.width / 2;
    const y = screenY ?? rect.top + rect.height / 2;
    setZoom({
      width: zoomWidth(rect.width, image.naturalWidth, window.devicePixelRatio),
      anchor: {
        x: (x - rect.left) / rect.width,
        y: (y - rect.top) / rect.height,
        screenX: x - box.left,
        screenY: y - box.top,
      },
    });
  }

  return (
    <>
      <figure
        className="mk-figure"
        // The picture's proportions, for the cap on a tall one (web.css).
        style={{ "--figure-ratio": src.width / src.height } as CSSProperties}
      >
        <button
          ref={opener}
          type="button"
          className="mk-figure-zoom"
          aria-label={labels.open}
          onClick={() => dialog.current?.showModal()}
        >
          <FadeImage src={src} alt={alt} sizes={inlineSizes} />
          <span className="mk-figure-zoom-icon">
            <Maximize2 aria-hidden="true" />
          </span>
        </button>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
      <dialog
        ref={dialog}
        className="mk-lightbox"
        aria-label={alt}
        data-zoomed={zoom ? "" : undefined}
        onClose={() => {
          setZoom(null);
          opener.current?.focus();
        }}
        // The dialog fills the viewport; a click outside the picture lands
        // on the dialog itself, which stands for the backdrop.
        onPointerDown={(event) => {
          pressedBackdrop.current = event.target === event.currentTarget;
        }}
        onPointerUp={(event) => {
          if (event.target !== event.currentTarget) {
            pressedBackdrop.current = false;
          }
        }}
        onClick={(event) => {
          if (pressedBackdrop.current && event.target === event.currentTarget) {
            dialog.current?.close();
          }
        }}
      >
        {/* The original file, not the optimiser's srcset: that lists widths
            past the source (1920w for a 1280px picture), the optimiser does
            not upscale, and the browser then reads a smaller natural size,
            which the kit's `width: auto` shows. Lazy in a closed dialog, so
            it loads when opened. */}
        <FadeImage
          src={src}
          alt={alt}
          unoptimized
          draggable={false}
          className="mk-lightbox-picture"
          style={zoom ? { width: zoom.width } : undefined}
          onClick={(event) => {
            if (dragged.current) {
              dragged.current = false;
              return;
            }
            toggleZoom(event.clientX, event.clientY);
          }}
          onPointerDown={(event) => {
            const lightbox = dialog.current;
            if (!zoom || !lightbox || event.pointerType !== "mouse") return;
            drag.current = {
              x: event.clientX,
              y: event.clientY,
              left: lightbox.scrollLeft,
              top: lightbox.scrollTop,
              moved: false,
            };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const lightbox = dialog.current;
            const start = drag.current;
            if (!start || !lightbox) return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (!start.moved && Math.hypot(dx, dy) < 4) return;
            start.moved = true;
            lightbox.dataset.dragging = "";
            lightbox.scrollTo({
              left: start.left - dx,
              top: start.top - dy,
              behavior: "instant",
            });
          }}
          onPointerUp={() => {
            dragged.current = drag.current?.moved ?? false;
            drag.current = null;
            delete dialog.current?.dataset.dragging;
          }}
          onPointerCancel={() => {
            drag.current = null;
            delete dialog.current?.dataset.dragging;
          }}
        />
        {caption && <p className="mk-lightbox-caption">{caption}</p>}
        <button
          type="button"
          className="mk-icon-btn mk-lightbox-zoom"
          aria-label={zoom ? labels.zoomOut : labels.zoomIn}
          onClick={() => toggleZoom()}
        >
          {zoom ? (
            <ZoomOut strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <ZoomIn strokeWidth={1.8} aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          className="mk-icon-btn mk-lightbox-close"
          aria-label={labels.close}
          onClick={() => dialog.current?.close()}
        >
          <X strokeWidth={1.8} aria-hidden="true" />
        </button>
      </dialog>
    </>
  );
}
