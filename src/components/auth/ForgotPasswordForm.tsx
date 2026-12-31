"use client";

import { forgotPasswordAction } from "@/actions/account";
import { useFormAction } from "@/hooks/useFormAction";
import AuthField from "./AuthField";
import FormError from "./FormError";
import SubmitButton from "./SubmitButton";

export default function ForgotPasswordForm() {
  const { state, pending, formProps } = useFormAction(forgotPasswordAction, {});
  if (state.done) {
    return (
      <p role="status" className="px-4 py-3 text-sm text-text-primary bg-brand-50 border border-brand-100 rounded-xl">
        Si hay una cuenta con ese correo, te enviamos un enlace que vence en 30 minutos. Si no lo ves, revisa la carpeta de spam.
      </p>
    );
  }
  return (
    <form {...formProps} className="space-y-4">
      <FormError message={state.error} />
      <AuthField name="email" label="Correo" type="email" autoComplete="email" />
      <SubmitButton pending={pending} label="Enviar enlace" pendingLabel="Enviando…" />
    </form>
  );
}
