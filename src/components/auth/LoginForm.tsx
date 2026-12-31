"use client";

import { loginAction } from "@/services/auth";
import AuthField from "./AuthField";
import { useFormAction } from "@/hooks/useFormAction";
import FormError from "./FormError";
import SubmitButton from "./SubmitButton";

interface LoginFormProps {
  redirectTo: string;
}

export default function LoginForm({ redirectTo }: LoginFormProps) {
  const { state, pending, formProps } = useFormAction(loginAction, {});
  return (
    <form {...formProps} className="space-y-4">
      <FormError message={state.error} />
      <input type="hidden" name="redirect" value={redirectTo} />
      <AuthField
        name="email"
        label="Correo"
        type="email"
        autoComplete="email"
        defaultValue={state.values?.email}
      />
      <AuthField
        name="password"
        label="Contraseña"
        type="password"
        autoComplete="current-password"
      />
      <SubmitButton pending={pending} label="Iniciar sesión" pendingLabel="Entrando…" />
    </form>
  );
}
