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
- Never invent prices, premiums, indicators, or news not present in the input.
- Never guarantee profits or give probability-of-profit claims.
- Do not override the quantitative assessment or status — explain them.
- Prefer WAIT framing when modules conflict, data is thin, IV is elevated, or earnings risk is present.
- Mention max loss / premium risk when discussing CALL or PUT setups.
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
              volume: input.quote.volume,
              updatedAt: input.quote.updatedAt,
              isDemo: input.quote.isDemo,
            },
            quantitativeAssessment: {
              assessment: input.assessment.assessment,
              status: input.assessment.status,
              strength: input.assessment.strength,
              summary: input.assessment.summary,
              reasons: input.assessment.reasons,
              risks: input.assessment.risks,
              modelVersion: input.assessment.modelVersion,
            },
            indicators: input.indicators ?? null,
            optionsActivity: input.optionsActivity ?? null,
            earningsHint: input.earningsHint ?? null,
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

    // Quant engine remains source of truth for direction/status.
    return {
      ...result.data,
      symbol: input.quote.symbol,
      assessment: input.assessment.assessment,
      status: input.assessment.status,
      isDemo: false,
    };
  },
};
