"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { updateProperty } from "@/services/properties";
import type { PropertyStatus } from "@/lib/api";

export async function togglePropertyStatusAction(
  formData: FormData
): Promise<void> {
  const propertyId = formData.get("propertyId") as string;
  const currentStatus = formData.get("currentStatus") as PropertyStatus;
  const newStatus: PropertyStatus =
    currentStatus === "active" ? "inactive" : "active";

  const { error } = await updateProperty(propertyId, { status: newStatus });
  if (error) redirect(`/dashboard/propiedades?error=${error.status === 409 ? "whatsapp" : "estado"}`);
  revalidatePath("/", "layout");
}
