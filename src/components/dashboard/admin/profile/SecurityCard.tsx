"use client";

import { FormEvent, useState } from "react";
import { Eye, EyeOff, Loader2, Shield } from "lucide-react";
import { toast } from "sonner";

import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useChangePasswordMutation } from "@/hooks/useAuthMutations";
import { PROFILE_INPUT } from "./PersonalInfoCard";

type Field = "currentPassword" | "newPassword" | "retypePassword";

const FIELDS: { name: Field; label: string; autoComplete: string }[] = [
  { name: "currentPassword", label: "Current Password", autoComplete: "current-password" },
  { name: "newPassword", label: "New Password", autoComplete: "new-password" },
  { name: "retypePassword", label: "Re-Type New Password", autoComplete: "new-password" },
];

const EMPTY: Record<Field, string> = { currentPassword: "", newPassword: "", retypePassword: "" };

function validate(values: Record<Field, string>) {
  const errors: Partial<Record<Field, string>> = {};
  if (!values.currentPassword) errors.currentPassword = "Current password is required";
  if (values.newPassword.length < 8) errors.newPassword = "Password must be at least 8 characters";
  else if (values.newPassword === values.currentPassword) errors.newPassword = "Choose a different password";
  if (values.retypePassword !== values.newPassword) errors.retypePassword = "Passwords do not match";
  return errors;
}

export function SecurityCard() {
  const changePassword = useChangePasswordMutation();
  const [values, setValues] = useState(EMPTY);
  const [visible, setVisible] = useState<Record<Field, boolean>>({
    currentPassword: false,
    newPassword: false,
    retypePassword: false,
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setIsSaving(true);
    try {
      await changePassword.mutateAsync({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      setValues(EMPTY);
      toast.success("Password changed. Other devices have been signed out.");
    } catch (error) {
      setErrors((getApiFieldErrors(error) as Partial<Record<Field, string>>) ?? {});
      toast.error(getApiErrorMessage(error, "Could not change your password"));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-black p-5 sm:p-6" noValidate>
      <div className="mb-6 flex items-center gap-3">
        <Shield className="size-7 text-[#00EAFF]" />
        <h3 className="text-xl font-medium text-white sm:text-2xl">Security</h3>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-x-6">
        {FIELDS.map((field) => {
          const id = `security-${field.name}`;
          return (
            <div key={field.name} className="space-y-2.5">
              <label htmlFor={id} className="text-sm font-semibold text-white">
                {field.label}
              </label>
              <div className="relative">
                <input
                  id={id}
                  type={visible[field.name] ? "text" : "password"}
                  autoComplete={field.autoComplete}
                  placeholder="********"
                  value={values[field.name]}
                  onChange={(event) => {
                    setValues((current) => ({ ...current, [field.name]: event.target.value }));
                    if (errors[field.name]) setErrors((current) => ({ ...current, [field.name]: undefined }));
                  }}
                  aria-invalid={Boolean(errors[field.name])}
                  className={cn(PROFILE_INPUT, "pr-12", errors[field.name] && "border-red-500/70")}
                />
                <button
                  type="button"
                  onClick={() => setVisible((current) => ({ ...current, [field.name]: !current[field.name] }))}
                  aria-label={visible[field.name] ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-white transition hover:bg-white/10"
                >
                  {visible[field.name] ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
                </button>
              </div>
              {errors[field.name] && <p className="text-xs text-red-400">{errors[field.name]}</p>}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="flex h-9 items-center gap-2 rounded-lg border border-[#00EAFF] px-4 text-sm font-medium text-[#00EAFF] transition hover:bg-[#00EAFF]/10 disabled:opacity-60"
        >
          {isSaving && <Loader2 className="size-4 animate-spin" />}
          Change Password
        </button>
      </div>
    </form>
  );
}
