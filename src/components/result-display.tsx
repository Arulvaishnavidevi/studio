'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { BmiCategoryInfo } from '@/lib/definitions';
import { cn } from '@/lib/utils';

type ResultDisplayProps = {
  result: {
    bmi: number;
    categoryInfo: BmiCategoryInfo;
  };
};

const bmiRanges = {
  Underweight: { min: 10, max: 18.5 },
  Normal: { min: 18.5, max: 24.9 },
  Overweight: { min: 25, max: 29.9 },
  Obese: { min: 30, max: 40 },
};

export function ResultDisplay({ result }: ResultDisplayProps) {
  const { bmi, categoryInfo } = result;
  const { Icon, color, category, range } = categoryInfo;
  const { min, max } = bmiRanges[category];
  const progressValue = ((bmi - min) / (max - min)) * 100;

  return (
    <Card className="text-center">
      <CardHeader>
        <CardTitle>Your Result</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-center gap-4">
          <p className="text-6xl font-bold text-foreground">{bmi.toFixed(1)}</p>
          <div className="text-left">
            <p className={cn('text-2xl font-semibold', color)}>{category}</p>
            <p className="text-sm text-muted-foreground">{range}</p>
          </div>
        </div>
        <div className="w-full pt-2">
            <Progress value={Math.max(0, Math.min(100, progressValue))} className={cn('[&>*]:bg-accent')} />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>{min}</span>
                <span>{max}</span>
            </div>
        </div>
        <div className={cn('flex items-center justify-center gap-2 p-3 rounded-lg bg-secondary', color)}>
          <Icon className="h-5 w-5" />
          <p className="font-medium text-foreground">You are in the {category.toLowerCase()} weight range.</p>
        </div>
      </CardContent>
    </Card>
  );
}
