
'use server';

/**
 * @fileOverview A flow for sending SMS alerts using Twilio.
 *
 * - sendSmsAlert - A function to send an SMS message.
 * - SendSmsAlertInput - The input type for the sendSmsAlert function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import twilio from 'twilio';

const SendSmsAlertInputSchema = z.object({
  body: z.string().describe('The content of the SMS message.'),
  to: z.string().optional().describe('The recipient\'s phone number.'),
});
export type SendSmsAlertInput = z.infer<typeof SendSmsAlertInputSchema>;

export async function sendSmsAlert(input: SendSmsAlertInput): Promise<{ success: boolean; messageSid?: string; error?: string }> {
  return sendSmsAlertFlow(input);
}

const sendSmsAlertFlow = ai.defineFlow(
  {
    name: 'sendSmsAlertFlow',
    inputSchema: SendSmsAlertInputSchema,
    outputSchema: z.object({
      success: z.boolean(),
      messageSid: z.string().optional(),
      error: z.string().optional(),
    }),
  },
  async (input) => {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_PHONE_NUMBER;
    const to = input.to || process.env.TO_PHONE_NUMBER;

    if (!accountSid || !authToken || !from || !to) {
      const error = "Twilio environment variables are not configured.";
      console.error(error);
      return { success: false, error };
    }

    try {
      const client = twilio(accountSid, authToken);
      const message = await client.messages.create({
        body: input.body,
        from,
        to,
      });
      console.log('SMS sent successfully. SID:', message.sid);
      return { success: true, messageSid: message.sid };
    } catch (error: any) {
      console.error('Failed to send SMS:', error);
      return { success: false, error: error.message };
    }
  }
);
