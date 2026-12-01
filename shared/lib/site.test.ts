import { describe, expect, it } from "vitest";

import {
  channelOrder,
  channels,
  inChannelOrder,
  mailHref,
  ownerEmail,
} from "./site";

describe("mailHref", () => {
  it("gives no link while the address is a placeholder", () => {
    expect(mailHref("[email]")).toBeNull();
  });

  it("links a real address", () => {
    expect(mailHref("hi@mluk.dev")).toBe("mailto:hi@mluk.dev");
  });

  it("is where the email channel takes its link from", () => {
    expect(channels.email.href).toBe(mailHref(ownerEmail));
  });
});

describe("channelOrder", () => {
  it("names each channel once", () => {
    expect(new Set(channelOrder).size).toBe(channelOrder.length);
  });
});

describe("inChannelOrder", () => {
  it("puts the ids in the channels' order, whatever order they came in", () => {
    expect(inChannelOrder(["github", "email", "linkedin"])).toEqual([
      "email",
      "linkedin",
      "github",
    ]);
  });

  it("gives each id once", () => {
    expect(inChannelOrder(["telegram", "github", "telegram"])).toEqual([
      "github",
      "telegram",
    ]);
  });
});
