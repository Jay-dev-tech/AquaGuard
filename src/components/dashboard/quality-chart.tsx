"use client";

import type { FC } from 'react';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ChartDataPoint } from '@/lib/data';
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '../ui/chart';

interface QualityChartProps {
  data: ChartDataPoint[];
}

const chartConfig = {
  pH: {
    label: "pH",
    color: "hsl(var(--chart-1))",
  },
  Turbidity: {
    label: "Turbidity",
    color: "hsl(var(--chart-2))",
  },
  TDS: {
    label: "TDS",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig;


export const QualityChart: FC<QualityChartProps> = ({ data }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Water Quality - Last 24 Hours</CardTitle>
        <CardDescription>
          Real-time tracking of key water quality parameters.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ChartContainer config={chartConfig} className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                accessibilityLayer
                data={data}
                margin={{
                  top: 5,
                  right: 10,
                  left: -10,
                  bottom: 0,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="time"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  yAxisId="left"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value.toFixed(1)}`}
                  domain={['dataMin - 0.5', 'dataMax + 0.5']}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${Math.round(value)}`}
                />
                <Tooltip
                  cursor={{ stroke: 'hsl(var(--border))', strokeWidth: 1, strokeDasharray: "3 3" }}
                  content={<ChartTooltipContent indicator="line" />}
                />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="pH"
                  stroke="var(--color-pH)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="Turbidity"
                  stroke="var(--color-Turbidity)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="TDS"
                  stroke="var(--color-TDS)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};
