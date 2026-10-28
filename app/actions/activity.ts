"use server";

import { isAdminAuthenticated } from "@/app/actions/auth";
import { writeActivityData } from "@/lib/activity-data";
import { revalidatePath } from "next/cache";

export async function clearActivityLog() {
  if (!(await isAdminAuthenticated())) {
    return {
      ok: false,
      message: "Sesi admin tidak valid."
    };
  }

  await writeActivityData([]);
  revalidatePath("/zigizega/activity");
  return { ok: true };
}
