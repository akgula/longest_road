import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, type RenderResult } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import {
  createTRPCClient,
  routerType,
  TRPCClientError,
  type TRPCLink,
} from "@trpc/client";
import {
  TRPCError,
  type inferRouterInputs,
  type inferRouterOutputs,
} from "@trpc/server";
import { observable } from "@trpc/server/observable";
import { vi } from "vitest";

import { Toaster } from "~/components/ui/sonner";
import { type AppRouter } from "~/server/api/root";
import { TRPCProvider } from "~/trpc/react";

type Inputs = inferRouterInputs<AppRouter>;
type Outputs = inferRouterOutputs<AppRouter>;

export type FakeProcedures = {
  [R in keyof Inputs]?: {
    [P in keyof Inputs[R]]?: (
      input: Inputs[R][P],
    ) => Outputs[R][P] | Promise<Outputs[R][P]>;
  };
};

type AnyFake = {
  bivariance(input: unknown): unknown;
}["bivariance"];

export const fakeRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  prefetch: vi.fn(),
};

export const fakeClerk = {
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
  clerk: {
    signOut: vi.fn(),
    openUserProfile: vi.fn(),
  },
  useClerk: () => fakeClerk.clerk,
};

function fakesByPath(procedures: FakeProcedures) {
  const fakes = new Map<string, AnyFake>();
  for (const [routerName, router] of Object.entries(procedures)) {
    for (const [procedureName, fake] of Object.entries<AnyFake | undefined>(
      router ?? {},
    )) {
      if (fake) fakes.set(`${routerName}.${procedureName}`, fake);
    }
  }
  return fakes;
}

function fakeLink(procedures: FakeProcedures): TRPCLink<AppRouter> {
  const fakes = fakesByPath(procedures);
  return () =>
    ({ op }) =>
      observable((observer) => {
        const fake = fakes.get(op.path);
        Promise.resolve()
          .then(() => {
            if (!fake) {
              throw new TRPCError({
                code: "NOT_IMPLEMENTED",
                message: `No fake for ${op.path}`,
              });
            }
            return fake(op.input);
          })
          .then(
            (data) => {
              observer.next({ result: { type: "data", data } });
              observer.complete();
            },
            (cause: Error) => observer.error(TRPCClientError.from(cause)),
          );
      });
}

export interface RenderWithAppResult extends RenderResult {
  user: UserEvent;
}

export function renderWithApp(
  ui: React.ReactElement,
  { procedures = {} }: { procedures?: FakeProcedures } = {},
): RenderWithAppResult {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  const trpcClient = createTRPCClient({
    router: routerType<AppRouter>(),
    links: [fakeLink(procedures)],
  });
  const user = userEvent.setup();
  const result = render(
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        {ui}
        <Toaster />
      </TRPCProvider>
    </QueryClientProvider>,
  );
  return { ...result, user };
}
