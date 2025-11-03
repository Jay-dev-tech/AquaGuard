'use server';

/**
 * @fileOverview This file contains the Genkit flow for proactive system maintenance.
 *
 * It leverages generative AI to analyze operational data from the borehole and water management system
 * to predict maintenance needs.
 *
 * - proactiveSystemMaintenance - The main function to initiate the maintenance prediction flow.
 * - ProactiveSystemMaintenanceInput - The input type for the proactiveSystemMaintenance function.
 * - ProactiveSystemMaintenanceOutput - The output type for the proactiveSystemMaintenance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProactiveSystemMaintenanceInputSchema = z.object({
  temperature: z.number().describe('Temperature of the system.'),
  flowRate: z.number().describe('Flow rate of the water.'),
  pressure: z.number().describe('Pressure of the system.'),
  pumpActivity: z.string().describe('Pump activity logs.'),
});
export type ProactiveSystemMaintenanceInput = z.infer<
  typeof ProactiveSystemMaintenanceInputSchema
>;

const ProactiveSystemMaintenanceOutputSchema = z.object({
  prediction: z
    .string()
    .describe('Predicted maintenance needs and recommendations.'),
  confidenceLevel: z
    .number()
    .describe('Confidence level of the prediction (0-1).'),
});
export type ProactiveSystemMaintenanceOutput = z.infer<
  typeof ProactiveSystemMaintenanceOutputSchema
>;

export async function proactiveSystemMaintenance(
  input: ProactiveSystemMaintenanceInput
): Promise<ProactiveSystemMaintenanceOutput> {
  return proactiveSystemMaintenanceFlow(input);
}

const proactiveSystemMaintenancePrompt = ai.definePrompt({
  name: 'proactiveSystemMaintenancePrompt',
  input: {schema: ProactiveSystemMaintenanceInputSchema},
  output: {schema: ProactiveSystemMaintenanceOutputSchema},
  prompt: `You are an expert in water management systems and borehole maintenance.
  Analyze the following operational data to predict potential maintenance needs and provide recommendations.

  Temperature: {{{temperature}}}
  Flow Rate: {{{flowRate}}}
  Pressure: {{{pressure}}}
  Pump Activity: {{{pumpActivity}}}

  Provide a prediction of maintenance needs and a confidence level (0-1) for your prediction.
  Be specific about potential issues and suggest proactive measures to minimize downtime.
  Consider potential issues like pump failures, pipe blockages, and system inefficiencies.
  Ensure that the output accurately reflects potential problems and provides actionable recommendations.
`,
});

const proactiveSystemMaintenanceFlow = ai.defineFlow(
  {
    name: 'proactiveSystemMaintenanceFlow',
    inputSchema: ProactiveSystemMaintenanceInputSchema,
    outputSchema: ProactiveSystemMaintenanceOutputSchema,
  },
  async input => {
    const {output} = await proactiveSystemMaintenancePrompt(input);
    return output!;
  }
);
