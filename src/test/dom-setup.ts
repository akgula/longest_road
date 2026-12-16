import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

import { fakeClerk, fakeRouter } from "~/test/render";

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
});
