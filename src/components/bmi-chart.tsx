'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Slider } from '@/components/ui/slider';
import type { BmiEntry } from '@/lib/definitions';
import { LineChart, CartesianGrid, XAxis, YAxis, Line, ReferenceLine, Tooltip } from 'recharts';

type BmiChartProps = {
  history: BmiEntry[];
  goal: number;
  onGoalChange: (goal: number) => void;
};

const chartConfig = {
  bmi: {
    label: 'BMI',
    color: 'hsl(var(--primary))',
  },
  goal: {
    label: 'Goal',
    color: 'hsl(var(--accent))',
  },
};

export function BmiChart({ history, goal, onGoalChange }: BmiChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your BMI Journey</CardTitle>
        <CardDescription>
          This chart visualizes your BMI changes over time. Your current goal is {goal.toFixed(1)}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <ChartContainer config={chartConfig} className="h-64 w-full">
            <LineChart
              data={history}
              margin={{
                top: 5,
                right: 10,
                left: -20,
                bottom: 0,
              }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })} />
              <YAxis domain={['dataMin - 2', 'dataMax + 2']} allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} />
              <Tooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    indicator="dot"
                    labelFormatter={(label, payload) => {
                      if (payload && payload.length > 0) {
                        return `Date: ${new Date(payload[0].payload.date).toLocaleDateString()}`
                      }
                      return label
                    }}
                  />
                }
              />
              <Line dataKey="bmi" type="monotone" stroke="var(--color-bmi)" strokeWidth={2} dot={true} />
              <ReferenceLine y={goal} stroke="var(--color-goal)" strokeDasharray="3 3" strokeWidth={2} />
            </LineChart>
          </ChartContainer>
          <div className="space-y-2">
            <label htmlFor="goal-slider" className="text-sm font-medium">
              Adjust Your Goal BMI: {goal.toFixed(1)}
            </label>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">15</span>
              <Slider
                id="goal-slider"
                min={15}
                max={40}
                step={0.1}
                value={[goal]}
                onValueChange={(value) => onGoalChange(value[0])}
                className="[&>span:first-child]:h-2"
              />
              <span className="text-sm text-muted-foreground">40</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
