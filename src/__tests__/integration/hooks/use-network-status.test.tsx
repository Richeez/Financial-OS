import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useNetworkStatus } from "@/hooks/use-network-status";

describe("useNetworkStatus", () => {
  let online = true;

  beforeEach(() => {
    online = true;

    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      get: () => online,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns the initial online state", () => {
    const { result } = renderHook(() => useNetworkStatus());

    expect(result.current.isOnline).toBe(true);
  });

  it("returns the initial offline state", () => {
    online = false;

    const { result } = renderHook(() => useNetworkStatus());

    expect(result.current.isOnline).toBe(false);
  });

  it("updates to offline when the offline event fires", () => {
    const { result } = renderHook(() => useNetworkStatus());

    act(() => {
      online = false;
      window.dispatchEvent(new Event("offline"));
    });

    expect(result.current.isOnline).toBe(false);
  });

  it("updates to online when the online event fires", () => {
    online = false;

    const { result } = renderHook(() => useNetworkStatus());

    expect(result.current.isOnline).toBe(false);

    act(() => {
      online = true;
      window.dispatchEvent(new Event("online"));
    });

    expect(result.current.isOnline).toBe(true);
  });

  it("handles repeated connectivity changes", () => {
    const { result } = renderHook(() => useNetworkStatus());

    act(() => {
      online = false;
      window.dispatchEvent(new Event("offline"));
    });

    expect(result.current.isOnline).toBe(false);

    act(() => {
      online = true;
      window.dispatchEvent(new Event("online"));
    });

    expect(result.current.isOnline).toBe(true);

    act(() => {
      online = false;
      window.dispatchEvent(new Event("offline"));
    });

    expect(result.current.isOnline).toBe(false);
  });

  it("synchronizes the initial state with navigator.onLine on mount", () => {
    online = false;

    const { result } = renderHook(() => useNetworkStatus());

    expect(result.current.isOnline).toBe(false);
  });

  it("removes connectivity event listeners on unmount", () => {
    const removeListener = vi.spyOn(window, "removeEventListener");

    const { unmount } = renderHook(() => useNetworkStatus());

    unmount();

    expect(removeListener).toHaveBeenCalledWith("online", expect.any(Function));

    expect(removeListener).toHaveBeenCalledWith(
      "offline",
      expect.any(Function),
    );
  });

  it("does not update state after unmount", () => {
    const { result, unmount } = renderHook(() => useNetworkStatus());

    unmount();

    act(() => {
      online = false;
      window.dispatchEvent(new Event("offline"));
    });

    expect(result.current.isOnline).toBe(true);
  });
});
