// SummarizeBmiTrends Story: As a user, I want the application to provide a GenAI powered summary of my BMI trends over time, highlighting key improvements or areas needing attention, so that I can quickly understand my progress without needing to analyze the chart in detail.

'use server';

/**
 * @fileOverview Summarizes BMI trends over time, highlighting improvements and areas needing attention.
 *
 * - summarizeBmiTrends - A function that takes historical BMI data and returns a summary of trends.
 * - SummarizeBmiTrendsInput - The input type for the summarizeBmiTrends function.
 * - SummarizeBmiTrendsOutput - The return type for the summarizeBmiTrends function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeBmiTrendsInputSchema = z.array(
  z.object({
    date: z.string().describe('The date of the BMI measurement (YYYY-MM-DD).'),
    bmi: z.number().describe('The BMI value at that date.'),
  })
).describe('An array of historical BMI data points, each containing a date and BMI value.');

export type SummarizeBmiTrendsInput = z.infer<typeof SummarizeBmiTrendsInputSchema>;

const SummarizeBmiTrendsOutputSchema = z.object({
  summary: z.string().describe('A summary of the BMI trends over time, highlighting key improvements or areas needing attention.'),
});

export type SummarizeBmiTrendsOutput = z.infer<typeof SummarizeBmiTrendsOutputSchema>;

export async function summarizeBmiTrends(input: SummarizeBmiTrendsInput): Promise<SummarizeBmiTrendsOutput> {
  return summarizeBmiTrendsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeBmiTrendsPrompt',
  input: {schema: SummarizeBmiTrendsInputSchema},
  output: {schema: SummarizeBmiTrendsOutputSchema},
  prompt: `You are a health and wellness expert. Given the following BMI data over time, provide a concise summary of the user's BMI trends, highlighting any significant improvements, declines, or areas that need attention.

Data:
{{#each this}}
- Date: {{date}}, BMI: {{bmi}}
{{/each}}
`,
});

const summarizeBmiTrendsFlow = ai.defineFlow(
  {
    name: 'summarizeBmiTrendsFlow',
    inputSchema: SummarizeBmiTrendsInputSchema,
    outputSchema: SummarizeBmiTrendsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
