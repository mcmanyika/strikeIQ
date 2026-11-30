import type { AiAnalysisProvider } from "./types";
import type { AiAnalysisResponse } from "./schemas";

export const demoAiProvider: AiAnalysisProvider = {
  async explain({ quote, assessment }) {
    const response: AiAnalysisResponse = {
      symbol: quote.symbol,
      assessment: assessment.assessment,
      status: assessment.status,
      summary: assessment.summary,
      reasons: assessment.reasons,
      risks: assessment.risks,
      dataTimestamp: assessment.dataTimestamp,
      isDemo: true,
    };
    return response;
  },
};
