'use client';

import { generatePersonalizedWeightLossTips } from '@/ai/flows/generate-personalized-weight-loss-tips';
import { generateWellnessAdvice } from '@/ai/flows/generate-wellness-advice';
import { summarizeBmiTrends } from '@/ai/flows/summarize-bmi-trends';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import type { BmiEntry } from '@/lib/definitions';
import { HeartPulse, Lightbulb, Sparkles } from 'lucide-react';
import { useState, useTransition, useMemo } from 'react';

type AiInsightsProps = {
  history: BmiEntry[];
  bmiGoal: number;
};

const parseBulletPoints = (text: string) => {
    if (!text) return [];
    return text.split('\n').map(item => item.trim().replace(/^-|^\*|^\•/, '').trim()).filter(item => item.length > 0);
}

export function AiInsights({ history, bmiGoal }: AiInsightsProps) {
  const [isSummaryPending, startSummaryTransition] = useTransition();
  const [isTipsPending, startTipsTransition] = useTransition();
  const [isAdvicePending, startAdviceTransition] = useTransition();
  const [summary, setSummary] = useState<string>('');
  const [tips, setTips] = useState<string>('');
  const [advice, setAdvice] = useState<string>('');
  const { toast } = useToast();

  const parsedTips = useMemo(() => parseBulletPoints(tips), [tips]);
  const parsedAdvice = useMemo(() => parseBulletPoints(advice), [advice]);


  const handleGetSummary = () => {
    startSummaryTransition(async () => {
      setSummary('');
      try {
        const bmiHistory = history.map(({ date, bmi }) => ({ date, bmi }));
        const result = await summarizeBmiTrends(bmiHistory);
        setSummary(result.summary);
      } catch (error) {
        toast({
          title: 'Error Generating Summary',
          description: 'There was an issue getting your AI summary. Please try again.',
          variant: 'destructive',
        });
      }
    });
  };

  const handleGetTips = () => {
    startTipsTransition(async () => {
      setTips('');
      try {
        const bmiHistory = history.map(({ date, bmi }) => ({ date, bmi }));
        const result = await generatePersonalizedWeightLossTips({ bmiHistory, bmiGoal: bmiGoal });
        setTips(result.tips);
      } catch (error) {
        toast({
          title: 'Error Generating Tips',
          description: 'There was an issue getting your AI tips. Please try again.',
          variant: 'destructive',
        });
      }
    });
  };

  const handleGetAdvice = () => {
    startAdviceTransition(async () => {
      setAdvice('');
      try {
        const result = await generateWellnessAdvice();
        setAdvice(result.advice);
      } catch (error) {
        toast({
          title: 'Error Generating Advice',
          description: 'There was an issue getting your wellness advice. Please try again.',
          variant: 'destructive',
        });
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI-Powered Insights</CardTitle>
        <CardDescription>Get personalized feedback on your progress and actionable tips.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="p-4 border rounded-lg bg-secondary/50 space-y-4">
          <div className="flex items-start gap-4">
            <Sparkles className="h-6 w-6 text-primary mt-1 shrink-0" />
            <div>
              <h4 className="font-semibold">Trends Summary</h4>
              <p className="text-sm text-muted-foreground mb-2">A quick overview of your progress so far.</p>
              {isSummaryPending ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              ) : summary ? (
                <p className="text-sm">{summary}</p>
              ) : (
                <Button size="sm" onClick={handleGetSummary} disabled={isSummaryPending}>
                  Summarize My Trends
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 border rounded-lg bg-secondary/50 space-y-4">
          <div className="flex items-start gap-4">
            <Lightbulb className="h-6 w-6 text-primary mt-1 shrink-0" />
            <div>
              <h4 className="font-semibold">Personalized Tips</h4>
              <p className="text-sm text-muted-foreground mb-2">Actionable advice to help you reach your goal.</p>
              {isTipsPending ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ) : parsedTips.length > 0 ? (
                <ul className="text-sm list-disc pl-5 space-y-1">
                  {parsedTips.map((tip, index) => (
                    <li key={index}>{tip}</li>
                  ))}
                </ul>
              ) : (
                <Button size="sm" onClick={handleGetTips} disabled={isTipsPending}>
                  Generate Tips
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 border rounded-lg bg-secondary/50 space-y-4">
          <div className="flex items-start gap-4">
            <HeartPulse className="h-6 w-6 text-primary mt-1 shrink-0" />
            <div>
              <h4 className="font-semibold">General Wellness Advice</h4>
              <p className="text-sm text-muted-foreground mb-2">General tips for a healthier lifestyle.</p>
              {isAdvicePending ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ) : parsedAdvice.length > 0 ? (
                <ul className="text-sm list-disc pl-5 space-y-1">
                  {parsedAdvice.map((item, index) => (
                      <li key={index}>{item}</li>
                  ))}
                </ul>
              ) : (
                <Button size="sm" onClick={handleGetAdvice} disabled={isAdvicePending}>
                  Get Wellness Advice
                </Button>
              )}
            </div>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
