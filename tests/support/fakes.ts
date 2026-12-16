import { vi } from "vitest";

export const fakeRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  prefetch: vi.fn(),
};

export const fakeClerk = {
  clerk: {
    signOut: vi.fn(),
    openUserProfile: vi.fn(),
  },
  useUser: () => ({
    isLoaded: true,
    isSignedIn: true,
    user: {
      id: "user_test",
      fullName: "Test User",
      imageUrl: "",
      primaryEmailAddress: { emailAddress: "test@example.com" },
    },
  }),
  useClerk: () => fakeClerk.clerk,
};
