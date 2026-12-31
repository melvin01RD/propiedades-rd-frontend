import PropertyCard from "./PropertyCard";
import type { PropertyListItem } from "@/lib/api";

interface PropertyGridProps {
  properties: PropertyListItem[];
}

export default function PropertyGrid({ properties }: PropertyGridProps) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-5">
      {properties.map((property) => (
        <PropertyCard key={property.id} {...property} />
      ))}
    </div>
  );
}
