"use client";

import { saveProfileAction } from "@/actions/profile";
import { useFormAction } from "@/hooks/useFormAction";
import FormError from "@/components/auth/FormError";
import SubmitButton from "@/components/auth/SubmitButton";
import FormField, { CONTROL_CLASS } from "@/components/ui/FormField";
import type { PublisherProfile } from "@/services/profile";

interface ProfileFormProps {
  email: string;
  isAgent: boolean;
  profile: PublisherProfile | null;
}

export default function ProfileForm({ email, isAgent, profile }: ProfileFormProps) {
  const { state, pending, formProps } = useFormAction(saveProfileAction, {});
  const errors = state.fieldErrors ?? {};
  const control = (name: string) => ({
    id: name,
    name,
    className: CONTROL_CLASS,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": `${name}-note`,
  });

  return (
    <form {...formProps} className="max-w-2xl bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 flex flex-col gap-4">
      <FormError message={state.error} />
      {state.saved && (
        <p role="status" className="bg-green-50 border border-green-200 text-green-800 text-sm rounded-xl px-4 py-3">
          Perfil guardado.
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField id="first_name" label="Nombre" required error={errors.first_name}>
          <input {...control("first_name")} required maxLength={100} autoComplete="given-name" defaultValue={profile?.first_name} />
        </FormField>
        <FormField id="last_name" label="Apellido" required error={errors.last_name}>
          <input {...control("last_name")} required maxLength={100} autoComplete="family-name" defaultValue={profile?.last_name} />
        </FormField>
        <FormField id="phone" label="WhatsApp" error={errors.phone} hint="Obligatorio para publicar. Aparece en tus anuncios para que te escriban o te llamen." className="sm:col-span-2">
          <input {...control("phone")} type="tel" maxLength={20} autoComplete="tel" placeholder="809-555-1234" defaultValue={profile?.phone ?? ""} />
        </FormField>
        {isAgent && (
          <>
            <FormField id="agency_name" label="Inmobiliaria" hint="Aparece en tus anuncios.">
              <input {...control("agency_name")} maxLength={150} autoComplete="organization" defaultValue={profile?.agency_name ?? ""} />
            </FormField>
            <FormField id="license_number" label="Número de licencia">
              <input {...control("license_number")} maxLength={50} defaultValue={profile?.license_number ?? ""} />
            </FormField>
            <FormField id="bio" label="Sobre ti" className="sm:col-span-2">
              <textarea {...control("bio")} rows={4} maxLength={2000} defaultValue={profile?.bio ?? ""} />
            </FormField>
          </>
        )}
        <FormField id="email" label="Correo" required hint="El correo de tu cuenta no se puede cambiar por ahora. No aparece en tus anuncios." className="sm:col-span-2">
          <input id="email" className={CONTROL_CLASS} value={email} disabled readOnly />
        </FormField>
      </div>
      <SubmitButton pending={pending} label="Guardar perfil" pendingLabel="Guardando…" />
    </form>
  );
}
