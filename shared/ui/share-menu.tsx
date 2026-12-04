"use client";

import {
  ArrowDownToLine,
  Check,
  ChevronDown,
  CircleAlert,
  Copy,
  LinkIcon,
  LoaderCircle,
  Share2,
} from "lucide-react";
import {
  useId,
  useRef,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

import type { Dictionary } from "@/shared/i18n/dictionaries";
import { cn } from "@/shared/lib/cn";
import { shareTargets } from "@/shared/lib/share";
import { BrandGlyph } from "@/shared/ui/brand-glyph";
import { NewTabMark } from "@/shared/ui/external-link";
import { useCopy, type CopyStatus } from "@/shared/ui/use-copy";
import { useDrop } from "@/shared/ui/use-drop";

type ShareMenuProps = {
  /** The page's canonical address — never `location.href`, which may carry
   * a fragment, a query or a preview's host. */
  url: string;
  title: string;
  copy: Dictionary["share"];
  /** `site.newTab`, for the networks' rows. */
  newTab: string;
  /** A post's Markdown copy: its rows open the menu. */
  markdown?: { href: string; file: string };
};

type Copied = "link" | "markdown";

/**
 * The kit's Share: a pill at the right of the breadcrumb row (owner,
 * 2026-12-04; pages canvas 6 · Б, 7 · Г, 8 · В, 9 · В, 10 · В, 11 · А). The
 * main button opens the system share sheet where the browser has one and
 * copies the link otherwise — found out on the press, so nothing moves after
 * the page loads; a dismissed sheet does nothing. It shows a copy's result
 * for 2 s whichever row made it, and a polite live region says it once — the
 * tooltip only shows it. ▾ opens the menu: the Markdown rows on a post, then
 * the link and the networks, each in a new tab. A row closes the menu and
 * returns focus to ▾; Escape and a press outside close it too. The rows are
 * no Tab stops (a menu's arrows move between them), and Tab out closes it.
 */
export function ShareMenu({
  url,
  title,
  copy: text,
  newTab,
  markdown,
}: ShareMenuProps) {
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const menuId = useId();
  const { open, buttonRef, toggle, close, closeToButton } = useDrop({
    query: "all",
    container: box,
  });
  const { status, copy } = useCopy<Copied>();

  const share = async () => {
    if (status.state === "pending") return;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }
    void copy("link", url);
  };

  const fetchMarkdown = (href: string) => async (signal: AbortSignal) => {
    const response = await fetch(href, { signal });
    if (!response.ok) throw new Error(`${href}: HTTP ${response.status}`);
    return response.text();
  };

  // Opened from the keyboard, focus goes to the first row (kit Share).
  const onMore = (event: MouseEvent<HTMLButtonElement>) => {
    const fromKeyboard = event.detail === 0;
    flushSync(toggle);
    if (fromKeyboard && !open) items()[0]?.focus();
  };

  const items = () =>
    Array.from(
      list.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );

  // The menu's arrows: up and down wrap around, Home and End jump.
  const onMenuKey = (event: KeyboardEvent<HTMLUListElement>) => {
    const rows = items();
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const to = {
      ArrowDown: (at + 1) % rows.length,
      ArrowUp: (at - 1 + rows.length) % rows.length,
      Home: 0,
      End: rows.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    rows[to]?.focus();
  };

  // Tab out of the menu closes it: a press outside does too (useDrop).
  // A blur with no new focus (a click Safari does not focus) keeps it.
  const onLeave = (event: FocusEvent<HTMLDivElement>) => {
    const to = event.relatedTarget;
    if (open && to instanceof Node && !box.current?.contains(to)) close();
  };

  const choose = (action?: () => void) => () => {
    closeToButton();
    action?.();
  };

  const result =
    status.state === "copied"
      ? status.what === "link"
        ? text.linkCopied
        : text.markdownCopied
      : status.state === "failed"
        ? text.failed
        : "";

  const mainIcon: Record<CopyStatus<Copied>["state"], ReactNode> = {
    idle: <Share2 aria-hidden="true" />,
    pending: <LoaderCircle aria-hidden="true" />,
    copied: <Check aria-hidden="true" />,
    failed: <CircleAlert aria-hidden="true" />,
  };

  return (
    <div ref={box} className="mk-share" onBlur={onLeave}>
      <div className="mk-share-split">
        <button
          type="button"
          className={cn(
            "mk-share-btn mk-share-main",
            status.state === "pending" && "is-busy",
            status.state === "copied" && "is-copied",
            status.state === "failed" && "is-failed",
          )}
          aria-label={text.share}
          aria-busy={status.state === "pending" || undefined}
          onClick={share}
        >
          {mainIcon[status.state]}
        </button>
        <span className="mk-share-div" aria-hidden="true" />
        <button
          ref={buttonRef}
          type="button"
          className="mk-share-btn mk-share-more"
          aria-label={text.more}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={onMore}
        >
          <ChevronDown aria-hidden="true" />
        </button>
      </div>
      <span
        className={cn("mk-tooltip", result && "is-open")}
        aria-hidden="true"
      >
        {result || text.share}
      </span>
      <span className="mk-sr" aria-live="polite">
        {result}
      </span>
      <div className={cn("mk-drop", open && "is-open")}>
        <div>
          <ul
            ref={list}
            id={menuId}
            className="mk-filter-list mk-glass mk-share-list"
            role="menu"
            aria-label={text.more}
            onKeyDown={onMenuKey}
          >
            {markdown && (
              <>
                <li role="none">
                  <button
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    onClick={choose(
                      () => void copy("markdown", fetchMarkdown(markdown.href)),
                    )}
                  >
                    <Copy aria-hidden="true" />
                    <span>{text.copyMarkdown}</span>
                  </button>
                </li>
                <li role="none">
                  <a
                    href={markdown.href}
                    download={markdown.file}
                    role="menuitem"
                    tabIndex={-1}
                    onClick={choose()}
                  >
                    <ArrowDownToLine aria-hidden="true" />
                    <span>{text.downloadMarkdown}</span>
                  </a>
                </li>
                <li className="mk-share-sep" role="separator" />
              </>
            )}
            <li role="none">
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={choose(() => void copy("link", url))}
              >
                <LinkIcon aria-hidden="true" />
                <span>{text.copyLink}</span>
              </button>
            </li>
            {shareTargets(url, title).map(({ network, name, href }) => (
              <li key={network} role="none">
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  tabIndex={-1}
                  onClick={choose()}
                >
                  <BrandGlyph brand={network} />
                  <span>{name}</span>
                  <NewTabMark label={newTab} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
