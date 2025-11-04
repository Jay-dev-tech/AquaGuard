'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/header';
import { Sidebar } from '@/components/sidebar';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

const firebaseFormSchema = z.object({
  apiKey: z.string().min(1, { message: 'API Key is required.' }),
  authDomain: z.string().min(1, { message: 'Auth Domain is required.' }),
  databaseURL: z.string().url({ message: 'Please enter a valid URL.' }),
  projectId: z.string().min(1, { message: 'Project ID is required.' }),
  storageBucket: z.string().min(1, { message: 'Storage Bucket is required.' }),
  messagingSenderId: z.string().min(1, { message: 'Messaging Sender ID is required.' }),
  appId: z.string().min(1, { message: 'App ID is required.' }),
});

const deviceApiFormSchema = z.object({
  apiUrl: z.string().url({ message: 'Please enter a valid API URL.' }),
});

type FirebaseFormValues = z.infer<typeof firebaseFormSchema>;
type DeviceApiFormValues = z.infer<typeof deviceApiFormSchema>;

export default function SettingsPage() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const isMobile = useIsMobile();
  const { toast } = useToast();

  const firebaseForm = useForm<FirebaseFormValues>({
    resolver: zodResolver(firebaseFormSchema),
    defaultValues: {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
      databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL || '',
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
    },
  });

  const deviceApiForm = useForm<DeviceApiFormValues>({
    resolver: zodResolver(deviceApiFormSchema),
    defaultValues: {
      apiUrl: '',
    },
  });

  function onFirebaseSubmit(data: FirebaseFormValues) {
    toast({
      title: 'Firebase Settings Saved',
      description: 'Your Firebase configuration has been updated. (Note: This is a demo and does not persist changes).',
    });
    console.log(data);
  }

  function onDeviceApiSubmit(data: DeviceApiFormValues) {
    toast({
      title: 'Device API Settings Saved',
      description: 'Your ESP32 Device API endpoint has been updated. (Note: This is a demo and does not persist changes).',
    });
    console.log(data);
  }

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };
  
  const sidebarIsActuallyCollapsed = isSidebarCollapsed || isMobile;

  return (
    <div className="flex min-h-screen w-full bg-background/60">
      <Sidebar isCollapsed={sidebarIsActuallyCollapsed} />
      <div className={cn(
        "flex flex-1 flex-col transition-all duration-300 ease-in-out",
        !sidebarIsActuallyCollapsed ? "md:ml-64" : "md:ml-16"
      )}>
        <Header toggleSidebar={toggleSidebar} />
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className='px-2'>
                <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">Manage your application and device configurations.</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Firebase Configuration</CardTitle>
                    <CardDescription>
                        Enter the configuration details for your Firebase project.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...firebaseForm}>
                        <form onSubmit={firebaseForm.handleSubmit(onFirebaseSubmit)} className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <FormField
                                    control={firebaseForm.control}
                                    name="apiKey"
                                    render={({ field }) => (
                                        <FormItem className="md:col-span-2">
                                            <FormLabel>API Key</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Enter your API key" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={firebaseForm.control}
                                    name="authDomain"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Auth Domain</FormLabel>
                                            <FormControl>
                                                <Input placeholder="your-project-id.firebaseapp.com" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={firebaseForm.control}
                                    name="projectId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Project ID</FormLabel>
                                            <FormControl>
                                                <Input placeholder="your-project-id" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={firebaseForm.control}
                                    name="databaseURL"
                                    render={({ field }) => (
                                        <FormItem className="md:col-span-2">
                                            <FormLabel>Database URL</FormLabel>
                                            <FormControl>
                                                <Input placeholder="https://your-project-id.firebaseio.com" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={firebaseForm.control}
                                    name="storageBucket"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Storage Bucket</FormLabel>
                                            <FormControl>
                                                <Input placeholder="your-project-id.appspot.com" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={firebaseForm.control}
                                    name="messagingSenderId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Messaging Sender ID</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Your sender ID" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={firebaseForm.control}
                                    name="appId"
                                    render={({ field }) => (
                                        <FormItem className="md:col-span-2">
                                            <FormLabel>App ID</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Your app ID" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <Button type="submit">Save Firebase Settings</Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Device API Configuration</CardTitle>
                    <CardDescription>
                        Enter the API endpoint for your ESP32 device.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Form {...deviceApiForm}>
                        <form onSubmit={deviceApiForm.handleSubmit(onDeviceApiSubmit)} className="space-y-4">
                            <FormField
                                control={deviceApiForm.control}
                                name="apiUrl"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>API Endpoint URL</FormLabel>
                                        <FormControl>
                                            <Input placeholder="http://<your-esp32-ip>/api" {...field} />
                                        </FormControl>
                                        <FormDescription>
                                            This is the endpoint the application will use to communicate with your device.
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit">Save Device API Settings</Button>
                        </form>
                    </Form>
                </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
