"use client";

import { useRouter } from "next/navigation";
import { SORT_OPTIONS, searchHref } from "@/lib/search";
import type { PropertyFilters } from "@/lib/api";

interface SortSelectProps {
  filters: PropertyFilters;
}

export default function SortSelect({ filters }: SortSelectProps) {
  const router = useRouter();
  return (
    <select
      aria-label="Ordenar por"
      value={filters.order_by ?? SORT_OPTIONS[0].value}
      onChange={(e) => router.push(searchHref(filters, { order_by: e.target.value }))}
      className="px-3 py-2 text-base sm:text-sm text-text-primary bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
    >
      {SORT_OPTIONS.map(({ value, label }) => (
        <option key={value} value={value}>{label}</option>
      ))}
    </select>
  );
}
