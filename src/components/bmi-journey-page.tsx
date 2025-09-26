'use client';

import { useState } from 'react';
import type { BmiEntry, BmiCategoryInfo, UnitSystem } from '@/lib/definitions';
import { CalculatorForm } from '@/components/calculator-form';
import { ResultDisplay } from '@/components/result-display';
import { BmiChart } from '@/components/bmi-chart';
import { HistorySection } from '@/components/history-section';
import { AiInsights } from '@/components/ai-insights';
import { ScaleIcon } from '@/components/icons';
import { calculateBmi, getBmiCategoryInfo } from '@/lib/bmi';
import { format } from 'date-fns';
import { Button } from './ui/button';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';

const initialHistory: BmiEntry[] = [
  { date: '2023-10-01', weight: 75, height: 180, bmi: 23.1 },
  { date: '2023-11-01', weight: 74, height: 180, bmi: 22.8 },
  { date: '2023-12-01', weight: 74.5, height: 180, bmi: 23.0 },
  { date: '2024-01-01', weight: 73, height: 180, bmi: 22.5 },
  { date: '2024-02-01', weight: 72, height: 180, bmi: 22.2 },
];

export default function BmiJourneyPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [currentBmiResult, setCurrentBmiResult] = useState<{ bmi: number; categoryInfo: BmiCategoryInfo } | null>(null);
  const [history, setHistory] = useState<BmiEntry[]>(initialHistory);
  const [bmiGoal, setBmiGoal] = useState<number>(22);

  const handleCalculate = (weight: number, height: number) => {
    const bmi = calculateBmi(weight, height, unitSystem);
    const categoryInfo = getBmiCategoryInfo(bmi);
    setCurrentBmiResult({ bmi, categoryInfo });

    const isTodayEntry = history.find(entry => entry.date === format(new Date(), 'yyyy-MM-dd'));
    if (!isTodayEntry) {
        addHistoryEntry({date: new Date(), weight, height});
    } else {
        // Update today's entry
        setHistory(prev => prev.map(entry => 
            entry.date === format(new Date(), 'yyyy-MM-dd') ? { ...entry, weight, height, bmi } : entry
        ));
    }
  };

  const addHistoryEntry = ({ date, weight, height }: { date: Date; weight: number; height: number; }) => {
    const formattedDate = format(date, 'yyyy-MM-dd');
    const bmi = calculateBmi(weight, height, unitSystem);
    
    // Avoid adding duplicate dates
    if (history.some(entry => entry.date === formattedDate)) {
      // Maybe show a toast notification here in a real app
      console.warn('An entry for this date already exists.');
      return;
    }
    
    const newEntry: BmiEntry = { date: formattedDate, weight, height, bmi };
    
    const updatedHistory = [...history, newEntry].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    setHistory(updatedHistory);
  };
  
  const removeHistoryEntry = (date: string) => {
    setHistory(prev => prev.filter(entry => entry.date !== date));
  };

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/login');
  };


  return (
    <main className="container mx-auto p-4 py-8 md:p-8 lg:p-12 font-sans">
      <header className="mb-10 text-center">
        <div className="flex justify-center items-center gap-4 mb-2">
          <ScaleIcon className="w-10 h-10 text-primary" />
          <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight text-foreground">
            BMI Journey
          </h1>
        </div>
        <div className="flex justify-center items-center gap-4">
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Welcome, {user?.email}!
            </p>
            <Button variant="link" onClick={handleLogout}>Logout</Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        <div className="lg:col-span-2 flex flex-col gap-8">
          <CalculatorForm
            unitSystem={unitSystem}
            onUnitSystemChange={setUnitSystem}
            onCalculate={handleCalculate}
          />
          {currentBmiResult && <ResultDisplay result={currentBmiResult} />}
        </div>
        <div className="lg:col-span-3 flex flex-col gap-8">
          <BmiChart history={history} goal={bmiGoal} onGoalChange={setBmiGoal} />
          <HistorySection history={history} addHistoryEntry={addHistoryEntry} removeHistoryEntry={removeHistoryEntry} unitSystem={unitSystem} />
          <AiInsights history={history} bmiGoal={bmiGoal} />
        </div>
      </div>
    </main>
  );
}
