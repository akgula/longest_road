import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="flex min-h-dvh items-start justify-center px-2 py-8 sm:items-center">
      <SignUp />
    </main>
  );
}
