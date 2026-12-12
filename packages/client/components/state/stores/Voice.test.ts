import { describe, expect, test } from "vitest";

import type { State } from "..";

import { Voice } from "./Voice";

describe("Voice store: joinOnDoubleClick", () => {
  const store = new Voice({} as State);

  test("is on by default", () => {
    expect(store.default().joinOnDoubleClick).toBe(true);
    expect(store.clean({}).joinOnDoubleClick).toBe(true);
  });

  test("keeps a stored boolean", () => {
    expect(store.clean({ joinOnDoubleClick: false }).joinOnDoubleClick).toBe(
      false,
    );
  });

  test("ignores values that are not booleans", () => {
    expect(
      store.clean({ joinOnDoubleClick: "false" as unknown as boolean })
        .joinOnDoubleClick,
    ).toBe(true);
  });
});

describe("Voice store: push to talk", () => {
  const store = new Voice({} as State);

  test("defaults to voice activity with a short release delay", () => {
    expect(store.clean({}).inputMode).toBe("voice_activity");
    expect(store.clean({}).pushToTalkReleaseDelay).toBe(200);
  });

  test("keeps valid values and drops bad ones", () => {
    expect(store.clean({ inputMode: "push_to_talk" }).inputMode).toBe(
      "push_to_talk",
    );
    expect(store.clean({ inputMode: "always" as never }).inputMode).toBe(
      "voice_activity",
    );
    expect(
      store.clean({ pushToTalkReleaseDelay: -5 }).pushToTalkReleaseDelay,
    ).toBe(200);
  });
});

describe("Voice store: per-user and screen share volumes", () => {
  test("defaults to 1.0 when unset and preserves 0", () => {
    const data = {
      userVolumes: { u0: 0, uHalf: 0.5 },
      screenShareVolumes: { s0: 0, sHalf: 0.4 },
    };
    const store = new Voice({} as State);
    (store as unknown as { get: () => unknown }).get = () => data;

    expect(store.getUserVolume("missing")).toBe(1.0);
    expect(store.getUserVolume("u0")).toBe(0);
    expect(store.getUserVolume("uHalf")).toBe(0.5);

    expect(store.getScreenShareVolume("missing")).toBe(1.0);
    expect(store.getScreenShareVolume("s0")).toBe(0);
    expect(store.getScreenShareVolume("sHalf")).toBe(0.4);
  });
});
