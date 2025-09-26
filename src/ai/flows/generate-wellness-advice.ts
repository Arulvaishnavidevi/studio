'use server';
/**
 * @fileOverview Generates general wellness advice.
 *
 * - generateWellnessAdvice - A function that generates wellness advice.
 * - GenerateWellnessAdviceOutput - The return type for the generateWellnessAdvice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateWellnessAdviceOutputSchema = z.object({
  advice: z
    .string()
    .describe('A list of general wellness tips covering diet, exercise, and mental well-being, formatted as a bulleted list.'),
});
export type GenerateWellnessAdviceOutput = z.infer<
  typeof GenerateWellnessAdviceOutputSchema
>;

export async function generateWellnessAdvice(): Promise<GenerateWellnessAdviceOutput> {
  return generateWellnessAdviceFlow();
}

const prompt = ai.definePrompt({
  name: 'generateWellnessAdvicePrompt',
  output: {schema: GenerateWellnessAdviceOutputSchema},
  prompt: `You are a friendly and encouraging health and wellness expert. 
Provide a few concise, actionable, and easy-to-follow tips for general well-being. 
Cover a mix of topics including nutrition, physical activity, and mental health. 
Format the advice as a bulleted list.`,
});

const generateWellnessAdviceFlow = ai.defineFlow(
  {
    name: 'generateWellnessAdviceFlow',
    outputSchema: GenerateWellnessAdviceOutputSchema,
  },
  async () => {
    const {output} = await prompt();
    return output!;
  }
);
