import { config } from 'dotenv';
config();

import '@/ai/flows/proactive-system-maintenance.ts';
import '@/ai/flows/predict-water-issues.ts';
import '@/ai/flows/send-sms-alert.ts';
