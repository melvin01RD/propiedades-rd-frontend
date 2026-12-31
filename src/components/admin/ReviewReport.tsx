"use client";

import { reviewReportAction } from "@/actions/admin";
import { useFormAction } from "@/hooks/useFormAction";

export default function ReviewReport({ id }: { id: string }) {
  const { state, pending, formProps } = useFormAction(reviewReportAction, {});
  const button = "px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors disabled:opacity-60";
  return (
    <form {...formProps} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <button name="status" value="resolved" disabled={pending} className={`${button} text-white bg-primary border-primary hover:bg-primary-dark`}>
        Resuelto
      </button>
      <button name="status" value="dismissed" disabled={pending} className={`${button} text-text-secondary border-brand-100 hover:border-primary hover:text-primary`}>
        No había problema
      </button>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
    </form>
  );
}
