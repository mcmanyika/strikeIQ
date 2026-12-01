import type { AiAnalysisResponse } from "./schemas";
import type {
  IndicatorSnapshot,
  StockAssessment,
  StockQuote,
} from "@/types";
import type { NewsArticle } from "@/lib/news/types";
import type { OptionsActivitySummary } from "@/lib/signal-engine/context-modules";

export interface AiExplainInput {
  quote: StockQuote;
  assessment: StockAssessment;
  news: NewsArticle[];
  experienceLevel?: "beginner" | "intermediate" | "advanced" | null;
  indicators?: IndicatorSnapshot | null;
  optionsActivity?: OptionsActivitySummary | null;
  earningsHint?: string | null;
}

export interface AiAnalysisProvider {
  explain(input: AiExplainInput): Promise<AiAnalysisResponse>;
}
