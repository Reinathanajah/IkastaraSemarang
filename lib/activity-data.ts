import path from "path";
import { readDurableJson, writeDurableJson } from "./durable-store";

const dataFilePath = path.join(process.cwd(), "data", "activity.json");
const activityBlobPath = "ikastara/data/activity.json";

export type ActivityLog = {
  type: "cash" | "event";
  entityName: string;
  action: string;
  details: string;
  timestamp: string;
};

export async function readActivityData(): Promise<ActivityLog[]> {
  return readDurableJson(activityBlobPath, dataFilePath, []);
}

export async function writeActivityData(data: ActivityLog[]) {
  await writeDurableJson(activityBlobPath, dataFilePath, data);
}

export async function logActivity(entry: Omit<ActivityLog, "timestamp">) {
  const data = await readActivityData();
  data.unshift({
    ...entry,
    timestamp: new Date().toISOString()
  });
  // Keep last 1000 entries
  if (data.length > 1000) data.pop();
  try {
    await writeActivityData(data);
  } catch (error) {
    console.warn("Activity log was not persisted:", error);
  }
}
