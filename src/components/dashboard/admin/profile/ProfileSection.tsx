"use client";

import { useAuth } from "@/hooks/useAuth";
import { PersonalInfoCard } from "./PersonalInfoCard";
import { SecurityCard } from "./SecurityCard";

export default function ProfileSection() {
  const { user } = useAuth();

  // AdminShell's guard only renders this once the user is loaded.
  if (!user) return null;

  return (
    <div className="max-w-[925px] space-y-8 pt-6 sm:pt-8">
      {/* key: re-initialise the form if the account changes */}
      <PersonalInfoCard key={user.id} user={user} />
      <SecurityCard />
    </div>
  );
}
