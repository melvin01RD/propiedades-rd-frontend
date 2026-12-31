"use client";

import Link from "next/link";
import { resetPasswordAction } from "@/actions/account";
import { useFormAction } from "@/hooks/useFormAction";
import AuthField from "./AuthField";
import FormError from "./FormError";
import SubmitButton from "./SubmitButton";

export default function ResetPasswordForm({ token }: { token: string }) {
  const { state, pending, formProps } = useFormAction(resetPasswordAction, {});
  const password = { type: "password", autoComplete: "new-password", minLength: 8, maxLength: 72 };
  return (
    <form {...formProps} className="space-y-4">
      <FormError message={state.error} />
      <input type="hidden" name="token" value={token} />
      <AuthField name="password" label="Contraseña nueva" hint="Mínimo 8 caracteres" {...password} />
      <AuthField name="confirm" label="Repite la contraseña" {...password} />
      <SubmitButton pending={pending} label="Guardar contraseña" pendingLabel="Guardando…" />
      {state.error && (
        <Link href="/recuperar" className="block text-center text-sm font-medium text-primary hover:text-primary-dark">
          Pedir otro enlace
        </Link>
      )}
    </form>
  );
}
