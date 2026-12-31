"use client";

import Link from "next/link";
import type { AccountFormState } from "@/actions/account";
import FormError from "@/components/auth/FormError";
import SubmitButton from "@/components/auth/SubmitButton";
import { useFormAction } from "@/hooks/useFormAction";

interface TokenActionProps {
  token: string;
  action: (previous: AccountFormState, formData: FormData) => Promise<AccountFormState>;
  label: string;
  pendingLabel: string;
  doneText: string;
  next: { href: string; label: string };
}

/**
 * Lo que se confirma desde un correo. Pide un clic a propósito: algunos
 * servicios de correo abren los enlaces solos para revisarlos.
 */
export default function TokenAction({ token, action, label, pendingLabel, doneText, next }: TokenActionProps) {
  const { state, pending, formProps } = useFormAction(action, {});
  if (state.done) {
    return (
      <div role="status" className="space-y-5">
        <p className="text-sm text-text-primary">{doneText}</p>
        <Link href={next.href} className="block w-full py-3 text-center text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark transition-colors">
          {next.label}
        </Link>
      </div>
    );
  }
  return (
    <form {...formProps} className="space-y-4">
      <FormError message={state.error} />
      <input type="hidden" name="token" value={token} />
      <SubmitButton pending={pending} label={label} pendingLabel={pendingLabel} />
    </form>
  );
}
