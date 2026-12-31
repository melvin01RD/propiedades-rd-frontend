"use client";

import Link from "next/link";
import { createAlertAction } from "@/actions/alerts";
import FormError from "@/components/auth/FormError";
import FormField, { CONTROL_CLASS } from "@/components/ui/FormField";
import { useFormAction } from "@/hooks/useFormAction";
import { ALERT_NAME_MAX } from "@/lib/alerts";

interface AlertFormProps {
  /** Filtros como en la URL de /propiedades */
  search: string;
  suggestedName: string;
}

export default function AlertForm({ search, suggestedName }: AlertFormProps) {
  const { state, pending, formProps } = useFormAction(createAlertAction, {});
  return (
    <form {...formProps} className="space-y-5">
      <FormError message={state.error} />
      <input type="hidden" name="search" value={search} />
      <FormField id="name" label="Nombre de la alerta" required hint="Así la verás en el correo.">
        <input id="name" name="name" required maxLength={ALERT_NAME_MAX} defaultValue={suggestedName} aria-describedby="name-note" className={CONTROL_CLASS} />
      </FormField>
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className="px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark transition-colors disabled:opacity-60">
          {pending ? "Creando…" : "Crear alerta"}
        </button>
        <Link href={`/propiedades${search ? `?${search}` : ""}`} className="px-6 py-2.5 text-sm font-semibold text-primary border border-primary rounded-xl hover:bg-brand-50 transition-colors">
          Cambiar la búsqueda
        </Link>
      </div>
    </form>
  );
}
