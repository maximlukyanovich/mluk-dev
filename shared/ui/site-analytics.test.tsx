import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Children, isValidElement, type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SiteAnalytics } from "./site-analytics";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("SiteAnalytics", () => {
  it("renders both trackers in a Vercel build", () => {
    vi.stubEnv("VERCEL", "1");
    const fragment = SiteAnalytics() as ReactElement<{
      children: React.ReactNode;
    }>;
    const types = Children.toArray(fragment.props.children)
      .filter(isValidElement)
      .map((child) => child.type);
    expect(types).toEqual([Analytics, SpeedInsights]);
  });

  it("renders nothing outside Vercel", () => {
    vi.stubEnv("VERCEL", undefined);
    expect(SiteAnalytics()).toBeNull();
  });
});
