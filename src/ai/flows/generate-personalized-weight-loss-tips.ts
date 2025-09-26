'use server';
/**
 * @fileOverview Generates personalized weight loss tips based on BMI history and BMI goals.
 *
 * - generatePersonalizedWeightLossTips - A function that generates personalized weight loss tips.
 * - GeneratePersonalizedWeightLossTipsInput - The input type for the generatePersonalizedWeightLossTips function.
 * - GeneratePersonalizedWeightLossTipsOutput - The return type for the generatePersonalizedWeightLossTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePersonalizedWeightLossTipsInputSchema = z.object({
  bmiHistory: z
    .array(z.object({
      date: z.string().describe('Date of the BMI measurement (YYYY-MM-DD).'),
      bmi: z.number().describe('The BMI value.'),
    }))
    .describe('Historical BMI data of the user.'),
  bmiGoal: z
    .number()
    .describe('The target BMI value the user wants to achieve.'),
});
export type GeneratePersonalizedWeightLossTipsInput = z.infer<
  typeof GeneratePersonalizedWeightLossTipsInputSchema
>;

const GeneratePersonalizedWeightLossTipsOutputSchema = z.object({
  tips: z
    .string()
    .describe('Personalized weight loss tips based on BMI history and BMI goal. The tips should be formatted as a bulleted list.'),
});
export type GeneratePersonalizedWeightLossTipsOutput = z.infer<
  typeof GeneratePersonalizedWeightLossTipsOutputSchema
>;

export async function generatePersonalizedWeightLossTips(
  input: GeneratePersonalizedWeightLossTipsInput
): Promise<GeneratePersonalizedWeightLossTipsOutput> {
  return generatePersonalizedWeightLossTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePersonalizedWeightLossTipsPrompt',
  input: {schema: GeneratePersonalizedWeightLossTipsInputSchema},
  output: {schema: GeneratePersonalizedWeightLossTipsOutputSchema},
  prompt: `You are a helpful and encouraging fitness and nutrition expert. Based on the user's BMI history and their goal, provide actionable and personalized tips to help them reach their target BMI.

User's BMI History:
{{#each bmiHistory}}
- On {{date}}, BMI was {{bmi}}.
{{/each}}

User's BMI Goal: {{bmiGoal}}

Provide a few concise, encouraging, and easy-to-follow tips as a bulleted list to help the user achieve their goal.`,
});

const generatePersonalizedWeightLossTipsFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedWeightLossTipsFlow',
    inputSchema: GeneratePersonalizedWeightLossTipsInputSchema,
    outputSchema: GeneratePersonalizedWeightLossTipsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
