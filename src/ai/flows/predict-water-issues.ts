'use server';

/**
 * @fileOverview A water issue prediction AI agent.
 *
 * - predictWaterIssues - A function that handles the prediction of potential water issues.
 * - PredictWaterIssuesInput - The input type for the predictWaterIssues function.
 * - PredictWaterIssuesOutput - The return type for the predictWaterIssues function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HistoricalDataSchema = z.array(
  z.object({
    timestamp: z.string().describe('Timestamp of the reading (ISO format).'),
    ph: z.number().describe('pH value of the water.'),
    turbidity: z.number().describe('Turbidity of the water (NTU).'),
    tds: z.number().describe('Total Dissolved Solids (ppm).'),
    temperature: z.number().describe('Water temperature (Celsius).'),
  })
).describe('Historical water quality data.');

const PredictWaterIssuesInputSchema = z.object({
  historicalData: HistoricalDataSchema,
  weatherForecast: z.string().optional().describe('Optional weather forecast information.'),
});
export type PredictWaterIssuesInput = z.infer<typeof PredictWaterIssuesInputSchema>;

const PredictWaterIssuesOutputSchema = z.object({
  predictedIssues: z.array(
    z.object({
      issue: z.string().describe('The predicted water quality issue.'),
      confidence: z.number().describe('Confidence level of the prediction (0-1).'),
      recommendations: z.array(z.string()).describe('Recommendations to prevent or mitigate the issue.'),
    })
  ).describe('List of predicted water quality issues and recommendations.'),
});
export type PredictWaterIssuesOutput = z.infer<typeof PredictWaterIssuesOutputSchema>;

export async function predictWaterIssues(input: PredictWaterIssuesInput): Promise<PredictWaterIssuesOutput> {
  return predictWaterIssuesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictWaterIssuesPrompt',
  input: {schema: PredictWaterIssuesInputSchema},
  output: {schema: PredictWaterIssuesOutputSchema},
  prompt: `You are an expert in water quality management. Analyze the provided historical water quality data and predict potential issues such as contamination or equipment failure. Provide recommendations to prevent or mitigate these issues.

Historical Data:
{{#each historicalData}}
  - Timestamp: {{timestamp}}, pH: {{ph}}, Turbidity: {{turbidity}}, TDS: {{tds}}, Temperature: {{temperature}}
{{/each}}

{{#if weatherForecast}}
Weather Forecast:
{{weatherForecast}}
{{/if}}

Respond with a JSON object with a "predictedIssues" field that lists each predicted issue, its confidence (0-1), and specific, actionable recommendations.
`,
});

const predictWaterIssuesFlow = ai.defineFlow(
  {
    name: 'predictWaterIssuesFlow',
    inputSchema: PredictWaterIssuesInputSchema,
    outputSchema: PredictWaterIssuesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
