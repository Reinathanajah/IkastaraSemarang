import { promises as fs } from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const dataFilePath = path.join(process.cwd(), "data", "activity.json");

export type ActivityLog = {
  type: "cash" | "event";
  entityName: string;
  action: string;
  details: string;
  timestamp: string;
};

export async function readActivityData(): Promise<ActivityLog[]> {
  try {
    const file = await fs.readFile(dataFilePath, "utf8");
    return JSON.parse(file) as ActivityLog[];
  } catch (error) {
    return [];
  }
}

export async function writeActivityData(data: ActivityLog[]) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(dataFilePath, JSON.stringify(data, null, 2), "utf8");
}

export async function logActivity(entry: Omit<ActivityLog, "timestamp">) {
  const data = await readActivityData();
  data.unshift({
    ...entry,
    timestamp: new Date().toISOString()
  });
  // Keep last 1000 entries
  if (data.length > 1000) data.pop();
  await writeActivityData(data);
}
