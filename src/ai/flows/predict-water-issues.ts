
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
  leadContaminationPrediction: z.object({
      level: z.enum(['Low', 'Medium', 'High']).describe('The predicted level of lead contamination.'),
      confidence: z.number().describe('Confidence level of the prediction (0-1).'),
      explanation: z.string().describe('A brief explanation for the prediction.')
  }).describe('Prediction of lead contamination.')
});
export type PredictWaterIssuesOutput = z.infer<typeof PredictWaterIssuesOutputSchema>;

export async function predictWaterIssues(input: PredictWaterIssuesInput): Promise<PredictWaterIssuesOutput> {
  return predictWaterIssuesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictWaterIssuesPrompt',
  input: {schema: PredictWaterIssuesInputSchema},
  output: {schema: PredictWaterIssuesOutputSchema},
  prompt: `You are an expert in water quality management. Your tasks are:
1.  Analyze the provided historical water quality data to predict potential issues such as contamination or equipment failure.
2.  Specifically evaluate the risk of lead contamination based on the given parameters (pH, turbidity, temperature, TDS). Low pH and high temperature can increase lead leaching.
3.  Provide recommendations to prevent or mitigate these issues.

Historical Data:
{{#each historicalData}}
  - Timestamp: {{timestamp}}, pH: {{ph}}, Turbidity: {{turbidity}}, TDS: {{tds}}, Temperature: {{temperature}}
{{/each}}

{{#if weatherForecast}}
Weather Forecast:
{{weatherForecast}}
{{/if}}

Respond with a JSON object. The object must have two fields:
- "predictedIssues": A list of general predicted issues, each with its confidence (0-1), and specific, actionable recommendations.
- "leadContaminationPrediction": An object containing the predicted lead contamination level ('Low', 'Medium', or 'High'), the confidence (0-1), and a brief explanation for the prediction based on the data.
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
