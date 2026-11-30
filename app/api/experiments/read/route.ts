import { memberRpc } from "@/lib/experiments/call";

export async function POST() {
  return memberRpc("mark_notes", {});
}
