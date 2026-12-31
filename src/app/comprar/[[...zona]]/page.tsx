import ZonePageView, { zoneMetadata } from "@/components/zones/ZonePageView";

interface PageProps {
  params: Promise<{ zona?: string[] }>;
}

export async function generateMetadata({ params }: PageProps) {
  return zoneMetadata("sale", (await params).zona);
}

export default async function BuyPage({ params }: PageProps) {
  return <ZonePageView operation="sale" segments={(await params).zona} />;
}
