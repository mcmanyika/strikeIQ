import type { AiAnalysisResponse } from "./schemas";
import type { StockAssessment, StockQuote } from "@/types";
import type { NewsArticle } from "@/lib/news/types";

export interface AiExplainInput {
  quote: StockQuote;
  assessment: StockAssessment;
  news: NewsArticle[];
  experienceLevel?: "beginner" | "intermediate" | "advanced" | null;
}

export interface AiAnalysisProvider {
  explain(input: AiExplainInput): Promise<AiAnalysisResponse>;
}
