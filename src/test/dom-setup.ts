import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach, expect, vi } from "vitest";

import { fakeClerk, fakeRouter } from "~/test/fakes";
import { takeUnfakedCalls } from "~/test/render";

vi.mock("next/navigation", () => ({
  useRouter: () => fakeRouter,
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@clerk/nextjs", () => ({
  useUser: () => fakeClerk.useUser(),
  useClerk: () => fakeClerk.useClerk(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  expect(takeUnfakedCalls(), "procedures called without a fake").toEqual([]);
});
