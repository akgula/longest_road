import "~/styles/globals.css";

import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
import { type Metadata, type Viewport } from "next";
import { Geist } from "next/font/google";

import { Toaster } from "~/components/ui/sonner";
import { TRPCReactProvider } from "~/trpc/react";

export const metadata: Metadata = {
  title: "Longest Road",
  description: "Record your Catan Games and see who has been winning.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="min-h-dvh overflow-x-hidden bg-background font-sans text-foreground antialiased">
        <ClerkProvider
          appearance={{ theme: shadcn }}
          signInUrl="/sign-in"
          signUpUrl="/sign-up"
          signInFallbackRedirectUrl="/"
          signUpFallbackRedirectUrl="/"
          afterSignOutUrl="/"
        >
          <TRPCReactProvider>{children}</TRPCReactProvider>
          <Toaster
            position="bottom-center"
            offset={{ bottom: "var(--toast-bottom-offset)" }}
            mobileOffset={{ bottom: "var(--toast-bottom-offset)" }}
          />
        </ClerkProvider>
      </body>
    </html>
  );
}
