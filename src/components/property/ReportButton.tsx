"use client";

import { useRef, useState } from "react";
import { reportPropertyAction } from "@/actions/reports";
import FormError from "@/components/auth/FormError";
import { CONTROL_CLASS } from "@/components/ui/FormField";
import { useFormAction } from "@/hooks/useFormAction";
import { REPORT_REASON_LABELS } from "@/lib/labels";

export default function ReportButton({ propertyId }: { propertyId: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  const { state, pending, formProps } = useFormAction(reportPropertyAction, {});

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className="text-sm text-text-secondary underline hover:text-red-700">
        Reportar este anuncio
      </button>
      <dialog ref={dialog} aria-labelledby="report-title" className="w-[min(100%-2rem,28rem)] p-6 text-left text-text-primary bg-white rounded-2xl backdrop:bg-black/50">
        <h2 id="report-title" className="font-serif text-2xl text-brand-950">Reportar este anuncio</h2>
        {state.done ? (
          <>
            <p role="status" className="mt-3 mb-6 text-sm text-text-secondary">Gracias. Vamos a revisarlo.</p>
            <button type="button" onClick={() => dialog.current?.close()} className="w-full py-3 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark">
              Cerrar
            </button>
          </>
        ) : (
          <form {...formProps} className="mt-4 space-y-4">
            <FormError message={state.error} />
            <input type="hidden" name="property_id" value={propertyId} />
            <fieldset>
              <legend className="mb-2 text-sm text-text-secondary">¿Qué pasa con él?</legend>
              {Object.entries(REPORT_REASON_LABELS).map(([value, label]) => (
                <label key={value} className="flex items-center gap-2.5 py-1.5 text-sm cursor-pointer">
                  <input type="radio" name="reason" value={value} required checked={reason === value} onChange={() => setReason(value)} className="w-4 h-4 accent-primary" />
                  {label}
                </label>
              ))}
            </fieldset>
            <div>
              <label htmlFor="report-details" className="block mb-1.5 text-sm font-medium">
                Detalles {reason !== "other" && <span className="font-normal text-text-secondary">(opcional)</span>}
              </label>
              <textarea id="report-details" name="details" rows={3} maxLength={1000} required={reason === "other"} className={CONTROL_CLASS} />
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => dialog.current?.close()} className="flex-1 py-2.5 text-sm font-semibold text-primary border border-primary rounded-xl hover:bg-brand-50">
                Cancelar
              </button>
              <button type="submit" disabled={pending} className="flex-1 py-2.5 text-sm font-semibold text-white bg-primary rounded-xl hover:bg-primary-dark disabled:opacity-60">
                {pending ? "Enviando…" : "Enviar reporte"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
