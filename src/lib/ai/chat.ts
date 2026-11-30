import "server-only";

import OpenAI from "openai";
import { DEMO_MODE } from "@/config/app";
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

function demoReply(lastUserMessage: string): string {
  const q = lastUserMessage.toLowerCase();

  if (q.includes("call") && q.includes("put")) {
    return [
      "A CALL is the right to buy shares at a strike price before expiration. A PUT is the right to sell at a strike price before expiration.",
      "StrikeIQ shows CALL, PUT, or WAIT assessments as decision support — not trade orders. Options can lose their entire premium.",
      "Tip: open a stock page, read Why this assessment?, then use Options finder only if you understand the max loss.",
    ].join("\n\n");
  }

  if (q.includes("wait")) {
    return [
      "WAIT means there is no clear, supported directional setup right now — or data is mixed/stale.",
      "That is a valid outcome. StrikeIQ is designed so opening the app does not pressure you to trade.",
      "You can keep the stock on your watchlist, review Learn, or set an alert for when conditions change.",
    ].join("\n\n");
  }

  if (q.includes("risk") || q.includes("lose")) {
    return [
      "Bought options can expire worthless, so you can lose 100% of the premium paid (plus fees).",
      "A stock can move in your expected direction and an option can still lose money because of time decay, volatility changes, or a move that is too small.",
      "Use the P&L calculator to see break-even and max loss before you consider any trade in your brokerage.",
    ].join("\n\n");
  }

  return [
    "I can help explain CALL/PUT/WAIT, risk, options basics, and how to use StrikeIQ.",
    "I won’t invent prices or tell you a trade is guaranteed. For live market explanations, open a stock’s analysis page.",
    "Demo chat mode is active when OpenAI isn’t available or DEMO_MODE is on. Ask anything about using the product.",
  ].join("\n\n");
}

export async function generateChatReply(input: {
  messages: ChatMessage[];
  symbol?: string;
}): Promise<{ reply: string; isDemo: boolean }> {
  const lastUser = [...input.messages].reverse().find((m) => m.role === "user");
  if (!lastUser) {
    return {
      reply: "Ask a question about options, risk, or how StrikeIQ works.",
      isDemo: true,
    };
  }

  if (DEMO_MODE || !process.env.OPENAI_API_KEY) {
    return { reply: demoReply(lastUser.content), isDemo: true };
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

  return "Chat request failed. Check OPENAI_API_KEY and server logs.";
}
