import { getMarketProvider } from "@/lib/providers/registry";
import { jsonError, searchQuerySchema } from "@/lib/validation/api";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  const parsed = searchQuerySchema.safeParse(q);
  if (!parsed.success) return jsonError("Query required");

  try {
    const results = await getMarketProvider().search(parsed.data);
    return Response.json({ results });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Search failed",
      502,
    );
  }
}
