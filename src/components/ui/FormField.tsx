interface FormFieldProps {
  /** id del control que va como children */
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  /** Algo que revisar, pero que no impide guardar */
  warning?: string | null;
  className?: string;
  children: React.ReactNode;
}

export const CONTROL_CLASS =
  "w-full px-3.5 py-2.5 text-base sm:text-sm text-text-primary bg-white border border-gray-300 rounded-xl focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary disabled:bg-gray-50 disabled:text-text-secondary aria-[invalid=true]:border-red-500";

export default function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  warning,
  className = "",
  children,
}: FormFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-text-primary mb-1.5">
        {label}
        {!required && <span className="font-normal text-text-secondary"> (opcional)</span>}
      </label>
      {children}
      {(error || warning || hint) && (
        <p
          id={`${id}-note`}
          className={`mt-1 text-xs ${error ? "text-red-700" : warning ? "text-amber-800 font-medium" : "text-text-secondary"}`}
        >
          {error ?? warning ?? hint}
        </p>
      )}
    </div>
  );
}
