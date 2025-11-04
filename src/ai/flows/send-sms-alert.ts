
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
    const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;
    const to = input.to || process.env.TO_PHONE_NUMBER;

    if (!accountSid || !authToken || !to) {
      const error = "Twilio Account SID, Auth Token, and a recipient number are required.";
      console.error(error);
      return { success: false, error };
    }

    if (!from && !messagingServiceSid) {
        const error = "Either a Twilio phone number or a Messaging Service SID is required.";
        console.error(error);
        return { success: false, error };
    }

    try {
      const client = twilio(accountSid, authToken);

      const messageData: {
        body: string;
        to: string;
        from?: string;
        messagingServiceSid?: string;
      } = {
        body: input.body,
        to: to,
      };

      if (messagingServiceSid) {
        messageData.messagingServiceSid = messagingServiceSid;
      } else if (from) {
        messageData.from = from;
      }

      const message = await client.messages.create(messageData);
      
      console.log('SMS sent successfully. SID:', message.sid);
      return { success: true, messageSid: message.sid };
    } catch (error: any) {
      console.error('Failed to send SMS:', error);
      return { success: false, error: error.message };
    }
  }
);
