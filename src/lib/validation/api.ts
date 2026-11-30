import { z } from "zod";

export const symbolParamSchema = z
  .string()
  .trim()
  .min(1)
  .max(12)
  .regex(/^[A-Za-z.]+$/, "Invalid symbol");

export const chartRangeSchema = z.enum(["1D", "1W", "1M", "3M", "1Y"]);

export const searchQuerySchema = z.string().trim().min(1).max(64);

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}
