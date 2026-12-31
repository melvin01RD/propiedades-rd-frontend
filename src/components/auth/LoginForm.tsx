"use client";

import { useFormState } from "react-dom";
import { loginAction } from "@/services/auth";
import AuthField from "./AuthField";
import FormError from "./FormError";
import SubmitButton from "./SubmitButton";

interface LoginFormProps {
  redirectTo: string;
}

export default function LoginForm({ redirectTo }: LoginFormProps) {
  const [state, action] = useFormState(loginAction, {});
  return (
    <form action={action} className="space-y-4">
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
      <SubmitButton label="Iniciar sesión" pendingLabel="Entrando…" />
    </form>
  );
}
