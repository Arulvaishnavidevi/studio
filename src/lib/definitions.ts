import type { LucideIcon } from 'lucide-react';

export type UnitSystem = 'metric' | 'imperial';

export type BmiEntry = {
  date: string;
  weight: number;
  height: number;
  bmi: number;
};

export type BmiCategory = 'Underweight' | 'Normal' | 'Overweight' | 'Obese';

export type BmiCategoryInfo = {
  category: BmiCategory;
  range: string;
  color: string;
  Icon: LucideIcon;
};
