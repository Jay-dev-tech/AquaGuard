'use client';

import type { FC, ElementType } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from '@/hooks/use-toast';
import { sendSmsAlert } from '@/ai/flows/send-sms-alert';
import { useState } from 'react';

interface SmsAlertsCardProps {
    icon: ElementType;
}

export const SmsAlertsCard: FC<SmsAlertsCardProps> = ({ icon: Icon }) => {
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);

    const handleSendTest = async () => {
        setIsLoading(true);
        try {
            const result = await sendSmsAlert({ body: 'This is a test alert from AquaGuard AI. Your system is online.' });
            if (result.success) {
                toast({
                    title: "Test SMS Sent",
                    description: `A test alert has been sent. Message SID: ${result.messageSid}`,
                });
            } else {
                 toast({
                    variant: "destructive",
                    title: "Failed to send SMS",
                    description: `Could not send test alert. Reason: ${result.error}`,
                });
            }
        } catch (error: any) {
            console.error("Failed to send SMS:", error);
            toast({
                variant: "destructive",
                title: "Failed to send SMS",
                description: "An unexpected error occurred. Check console for details.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Icon className="h-6 w-6 text-primary" />
                    SMS Alerts via Twilio
                </CardTitle>
                <CardDescription>
                    Send real-time alerts for critical water quality events.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                    Click the button to send a test message.
                </p>
                <Button onClick={handleSendTest} disabled={isLoading}>
                    {isLoading ? 'Sending...' : 'Send Test SMS'}
                </Button>
            </CardContent>
        </Card>
    );
};
