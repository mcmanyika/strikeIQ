import "server-only";

import OpenAI from "openai";
import { aiAnalysisSchema, type AiAnalysisResponse } from "./schemas";
import type { AiAnalysisProvider } from "./types";

export const openAiProvider: AiAnalysisProvider = {
  async explain(input) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error("OPENAI_API_KEY is missing.");

    const client = new OpenAI({ apiKey: key });
    const level = input.experienceLevel ?? "beginner";

    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      response_format: { type: "json_object" },
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: `You explain options market assessments for retail traders.
Rules:
- Use plain English tuned for a ${level} trader.
- Never invent prices, premiums, or news.
- Never guarantee profits or give probability-of-profit claims.
- Do not override quantitative risk controls.
- If data is insufficient, say analysis is limited.
- Return JSON only matching:
{
  "symbol": string,
  "assessment": "CALL"|"PUT"|"WAIT",
  "status": "DEVELOPING"|"AWAITING_CONFIRMATION"|"CONDITIONS_MET"|"INVALIDATED"|"INSUFFICIENT_DATA",
  "summary": string,
  "reasons": string[],
  "risks": string[],
  "dataTimestamp": string|null,
  "isDemo": false
}`,
        },
        {
          role: "user",
          content: JSON.stringify({
            quote: {
              symbol: input.quote.symbol,
              name: input.quote.name,
              price: input.quote.price,
              changePercent: input.quote.changePercent,
              updatedAt: input.quote.updatedAt,
              isDemo: input.quote.isDemo,
            },
            quantitativeAssessment: input.assessment,
            news: input.news.map((n) => ({
              title: n.title,
              source: n.source,
              publishedAt: n.publishedAt,
              summary: n.summary,
            })),
          }),
        },
      ],
    });

    const text = completion.choices[0]?.message?.content;
    if (!text) throw new Error("OpenAI returned an empty response.");

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error("OpenAI returned invalid JSON.");
    }

    const result = aiAnalysisSchema.safeParse({
      ...(parsed as object),
      isDemo: false,
      dataTimestamp:
        (parsed as AiAnalysisResponse).dataTimestamp ??
        input.assessment.dataTimestamp,
    });

    if (!result.success) {
      throw new Error(`OpenAI response failed validation: ${result.error.message}`);
    }

    // Never let the model invent a different symbol or invent demo=false with fake prices upstream
    return {
      ...result.data,
      symbol: input.quote.symbol,
      assessment: input.assessment.assessment,
      status: input.assessment.status,
      isDemo: false,
    };
  },
};
