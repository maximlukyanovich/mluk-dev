"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** How long a copy's result stays shown (kit CodeBlock, Share). */
export const resultFor = 2000;

/** What a copy button shows: one value, never two flags at once. */
export type CopyStatus<What extends string> =
  | { state: "idle" }
  | { state: "pending"; what: What }
  | { state: "copied"; what: What }
  | { state: "failed"; what: What };

/** The text itself, or a request for it that a leaving page cancels. */
export type CopySource = string | ((signal: AbortSignal) => Promise<string>);

/**
 * Copies text to the clipboard and keeps the result for 2 s: `copied` or
 * `failed`, then `idle`; another copy restarts the 2 s. Text that has to be
 * fetched first shows `pending`, and presses meanwhile are ignored. A page
 * Next hides after a navigation (`<Activity>`) drops the result with its
 * timer and cancels the request, so a late answer changes nothing
 * (node_modules/next/dist/docs/01-app/02-guides/preserving-ui-state.md).
 * `what` names the copy, for a button that copies more than one thing.
 */
export function useCopy<What extends string = "text">() {
  const [status, setStatus] = useState<CopyStatus<What>>({ state: "idle" });
  const timer = useRef<number | undefined>(undefined);
  const request = useRef<AbortController | null>(null);
  // Bumped when the page is hidden: a copy started before it is stale.
  const epoch = useRef(0);

  useLayoutEffect(
    () => () => {
      epoch.current += 1;
      window.clearTimeout(timer.current);
      request.current?.abort();
      request.current = null;
      setStatus({ state: "idle" });
    },
    [],
  );

  const show = (next: CopyStatus<What>) => {
    setStatus(next);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => setStatus({ state: "idle" }),
      resultFor,
    );
  };

  const copy = async (what: What, source: CopySource) => {
    if (request.current) return;
    // No clipboard outside a secure context (http by a LAN address): fail
    // at once, before a fetch whose text could go nowhere.
    if (!navigator.clipboard) {
      show({ state: "failed", what });
      return;
    }
    const started = epoch.current;
    let write: Promise<void>;
    if (typeof source === "string") {
      write = navigator.clipboard.writeText(source);
    } else {
      const controller = new AbortController();
      request.current = controller;
      window.clearTimeout(timer.current);
      setStatus({ state: "pending", what });
      write = writeLater(source(controller.signal)).finally(() => {
        if (request.current === controller) request.current = null;
      });
    }
    try {
      await write;
    } catch {
      if (epoch.current === started) show({ state: "failed", what });
      return;
    }
    if (epoch.current === started) show({ state: "copied", what });
  };

  return { status, copy };
}

/**
 * Writes text that is still on its way. Safari lets a page write to the
 * clipboard only within the press, which an `await fetch` outlives: a
 * `ClipboardItem` takes the promise during the press and the browser waits
 * for it. Without `ClipboardItem` the text is awaited and written as is.
 */
async function writeLater(text: Promise<string>): Promise<void> {
  if (typeof ClipboardItem === "undefined" || !navigator.clipboard.write) {
    await navigator.clipboard.writeText(await text);
    return;
  }
  const blob = text.then((value) => new Blob([value], { type: "text/plain" }));
  // A failed request rejects the write below; this keeps the blob's own
  // rejection from being reported as unhandled.
  blob.catch(() => {});
  await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
}
