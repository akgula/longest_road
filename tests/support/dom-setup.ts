import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach, expect, vi } from "vitest";

import { fakeClerk, fakeRouter } from "@tests/support/fakes";
import { takeUnfakedCalls } from "@tests/support/render";

vi.mock("next/navigation", () => ({
  useRouter: () => fakeRouter,
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@clerk/nextjs", () => ({
  useUser: () => fakeClerk.useUser(),
  useClerk: () => fakeClerk.useClerk(),
}));

vi.mock("embla-carousel-react", () => ({
  default: () => [() => undefined, undefined],
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  expect(takeUnfakedCalls(), "procedures called without a fake").toEqual([]);
});
