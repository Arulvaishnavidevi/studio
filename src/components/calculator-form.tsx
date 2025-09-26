'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { UnitSystem } from '@/lib/definitions';
import { Ruler, Weight } from 'lucide-react';
import { convertHeightToImperial, convertHeightToMetric } from '@/lib/bmi';
import { useEffect } from 'react';

const formSchema = z.object({
  weight: z.coerce.number().positive('Weight must be positive.'),
  height: z.coerce.number().positive('Height must be positive.'),
  height_ft: z.coerce.number().int().nonnegative().optional(),
  height_in: z.coerce.number().int().nonnegative().optional(),
});

type CalculatorFormProps = {
  unitSystem: UnitSystem;
  onUnitSystemChange: (units: UnitSystem) => void;
  onCalculate: (weight: number, height: number) => void;
};

export function CalculatorForm({ unitSystem, onUnitSystemChange, onCalculate }: CalculatorFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      weight: 70,
      height: 175,
      height_ft: 5,
      height_in: 9,
    },
  });

  const handleUnitSystemChange = (newUnitSystem: UnitSystem) => {
    const values = form.getValues();
    let newWeight = values.weight;
    let newHeight = values.height;
    let newHeightFt = values.height_ft || 0;
    let newHeightIn = values.height_in || 0;

    if (newUnitSystem === 'metric' && unitSystem === 'imperial') {
      // from imperial to metric
      newWeight = values.weight / 2.20462;
      const totalInches = (values.height_ft || 0) * 12 + (values.height_in || 0);
      newHeight = totalInches * 2.54;
    } else if (newUnitSystem === 'imperial' && unitSystem === 'metric') {
      // from metric to imperial
      newWeight = values.weight * 2.20462;
      const { feet, inches } = convertHeightToImperial(values.height);
      newHeightFt = feet;
      newHeightIn = inches;
      newHeight = values.height; // Keep cm value for hidden field
    }

    form.reset({
      weight: Math.round(newWeight),
      height: Math.round(newHeight),
      height_ft: newHeightFt,
      height_in: Math.round(newHeightIn),
    });
    onUnitSystemChange(newUnitSystem);
  }

  function onSubmit(values: z.infer<typeof formSchema>) {
    let height = values.height;
    if (unitSystem === 'imperial') {
      height = (values.height_ft || 0) * 12 + (values.height_in || 0);
    }
    onCalculate(values.weight, height);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>BMI Calculator</CardTitle>
        <CardDescription>Enter your details to calculate your Body Mass Index.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="unitSystem"
              render={() => (
                <FormItem className="space-y-3">
                  <FormLabel>Unit System</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={(value) => handleUnitSystemChange(value as UnitSystem)}
                      value={unitSystem}
                      className="flex space-x-4"
                    >
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="metric" />
                        </FormControl>
                        <FormLabel className="font-normal">Metric (kg, cm)</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="imperial" />
                        </FormControl>
                        <FormLabel className="font-normal">Imperial (lbs, ft, in)</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="weight"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Weight ({unitSystem === 'metric' ? 'kg' : 'lbs'})</FormLabel>
                  <div className="relative">
                    <Weight className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <FormControl>
                      <Input type="number" placeholder={unitSystem === 'metric' ? "e.g. 70" : "e.g. 155"} {...field} className="pl-10" />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {unitSystem === 'metric' ? (
              <FormField
                control={form.control}
                name="height"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Height (cm)</FormLabel>
                    <div className="relative">
                      <Ruler className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <FormControl>
                        <Input type="number" placeholder="e.g. 175" {...field} className="pl-10" />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : (
              <div className="flex gap-4">
                <FormField
                  control={form.control}
                  name="height_ft"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Height (ft)</FormLabel>
                      <div className="relative">
                         <Ruler className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <FormControl>
                          <Input type="number" placeholder="e.g. 5" {...field} className="pl-10" />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="height_in"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>(in)</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g. 9" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
              Calculate BMI
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
