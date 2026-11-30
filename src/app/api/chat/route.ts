import { generateChatReply } from "@/lib/ai/chat";
import { chatRequestSchema } from "@/lib/ai/chat-schema";
import { jsonError } from "@/lib/validation/api";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON body");
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid chat request");
  }

  try {
    const result = await generateChatReply(parsed.data);
    return Response.json(result);
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Chat request failed",
      502,
    );
  }
}
