import { z } from "zod";

export const aiAnalysisSchema = z.object({
  symbol: z.string().min(1).max(12),
  assessment: z.enum(["CALL", "PUT", "WAIT"]),
  status: z.enum([
    "DEVELOPING",
    "AWAITING_CONFIRMATION",
    "CONDITIONS_MET",
    "INVALIDATED",
    "INSUFFICIENT_DATA",
  ]),
  summary: z.string().min(1).max(280),
  reasons: z.array(z.string().min(1).max(160)).min(1).max(5),
  risks: z.array(z.string().min(1).max(160)).min(1).max(5),
  dataTimestamp: z.string().datetime().nullable(),
  isDemo: z.boolean(),
});

export type AiAnalysisResponse = z.infer<typeof aiAnalysisSchema>;
