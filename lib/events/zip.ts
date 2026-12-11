import "server-only";

import { readFileSync } from "node:fs";
import { join } from "node:path";

let table: Record<string, [number, number]> | null = null;

function centroids() {
  if (!table) {
    try {
      const raw = readFileSync(join(process.cwd(), "lib/events/zip-centroids.json"), "utf8");
      table = JSON.parse(raw) as Record<string, [number, number]>;
    } catch (error) {
      console.error("zip centroids could not be read", error);
      table = {};
    }
  }

  return table;
}

export function zipPoint(zip: string) {
  const row = centroids()[zip];

  if (!row) {
    return null;
  }

  return { latitude: row[0], longitude: row[1] };
}
