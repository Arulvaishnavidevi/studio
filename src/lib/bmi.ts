import type { BmiCategory, BmiCategoryInfo, UnitSystem } from '@/lib/definitions';
import { TrendingDown, CheckCircle, TrendingUp, AlertCircle } from 'lucide-react';

export const calculateBmi = (weight: number, height: number, units: UnitSystem): number => {
  if (height === 0 || weight === 0) return 0;
  let bmi;
  if (units === 'metric') {
    // weight in kg, height in cm
    const heightInMeters = height / 100;
    bmi = weight / (heightInMeters * heightInMeters);
  } else {
    // weight in lbs, height in inches
    bmi = (weight / (height * height)) * 703;
  }
  return parseFloat(bmi.toFixed(1));
};

export const getBmiCategory = (bmi: number): BmiCategory => {
  if (bmi < 18.5) return 'Underweight';
  if (bmi >= 18.5 && bmi <= 24.9) return 'Normal';
  if (bmi >= 25 && bmi <= 29.9) return 'Overweight';
  return 'Obese';
};

export const getBmiCategoryInfo = (bmi: number): BmiCategoryInfo => {
    const category = getBmiCategory(bmi);
    switch (category) {
        case 'Underweight':
            return {
                category,
                range: 'BMI < 18.5',
                color: 'text-chart-1',
                Icon: TrendingDown,
            };
        case 'Normal':
            return {
                category,
                range: 'BMI 18.5 - 24.9',
                color: 'text-chart-2',
                Icon: CheckCircle,
            };
        case 'Overweight':
            return {
                category,
                range: 'BMI 25 - 29.9',
                color: 'text-chart-4',
                Icon: TrendingUp,
            };
        case 'Obese':
            return {
                category,
                range: 'BMI \u2265 30',
                color: 'text-chart-5',
                Icon: AlertCircle,
            };
    }
};

export const convertHeightToImperial = (cm: number) => {
    const totalInches = cm / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return { feet, inches };
}

export const convertHeightToMetric = (feet: number, inches: number) => {
    const totalInches = (feet * 12) + inches;
    return Math.round(totalInches * 2.54);
}
