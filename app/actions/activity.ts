"use server";

import { writeActivityData } from "@/lib/activity-data";
import { revalidatePath } from "next/cache";

export async function clearActivityLog() {
  await writeActivityData([]);
  revalidatePath('/zigizega/activity');
  return { ok: true };
}
