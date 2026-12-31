/** Dígitos en formato internacional. Los números dominicanos de 10 dígitos llevan 1. */
export function internationalPhone(phone: string | null | undefined): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length === 10) return `1${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : null;
}
