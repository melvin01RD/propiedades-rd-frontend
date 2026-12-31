import PropertyCard from "./PropertyCard";
import type { PropertyListItem } from "@/lib/api";

interface PropertyGridProps {
  properties: PropertyListItem[];
}

export default function PropertyGrid({ properties }: PropertyGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
      {properties.map((property) => (
        <PropertyCard key={property.id} {...property} />
      ))}
    </div>
  );
}
