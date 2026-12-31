import ZonePageView, { zoneMetadata } from "@/components/zones/ZonePageView";

interface PageProps {
  params: Promise<{ zona?: string[] }>;
}

export async function generateMetadata({ params }: PageProps) {
  return zoneMetadata("rent", (await params).zona);
}

export default async function RentPage({ params }: PageProps) {
  return <ZonePageView operation="rent" segments={(await params).zona} />;
}
