"use client";

import { FormEvent, useRef, useState } from "react";
import { Loader2, PenLine, UserRound } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/hooks/useAuth";
import { getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useUpdateProfileMutation } from "@/hooks/useAuthMutations";
import type { User } from "@/types/auth.types";

export const PROFILE_INPUT =
  "h-11 w-full rounded-lg border border-transparent bg-[#26272B] px-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-[#00EAFF]/60 focus:ring-2 focus:ring-[#00EAFF]/15";

/** "Plabon Saha" → first "Plabon", last "Saha"; extra words stay in the last name. */
function splitName(fullName: string) {
  const [firstName = "", ...rest] = fullName.trim().split(/\s+/);
  return { firstName, lastName: rest.join(" ") };
}

export function PersonalInfoCard({ user }: { user: User }) {
  const updateProfile = useUpdateProfileMutation();
  const { setUser } = useAuth();
  const [fullName, setFullName] = useState(user.fullName);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isDirty = fullName.trim() !== user.fullName;

  function toggleEditing() {
    setIsEditing((editing) => {
      if (!editing) setTimeout(() => inputRef.current?.focus(), 0);
      else setFullName(user.fullName);
      return !editing;
    });
    setError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const { firstName, lastName } = splitName(fullName);
    if (!firstName) {
      setError("Full name is required");
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateProfile.mutateAsync({ firstName, lastName });
      setUser(updated);
      setFullName(updated.fullName);
      setIsEditing(false);
      setError(null);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not update your profile"));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-black p-5 sm:p-6" noValidate>
      <div className="mb-6 flex items-center gap-3">
        <UserRound className="size-7 text-[#00EAFF]" />
        <h3 className="text-xl font-medium text-white sm:text-2xl">Profile information</h3>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-x-24 lg:gap-x-36">
        <div className="space-y-2.5">
          <label htmlFor="profile-full-name" className="text-sm font-semibold text-white">
            Full Name
          </label>
          <div className="relative">
            <input
              ref={inputRef}
              id="profile-full-name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              readOnly={!isEditing}
              aria-invalid={Boolean(error)}
              className={cn(PROFILE_INPUT, "pr-12", !isEditing && "cursor-default")}
            />
            <button
              type="button"
              onClick={toggleEditing}
              aria-label={isEditing ? "Cancel editing name" : "Edit name"}
              aria-pressed={isEditing}
              className={cn(
                "absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md transition hover:bg-white/10",
                isEditing ? "text-[#00EAFF]" : "text-white",
              )}
            >
              <PenLine className="size-5" />
            </button>
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>

        <div className="space-y-2.5">
          <label htmlFor="profile-email" className="text-sm font-semibold text-white">
            Email
          </label>
          <input
            id="profile-email"
            value={user.email}
            readOnly
            title="Email cannot be changed"
            className={cn(PROFILE_INPUT, "cursor-default text-gray-200")}
          />
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={isSaving || !isDirty}
          className="flex h-9 items-center gap-2 rounded-lg bg-gradient-to-r from-[#00EAFF] to-[#DF11EE] px-7 text-sm font-medium text-white shadow-[0_4px_12px_rgba(0,234,255,0.35)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving && <Loader2 className="size-4 animate-spin" />}
          Save Changes
        </button>
      </div>
    </form>
  );
}
