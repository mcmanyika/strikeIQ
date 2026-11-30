"use client";

import { useEffect, useRef, useState } from "react";
import {
  CandlestickSeries,
  ColorType,
  LineSeries,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type LineData,
  type Time,
} from "lightweight-charts";
import { Button } from "@/components/ui/button";
import { DEMO_MODE } from "@/config/app";
import { fetchBars } from "@/lib/api/client";
import { getDemoBars } from "@/lib/demo/stocks";
import { cn } from "@/lib/utils";
import type { ChartRange, PriceBar } from "@/types";

const RANGES: ChartRange[] = [
  { key: "1D", label: "1D" },
  { key: "1W", label: "1W" },
  { key: "1M", label: "1M" },
  { key: "3M", label: "3M" },
  { key: "1Y", label: "1Y" },
];

export function PriceChart({
  symbol,
  bars: initialBars,
  isDemo,
}: {
  symbol: string;
  bars?: PriceBar[];
  isDemo?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Line"> | ISeriesApi<"Candlestick"> | null>(
    null,
  );
  const [range, setRange] = useState<ChartRange["key"]>("1D");
  const [mode, setMode] = useState<"line" | "candle">("line");
  const [bars, setBars] = useState<PriceBar[]>(initialBars ?? []);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      height: 220,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#737373",
      },
      grid: {
        vertLines: { color: "rgba(115,115,115,0.08)" },
        horzLines: { color: "rgba(115,115,115,0.08)" },
      },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false },
    });
    chartRef.current = chart;

    const ro = new ResizeObserver(() => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError(null);
      try {
        if (DEMO_MODE || isDemo) {
          const next = getDemoBars(symbol, range);
          if (!cancelled) setBars(next);
          return;
        }
        const res = await fetchBars(symbol, range);
        if (!cancelled) setBars(res.bars);
      } catch (err) {
        if (!cancelled) {
          setBars([]);
          setError(err instanceof Error ? err.message : "Chart data unavailable");
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [symbol, range, isDemo]);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    if (seriesRef.current) {
      chart.removeSeries(seriesRef.current);
      seriesRef.current = null;
    }

    if (bars.length === 0) return;

    if (mode === "line") {
      const series = chart.addSeries(LineSeries, {
        color: "#a3a3a3",
        lineWidth: 2,
      });
      const data: LineData[] = bars.map((b) => ({
        time: b.time as Time,
        value: b.close,
      }));
      series.setData(data);
      seriesRef.current = series;
    } else {
      const series = chart.addSeries(CandlestickSeries, {
        upColor: "#f5f5f5",
        downColor: "#525252",
        borderVisible: false,
        wickUpColor: "#a3a3a3",
        wickDownColor: "#737373",
      });
      const data: CandlestickData[] = bars.map((b) => ({
        time: b.time as Time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
      }));
      series.setData(data);
      seriesRef.current = series;
    }

    chart.timeScale().fitContent();
  }, [bars, mode]);

  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-0.5">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRange(r.key)}
              className={cn(
                "rounded-md px-2 py-1 text-[11px] font-medium",
                range === r.key
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          <Button
            size="sm"
            variant={mode === "line" ? "default" : "outline"}
            onClick={() => setMode("line")}
          >
            Line
          </Button>
          <Button
            size="sm"
            variant={mode === "candle" ? "default" : "outline"}
            onClick={() => setMode("candle")}
          >
            Candles
          </Button>
        </div>
      </div>
      <div ref={containerRef} className="w-full" />
      <p className="mt-2 text-[11px] text-muted-foreground">
        {error
          ? error
          : DEMO_MODE || isDemo
            ? "Demo chart data — not a live market feed."
            : "Live market bars via configured provider."}
      </p>
    </div>
  );
}
