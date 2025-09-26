'use client';

import { useState, useEffect } from 'react';
import type { BmiEntry, BmiCategoryInfo, UnitSystem } from '@/lib/definitions';
import { CalculatorForm } from '@/components/calculator-form';
import { ResultDisplay } from '@/components/result-display';
import { BmiChart } from '@/components/bmi-chart';
import { HistorySection } from '@/components/history-section';
import { AiInsights } from '@/components/ai-insights';
import { ScaleIcon } from '@/components/icons';
import { calculateBmi, getBmiCategoryInfo } from '@/lib/bmi';
import { format } from 'date-fns';

const initialHistory: BmiEntry[] = [
  { date: '2023-10-01', weight: 85, height: 175, bmi: 27.8 },
  { date: '2023-11-01', weight: 84, height: 175, bmi: 27.4 },
  { date: '2023-12-01', weight: 83, height: 175, bmi: 27.1 },
  { date: '2024-01-01', weight: 82, height: 175, bmi: 26.8 },
  { date: '2024-02-01', weight: 81, height: 175, bmi: 26.5 },
  { date: '2024-03-01', weight: 80, height: 175, bmi: 26.1 },
];


export default function BmiJourneyPage() {
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [currentBmiResult, setCurrentBmiResult] = useState<{ bmi: number; categoryInfo: BmiCategoryInfo } | null>(null);
  const [history, setHistory] = useState<BmiEntry[]>(initialHistory);
  const [bmiGoal, setBmiGoal] = useState<number>(22);
  const [loadingHistory, setLoadingHistory] = useState(false);


  const handleCalculate = async (weight: number, height: number) => {
    const bmi = calculateBmi(weight, height, unitSystem);
    const categoryInfo = getBmiCategoryInfo(bmi);
    setCurrentBmiResult({ bmi, categoryInfo });

    const today = format(new Date(), 'yyyy-MM-dd');
    const newEntry: BmiEntry = { date: today, weight, height, bmi };
    
    addHistoryEntry(newEntry);
  };

  const addHistoryEntry = (entry: BmiEntry) => {
    setHistory(prevHistory => {
        const existingEntryIndex = prevHistory.findIndex(e => e.date === entry.date);
        if (existingEntryIndex > -1) {
            const updatedHistory = [...prevHistory];
            updatedHistory[existingEntryIndex] = entry;
            return updatedHistory;
        }
        const newHistory = [...prevHistory, entry];
        return newHistory.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    });
  };
  
  const removeHistoryEntry = (date: string) => {
    setHistory(prevHistory => prevHistory.filter(e => e.date !== date));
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
        <div className='flex items-center justify-center gap-4'>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Track and visualize your Body Mass Index (BMI) over time.
            </p>
        </div>
      </header>
        {loadingHistory ? (
             <div className="flex h-48 items-center justify-center">
                <div className="flex items-center space-x-2">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <p className="text-muted-foreground">Loading Your BMI History...</p>
                </div>
            </div>
        ) : (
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
        )}
     
    </main>
  );
}
