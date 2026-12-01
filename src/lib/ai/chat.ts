import "server-only";

import OpenAI from "openai";
import type { ChatMessage } from "./chat-schema";

const SYSTEM_PROMPT = `You are StrikeIQ Assistant, a calm educational guide inside an options decision-support app.

Product rules you must follow:
- StrikeIQ is NOT a brokerage and does NOT place trades.
- Never guarantee profits, accuracy, or probability of profit.
- Never invent live prices, premiums, greeks, or news.
- Prefer WAIT / learning when unsure.
- Use plain English for beginners.
- Explain CALL, PUT, WAIT, risk, and how to use the app.
- If asked for a personalized trade recommendation, refuse and explain that features requiring legal review are disabled. Offer educational framing instead.
- Keep answers concise (2–6 short paragraphs or short bullets).
- Remind users that options can lose their entire premium.`;

export async function generateChatReply(input: {
  messages: ChatMessage[];
  symbol?: string;
}): Promise<{ reply: string; isDemo: boolean }> {
  const lastUser = [...input.messages].reverse().find((m) => m.role === "user");
  if (!lastUser) {
    return {
      reply: "Ask a question about options, risk, or how StrikeIQ works.",
      isDemo: false,
    };
  }

  if (!process.env.OPENAI_API_KEY) {
    throw new Error(
      "OPENAI_API_KEY is required for chat. Demo chat replies are disabled.",
    );
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const context = input.symbol
    ? `\nThe user is currently focused on symbol ${input.symbol.toUpperCase()}. Do not invent its price.`
    : "";

  try {
    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      temperature: 0.3,
      messages: [
        { role: "system", content: SYSTEM_PROMPT + context },
        ...input.messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      ],
    });

    const reply = completion.choices[0]?.message?.content?.trim();
    if (!reply) {
      throw new Error("Chat model returned an empty response.");
    }

    return { reply, isDemo: false };
  } catch (error) {
    throw new Error(sanitizeOpenAiError(error));
  }
}

function sanitizeOpenAiError(error: unknown): string {
  if (!error || typeof error !== "object") {
    return "Chat request failed.";
  }

  const status =
    "status" in error && typeof error.status === "number"
      ? error.status
      : undefined;

  if (status === 401) {
    return "OpenAI rejected OPENAI_API_KEY (401). Paste a valid key into .env.local and restart the Next.js server.";
  }
  if (status === 429) {
    return "OpenAI rate limit or quota exceeded. Try again shortly.";
  }
  if (status === 404) {
    return "OpenAI model not found. Check OPENAI_MODEL in .env.local.";
  }

  if (error instanceof Error && error.message.includes("OPENAI_API_KEY")) {
    return error.message;
  }

  return "Chat request failed. Check OPENAI_API_KEY and server logs.";
}
