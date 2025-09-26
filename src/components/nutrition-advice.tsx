'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Apple } from 'lucide-react';

const nutritionTips = [
    'Eat a variety of nutrient-rich foods, including fruits, vegetables, lean proteins, and whole grains.',
    'Stay hydrated by drinking plenty of water throughout the day.',
    'Limit processed foods, sugary drinks, and unhealthy fats.',
    'Practice mindful eating by paying attention to your body\'s hunger and fullness cues.',
    'Plan your meals and snacks to make healthier choices easier.',
    'Incorporate more fiber into your diet from sources like beans, lentils, and oats.'
];

export function NutritionAdvice() {

  return (
    <Card>
      <CardHeader>
        <CardTitle>Nutrition Advice</CardTitle>
        <CardDescription>Simple tips for a healthier diet.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="p-4 border rounded-lg bg-secondary/50 space-y-4">
            <div className="flex items-start gap-4">
                <Apple className="h-6 w-6 text-primary mt-1 shrink-0" />
                <div>
                    <h4 className="font-semibold">Healthy Eating Tips</h4>
                    <ul className="text-sm list-disc pl-5 space-y-2 mt-2">
                        {nutritionTips.map((tip, index) => (
                            <li key={index}>{tip}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
