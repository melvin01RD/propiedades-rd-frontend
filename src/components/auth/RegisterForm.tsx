"use client";

import { registerAction } from "@/services/auth";
import AuthField from "./AuthField";
import { useFormAction } from "@/hooks/useFormAction";
import FormError from "./FormError";
import SubmitButton from "./SubmitButton";

const ROLES = [
  { value: "owner", label: "Propietario", description: "Publico mis propiedades" },
  { value: "agent", label: "Agente", description: "Publico para clientes" },
] as const;

export default function RegisterForm() {
  const { state, pending, formProps } = useFormAction(registerAction, {});
  const values = state.values ?? {};
  return (
    <form {...formProps} className="space-y-4">
      <FormError message={state.error} />

      <fieldset>
        <legend className="text-sm font-medium text-text-primary mb-1.5">
          ¿Cómo vas a publicar?
        </legend>
        <div className="grid grid-cols-2 gap-3">
          {ROLES.map((role) => (
            <label
              key={role.value}
              className="cursor-pointer border border-gray-300 rounded-xl px-3.5 py-3 has-[:checked]:border-primary has-[:checked]:bg-brand-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary"
            >
              <span className="flex items-center gap-2 text-sm font-medium text-text-primary">
                <input
                  type="radio"
                  name="role"
                  value={role.value}
                  required
                  defaultChecked={(values.role || "owner") === role.value}
                  className="accent-primary"
                />
                {role.label}
              </span>
              <span className="block mt-1 text-xs text-text-secondary">{role.description}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <AuthField
          name="first_name"
          label="Nombre"
          autoComplete="given-name"
          maxLength={100}
          defaultValue={values.first_name}
        />
        <AuthField
          name="last_name"
          label="Apellido"
          autoComplete="family-name"
          maxLength={100}
          defaultValue={values.last_name}
        />
      </div>
      <AuthField
        name="email"
        label="Correo"
        type="email"
        autoComplete="email"
        defaultValue={values.email}
      />
      <AuthField
        name="phone"
        label="WhatsApp (opcional)"
        type="tel"
        autoComplete="tel"
        required={false}
        maxLength={20}
        placeholder="809-555-1234"
        hint="Lo necesitas para publicar. Aparecerá en tus anuncios."
        defaultValue={values.phone}
      />
      <AuthField
        name="password"
        label="Contraseña"
        type="password"
        autoComplete="new-password"
        minLength={8}
        maxLength={72}
        hint="Mínimo 8 caracteres"
      />
      <SubmitButton pending={pending} label="Crear cuenta" pendingLabel="Creando cuenta…" />
    </form>
  );
}
