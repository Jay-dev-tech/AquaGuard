import type { FC, ElementType } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from '../ui/badge';

interface SmsAlertsCardProps {
    icon: ElementType;
}

export const SmsAlertsCard: FC<SmsAlertsCardProps> = ({ icon: Icon }) => {
    return (
        <Card>
            <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Icon className="h-6 w-6 text-muted-foreground" />
                    <div>
                        <h3 className="font-semibold">SMS Alerts via Twilio</h3>
                        <p className="text-sm text-muted-foreground">
                            Monitoring system status and sending alerts every 2 hours.
                        </p>
                    </div>
                </div>
                <Badge className="bg-accent text-accent-foreground hover:bg-accent/90">
                    Active
                </Badge>
            </CardContent>
        </Card>
    );
};
