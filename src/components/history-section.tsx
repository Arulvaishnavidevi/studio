'use client';

import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { BmiEntry, UnitSystem } from '@/lib/definitions';
import { CalendarIcon, PlusCircle, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { calculateBmi } from '@/lib/bmi';

const formSchema = z.object({
  date: z.date(),
  weight: z.coerce.number().positive('Weight must be positive.'),
  height: z.coerce.number().positive('Height must be positive.'),
});

type HistorySectionProps = {
  history: BmiEntry[];
  addHistoryEntry: (entry: BmiEntry) => void;
  removeHistoryEntry: (date: string) => void;
  unitSystem: UnitSystem;
};

export function HistorySection({ history, addHistoryEntry, removeHistoryEntry, unitSystem }: HistorySectionProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date(),
      weight: 70,
      height: 175,
    },
  });

  useEffect(() => {
    form.reset({
        date: new Date(),
        weight: unitSystem === 'metric' ? 70 : 155,
        height: unitSystem === 'metric' ? 175 : 69,
    });
  }, [unitSystem, form, isFormOpen]);


  function onSubmit(values: z.infer<typeof formSchema>) {
    const newEntry: BmiEntry = {
        date: format(values.date, 'yyyy-MM-dd'),
        weight: values.weight,
        height: values.height,
        bmi: calculateBmi(values.weight, values.height, unitSystem)
    }
    addHistoryEntry(newEntry);
    form.reset();
    setIsFormOpen(false);
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Data History</CardTitle>
          <CardDescription>Manage and view your past BMI entries.</CardDescription>
        </div>
        {!isFormOpen && (
            <Button variant="ghost" size="sm" onClick={() => setIsFormOpen(true)}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Entry
            </Button>
        )}
      </CardHeader>
      <CardContent>
        {isFormOpen && (
          <div className="p-4 border rounded-lg mb-6 bg-secondary/50">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={'outline'}
                              className={cn('pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}
                            >
                              {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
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
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="height"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Height ({unitSystem === 'metric' ? 'cm' : 'in'})</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                </div>
                <div className="flex justify-end gap-2">
                    <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>Cancel</Button>
                    <Button type="submit">Save Entry</Button>
                </div>
              </form>
            </Form>
          </div>
        )}

        <div className="max-h-64 overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Weight</TableHead>
                <TableHead className="text-right">Height</TableHead>
                <TableHead className="text-right">BMI</TableHead>
                <TableHead className="w-[40px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.length > 0 ? (
                history.map((entry) => (
                  <TableRow key={entry.date}>
                    <TableCell>{format(new Date(entry.date), 'dd MMM, yyyy')}</TableCell>
                    <TableCell className="text-right">{entry.weight.toFixed(1)} {unitSystem === 'metric' ? 'kg' : 'lbs'}</TableCell>
                    <TableCell className="text-right">{entry.height.toFixed(1)} {unitSystem === 'metric' ? 'cm' : 'in'}</TableCell>
                    <TableCell className="text-right font-medium">{entry.bmi.toFixed(1)}</TableCell>
                    <TableCell>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete this entry from your history.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => removeHistoryEntry(entry.date)}>Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    No historical data yet. Add your first entry!
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
