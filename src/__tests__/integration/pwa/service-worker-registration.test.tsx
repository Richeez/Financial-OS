import { ServiceWorkerRegistration } from "@/components/pwa/ServiceWorkerRegistration";
import { render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  register: vi.fn(),
  update: vi.fn(),
  addRegistrationListener: vi.fn(),
  addWorkerListener: vi.fn(),
  registration: {
    installing: null as null | {
      addEventListener: typeof vi.fn;
      state: string;
    },
    update: vi.fn(),
    addEventListener: vi.fn(),
  },
}));

vi.mock(
  "@/components/pwa/ServiceWorkerRegistration",
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import("@/components/pwa/ServiceWorkerRegistration")
      >();

    return actual;
  },
);

describe("ServiceWorkerRegistration", () => {
  const originalNodeEnv = process.env.NODE_ENV;

  let serviceWorkerDescriptor: PropertyDescriptor | undefined;

  beforeEach(() => {
    vi.clearAllMocks();

    mocks.registration.installing = null;

    mocks.register.mockResolvedValue(mocks.registration);
    mocks.registration.update.mockResolvedValue(undefined);

    serviceWorkerDescriptor = Object.getOwnPropertyDescriptor(
      navigator,
      "serviceWorker",
    );
  });

  afterEach(() => {
    if (serviceWorkerDescriptor) {
      Object.defineProperty(
        navigator,
        "serviceWorker",
        serviceWorkerDescriptor,
      );
    } else {
      Reflect.deleteProperty(navigator, "serviceWorker");
    }

    vi.stubEnv("NODE_ENV", originalNodeEnv);
    vi.restoreAllMocks();
  });

  function mockServiceWorker(controller: ServiceWorker | null = null) {
    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: {
        register: mocks.register,
        controller,
      },
    });
  }

  it("does not register a service worker in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    mockServiceWorker();

    render(<ServiceWorkerRegistration />);

    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("does not register when service workers are unsupported", () => {
    vi.stubEnv("NODE_ENV", "production");

    Reflect.deleteProperty(navigator, "serviceWorker");

    render(<ServiceWorkerRegistration />);

    expect(mocks.register).not.toHaveBeenCalled();
  });

  it("registers the service worker with the expected options in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    mockServiceWorker();

    render(<ServiceWorkerRegistration />);

    await waitFor(() => {
      expect(mocks.register).toHaveBeenCalledWith("/sw.js", {
        scope: "/",
        updateViaCache: "none",
      });
    });

    expect(mocks.registration.update).toHaveBeenCalledOnce();
  });

  it("checks for updates after successful registration", async () => {
    vi.stubEnv("NODE_ENV", "production");
    mockServiceWorker();

    render(<ServiceWorkerRegistration />);

    await waitFor(() => {
      expect(mocks.registration.update).toHaveBeenCalledOnce();
    });
  });

  it("logs an error when registration fails", async () => {
    const error = new Error("Registration failed");
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    vi.stubEnv("NODE_ENV", "production");
    mocks.register.mockRejectedValueOnce(error);
    mockServiceWorker();

    render(<ServiceWorkerRegistration />);

    await waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith(
        "Service worker registration failed:",
        error,
      );
    });

    expect(mocks.registration.update).not.toHaveBeenCalled();
  });

  it("logs an error when the update check fails", async () => {
    const error = new Error("Update failed");
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    vi.stubEnv("NODE_ENV", "production");
    mocks.registration.update.mockRejectedValueOnce(error);
    mockServiceWorker();

    render(<ServiceWorkerRegistration />);

    await waitFor(() => {
      expect(consoleError).toHaveBeenCalledWith(
        "Service worker registration failed:",
        error,
      );
    });
  });

  it("registers an updatefound listener after checking for updates", async () => {
    vi.stubEnv("NODE_ENV", "production");
    mockServiceWorker();

    render(<ServiceWorkerRegistration />);

    await waitFor(() => {
      expect(mocks.registration.addEventListener).toHaveBeenCalledWith(
        "updatefound",
        expect.any(Function),
      );
    });
  });

  it("logs when a new service worker is installed while the app is controlled", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});

    const installingWorker = {
      state: "installing",
      addEventListener: vi.fn(),
    };

    mocks.registration.installing = installingWorker;

    vi.stubEnv("NODE_ENV", "production");
    mockServiceWorker({} as ServiceWorker);

    render(<ServiceWorkerRegistration />);

    await waitFor(() => {
      expect(mocks.registration.addEventListener).toHaveBeenCalledWith(
        "updatefound",
        expect.any(Function),
      );
    });

    const updateFound = mocks.registration.addEventListener.mock.calls.find(
      ([event]) => event === "updatefound",
    )?.[1] as (() => void) | undefined;

    expect(updateFound).toBeDefined();

    updateFound?.();

    expect(installingWorker.addEventListener).toHaveBeenCalledWith(
      "statechange",
      expect.any(Function),
    );

    const stateChange = installingWorker.addEventListener.mock.calls.find(
      ([event]) => event === "statechange",
    )?.[1] as (() => void) | undefined;

    installingWorker.state = "installed";
    stateChange?.();

    expect(info).toHaveBeenCalledWith(
      "A new Financial OS version is available.",
    );
  });

  it("does not log an update when the app is not yet controlled", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});

    const installingWorker = {
      state: "installing",
      addEventListener: vi.fn(),
    };

    mocks.registration.installing = installingWorker;

    vi.stubEnv("NODE_ENV", "production");
    mockServiceWorker(null);

    render(<ServiceWorkerRegistration />);

    await waitFor(() => {
      expect(mocks.registration.addEventListener).toHaveBeenCalled();
    });

    const updateFound = mocks.registration.addEventListener.mock.calls.find(
      ([event]) => event === "updatefound",
    )?.[1] as (() => void) | undefined;

    updateFound?.();

    const stateChange = installingWorker.addEventListener.mock.calls.find(
      ([event]) => event === "statechange",
    )?.[1] as (() => void) | undefined;

    installingWorker.state = "installed";
    stateChange?.();

    expect(info).not.toHaveBeenCalled();
  });

  it("does nothing when no worker is installing during an update", async () => {
    vi.stubEnv("NODE_ENV", "production");
    mockServiceWorker();

    render(<ServiceWorkerRegistration />);

    await waitFor(() => {
      expect(mocks.registration.addEventListener).toHaveBeenCalled();
    });

    const updateFound = mocks.registration.addEventListener.mock.calls.find(
      ([event]) => event === "updatefound",
    )?.[1] as (() => void) | undefined;

    updateFound?.();

    expect(mocks.registration.installing).toBeNull();
  });
});
