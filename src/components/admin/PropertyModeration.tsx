"use client";

import Link from "next/link";
import { moderatePropertyAction } from "@/actions/admin";
import { CONTROL_CLASS } from "@/components/ui/FormField";
import { useFormAction } from "@/hooks/useFormAction";
import type { AdminProperty } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { STATUS_LABELS } from "@/lib/labels";
import { internationalPhone } from "@/lib/phone";

const BUTTON = "px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors disabled:opacity-60";
const NEUTRAL = `${BUTTON} text-text-secondary border-brand-100 hover:border-primary hover:text-primary`;
const ACTIVE = `${BUTTON} text-primary border-primary bg-brand-50`;

/** Un anuncio con todo lo que puede hacer un administrador */
export default function PropertyModeration({ property }: { property: AdminProperty }) {
  const { state, pending, formProps } = useFormAction(moderatePropertyAction, {});
  // Aparte: con un solo formulario, Enter en el motivo activaría el primer botón
  const suspend = useFormAction(moderatePropertyAction, {});
  const { id, suspension_reason: suspended, is_featured: featured, documents_reviewed: sealed } = property;
  const phone = internationalPhone(property.publisher_phone);
  const reasonId = `motivo-${id}`;

  return (
    <div className="space-y-3">
      <div>
        <Link href={`/propiedad/${id}`} className="font-semibold text-text-primary hover:text-primary break-words">{property.title}</Link>
        <p className="mt-0.5 text-sm text-text-secondary">
          {formatPrice(property.price, property.currency, property.operation_type)}
          {" · "}{suspended ? "Suspendida" : STATUS_LABELS[property.status]}
          {property.open_reports > 0 && ` · ${property.open_reports} ${property.open_reports === 1 ? "reporte pendiente" : "reportes pendientes"}`}
        </p>
        <p className="mt-0.5 text-sm text-text-secondary break-words">
          {property.publisher_name} · <a href={`mailto:${property.publisher_email}`} className="underline">{property.publisher_email}</a>
          {phone && <> · <a href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer" className="underline">{property.publisher_phone}</a></>}
        </p>
        {suspended && <p className="mt-2 px-3 py-2 text-sm text-red-800 bg-red-50 rounded-lg break-words">Motivo: {suspended}</p>}
      </div>
      <form {...formProps} className="space-y-2">
        <input type="hidden" name="id" value={id} />
        {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        <div className="flex flex-wrap gap-2">
          <button name="change" value={featured ? "unfeature" : "feature"} disabled={pending} aria-pressed={featured} className={featured ? ACTIVE : NEUTRAL}>
            {featured ? "Destacada ✓" : "Destacar"}
          </button>
          <button name="change" value={sealed ? "unseal" : "seal"} disabled={pending} aria-pressed={sealed} className={sealed ? ACTIVE : NEUTRAL}>
            {sealed ? "Documentos revisados ✓" : "Marcar documentos revisados"}
          </button>
          {suspended && (
            <button name="change" value="lift" disabled={pending} className={NEUTRAL}>Levantar suspensión</button>
          )}
        </div>
      </form>
      {!suspended && (
        <details>
          <summary className="w-fit text-xs font-medium text-red-700 cursor-pointer">Suspender anuncio</summary>
          <label htmlFor={reasonId} className="block mt-2 mb-1 text-xs text-text-secondary">Motivo. Le llega por correo a quien lo publicó.</label>
            <form {...suspend.formProps} className="flex flex-wrap gap-2">
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="change" value="suspend" />
              <input id={reasonId} name="reason" maxLength={500} className={`${CONTROL_CLASS} flex-1 basis-48`} />
              <button type="submit" disabled={suspend.pending} className={`${BUTTON} text-white bg-red-700 border-red-700 hover:bg-red-800`}>Suspender</button>
              {suspend.state.error && <p role="alert" className="basis-full text-sm text-red-700">{suspend.state.error}</p>}
            </form>
        </details>
      )}
    </div>
  );
}
