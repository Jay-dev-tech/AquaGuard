
'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Sidebar } from '@/components/sidebar';
import { Header } from '@/components/header';
import { useIsMobile } from '@/hooks/use-mobile';
import { onValue, ref } from 'firebase/database';
import { database } from '@/lib/firebase';
import { useEffect } from 'react';


export default function DashboardLayout({
  children,
  params: { communityId },
}: {
  children: React.ReactNode;
  params: { communityId: string };
}) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const isMobile = useIsMobile();
  const sidebarIsActuallyCollapsed = isSidebarCollapsed || isMobile;

  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    setIsLive(false);

    // Set up a listener to the specific community's data in Firebase
    const realtimeDataRef = ref(database, `communities/${communityId}/realtime-data`);
    const unsubscribe = onValue(realtimeDataRef, (snapshot) => {
        setIsLive(snapshot.exists());
    });

    // Clean up the listener on component unmount or when communityId changes
    return () => {
      unsubscribe();
    };
  }, [communityId]);


  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <Sidebar isCollapsed={sidebarIsActuallyCollapsed} />
      <div
        className={cn(
          'flex flex-1 flex-col transition-all duration-300 ease-in-out',
          !sidebarIsActuallyCollapsed ? 'md:ml-64' : 'md:ml-16'
        )}
      >
        <Header toggleSidebar={toggleSidebar} communityId={communityId} isLive={isLive} />
        <main className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
