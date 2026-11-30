import { getNewsProvider } from "@/lib/providers/registry";
import { jsonError, symbolParamSchema } from "@/lib/validation/api";

export async function GET(
  _request: Request,
  context: { params: Promise<{ symbol: string }> },
) {
  const { symbol: raw } = await context.params;
  const parsed = symbolParamSchema.safeParse(raw);
  if (!parsed.success) return jsonError("Invalid symbol");

  try {
    const articles = await getNewsProvider().getHeadlines(
      parsed.data.toUpperCase(),
      8,
    );
    return Response.json({ articles });
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "News request failed",
      502,
    );
  }
}
