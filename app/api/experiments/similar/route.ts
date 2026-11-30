import { memberRpc } from "@/lib/experiments/call";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const except = url.searchParams.get("except");

  return memberRpc("similar_missions", {
    p_name: url.searchParams.get("q") ?? "",
    p_except: except || null,
  });
}
