import { UserProfile } from "@clerk/nextjs";

export default function ProfilePage() {
  return (
    <div className="flex justify-center">
      <UserProfile
        path="/profile"
        appearance={{
          elements: {
            rootBox: "w-full max-w-full",
            cardBox: "w-full max-w-full",
          },
        }}
      />
    </div>
  );
}
