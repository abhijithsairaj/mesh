"use client";

import { useState } from "react";
import { Activity, Wind, Gauge, ShieldCheck, AlertCircle } from "lucide-react";

interface TrendPoint {
  time: string;
  particles05: number; // /m3
  pressure: number;    // Pa
  temp: number;        // C
  humidity: number;    // %
}

const mock24hData: TrendPoint[] = [
  { time: "00:00", particles05: 62400, pressure: 18.2, temp: 20.8, humidity: 43.1 },
  { time: "02:00", particles05: 58900, pressure: 18.4, temp: 20.7, humidity: 42.9 },
  { time: "04:00", particles05: 61200, pressure: 18.3, temp: 20.9, humidity: 43.4 },
  { time: "06:00", particles05: 74500, pressure: 17.9, temp: 21.1, humidity: 44.0 },
  { time: "08:00", particles05: 89300, pressure: 17.6, temp: 21.4, humidity: 44.5 },
  { time: "10:00", particles05: 96800, pressure: 18.1, temp: 21.5, humidity: 43.8 },
  { time: "12:00", particles05: 92400, pressure: 18.5, temp: 21.3, humidity: 43.2 },
  { time: "14:00", particles05: 87600, pressure: 18.7, temp: 21.2, humidity: 43.5 },
  { time: "16:00", particles05: 84200, pressure: 18.5, temp: 21.2, humidity: 43.8 },
  { time: "18:00", particles05: 78100, pressure: 18.2, temp: 21.0, humidity: 43.1 },
  { time: "20:00", particles05: 69400, pressure: 18.3, temp: 20.9, humidity: 42.8 },
  { time: "22:00", particles05: 63100, pressure: 18.4, temp: 20.8, humidity: 43.0 },
];

export function CleanroomTrendChart() {
  const [activeMetric, setActiveMetric] = useState<"particles" | "pressure">("particles");
  const [hoveredPoint, setHoveredPoint] = useState<TrendPoint | null>(null);

  const width = 640;
  const height = 180;
  const padding = { top: 20, right: 30, bottom: 30, left: 50 };

  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  // Limits
  const particleLimit = 352000; // ISO 7 limit
  const pressureMinLimit = 15.0; // Pa

  const maxVal = activeMetric === "particles" ? 150000 : 25;
  const minVal = activeMetric === "particles" ? 40000 : 10;

  const getX = (idx: number) => padding.left + (idx / (mock24hData.length - 1)) * innerWidth;
  const getY = (val: number) =>
    padding.top + innerHeight - ((val - minVal) / (maxVal - minVal)) * innerHeight;

  // Build SVG path
  const points = mock24hData.map((d, i) => {
    const val = activeMetric === "particles" ? d.particles05 : d.pressure;
    return `${getX(i)},${getY(val)}`;
  });
  const pathD = `M ${points.join(" L ")}`;
  const areaD = `${pathD} L ${getX(mock24hData.length - 1)},${height - padding.bottom} L ${padding.left},${height - padding.bottom} Z`;

  return (
    <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
      {/* Header & Metric Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          <h3 className="font-bold text-sm text-foreground">24-Hour Telemetry Continuous Trend</h3>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
            BMS Polling (5m Interval)
          </span>
        </div>

        <div className="flex items-center gap-1 bg-muted p-0.5 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setActiveMetric("particles")}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
              activeMetric === "particles"
                ? "bg-background text-foreground shadow-xs font-bold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            0.5 µm Particulate
          </button>
          <button
            type="button"
            onClick={() => setActiveMetric("pressure")}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
              activeMetric === "pressure"
                ? "bg-background text-foreground shadow-xs font-bold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Differential Pressure (ΔP)
          </button>
        </div>
      </div>

      {/* SVG Chart */}
      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-44 select-none"
        >
          <defs>
            <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.35" />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="pressureGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line
            x1={padding.left}
            y1={padding.top}
            x2={width - padding.right}
            y2={padding.top}
            stroke="currentColor"
            strokeOpacity="0.08"
          />
          <line
            x1={padding.left}
            y1={padding.top + innerHeight / 2}
            x2={width - padding.right}
            y2={padding.top + innerHeight / 2}
            stroke="currentColor"
            strokeOpacity="0.08"
          />
          <line
            x1={padding.left}
            y1={height - padding.bottom}
            x2={width - padding.right}
            y2={height - padding.bottom}
            stroke="currentColor"
            strokeOpacity="0.15"
          />

          {/* Regulatory Limit Line for Pressure */}
          {activeMetric === "pressure" && (
            <g>
              <line
                x1={padding.left}
                y1={getY(pressureMinLimit)}
                x2={width - padding.right}
                y2={getY(pressureMinLimit)}
                stroke="#ef4444"
                strokeDasharray="4 3"
                strokeWidth="1.5"
              />
              <text
                x={width - padding.right - 4}
                y={getY(pressureMinLimit) - 4}
                fill="#ef4444"
                fontSize="9"
                fontWeight="bold"
                textAnchor="end"
              >
                Min Spec (15 Pa)
              </text>
            </g>
          )}

          {/* Area fill */}
          <path
            d={areaD}
            fill={activeMetric === "particles" ? "url(#trendGradient)" : "url(#pressureGradient)"}
          />

          {/* Line stroke */}
          <path
            d={pathD}
            fill="none"
            stroke={activeMetric === "particles" ? "hsl(var(--primary))" : "#10b981"}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Points */}
          {mock24hData.map((d, i) => {
            const val = activeMetric === "particles" ? d.particles05 : d.pressure;
            const cx = getX(i);
            const cy = getY(val);
            const isHovered = hoveredPoint?.time === d.time;

            return (
              <g key={d.time} className="cursor-pointer" onMouseEnter={() => setHoveredPoint(d)}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? "5" : "3"}
                  fill="hsl(var(--background))"
                  stroke={activeMetric === "particles" ? "hsl(var(--primary))" : "#10b981"}
                  strokeWidth="2"
                  className="transition-all duration-100"
                />
                {/* Time Axis Labels */}
                <text
                  x={cx}
                  y={height - 12}
                  fill="currentColor"
                  opacity="0.5"
                  fontSize="9"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {d.time}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Readout Tooltip */}
        {hoveredPoint && (
          <div className="absolute top-2 right-4 p-2 rounded-lg bg-card/95 border border-border shadow-lg text-xs space-y-0.5 backdrop-blur-xs font-mono animate-in fade-in duration-100">
            <div className="text-[10px] text-muted-foreground font-sans font-bold">
              Time: {hoveredPoint.time} (Calibrated BMS)
            </div>
            <div className="text-primary font-bold">
              0.5 µm: {hoveredPoint.particles05.toLocaleString()} / m³
            </div>
            <div className="text-emerald-600 dark:text-emerald-400 font-bold">
              ΔP: +{hoveredPoint.pressure} Pa
            </div>
            <div className="text-muted-foreground text-[10px]">
              {hoveredPoint.temp}°C • {hoveredPoint.humidity}% RH
            </div>
          </div>
        )}
      </div>

      {/* Footer Specs */}
      <div className="flex flex-wrap items-center justify-between text-[11px] text-muted-foreground pt-1 border-t border-border/60">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>ISO 14644-1 Class 7 Sterile Packaging Enclosure (Airflow: 60 air changes/hr)</span>
        </div>
        <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
          Current Margin: 76.1% Below Upper Limit
        </span>
      </div>
    </div>
  );
}
