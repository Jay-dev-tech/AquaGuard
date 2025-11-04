
'use client';

import Link from "next/link";
import * as React from "react";
import {
  Home,
  Settings,
  Users,
  ChevronDown,
  Plus,
  History,
  FileText
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from "./ui/tooltip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { usePathname } from "next/navigation";
import { Button } from "./ui/button";


export function SidebarNav({ isCollapsed }: { isCollapsed?: boolean }) {
    const pathname = usePathname();
    
    const [isCommunityOpen, setIsCommunityOpen] = React.useState(true);
    const [openCommunity, setOpenCommunity] = React.useState<string | null>(pathname.includes('community-1') ? 'community-1' : pathname.includes('community-2') ? 'community-2' : null);

    const navItems = [
        { href: "/dashboard/community-1", icon: Home, label: "Dashboard" },
        { href: "/settings", icon: Settings, label: "Settings" },
    ];

    if (isCollapsed) {
        return (
            <TooltipProvider>
                <Tooltip delayDuration={0}>
                    <TooltipTrigger asChild>
                        <Link
                            href="/dashboard/community-1"
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary justify-center",
                                pathname.startsWith('/dashboard') && "text-primary bg-primary/10"
                            )}
                        >
                            <Home className="h-4 w-4" />
                            <span className="sr-only">Dashboard</span>
                        </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right">Dashboard</TooltipContent>
                </Tooltip>
                 <Tooltip delayDuration={0}>
                    <TooltipTrigger asChild>
                         <Link
                            href="/settings"
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary justify-center",
                                pathname === "/settings" && "text-primary bg-primary/10"
                            )}
                        >
                            <Settings className="h-4 w-4" />
                            <span className="sr-only">Settings</span>
                        </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right">Settings</TooltipContent>
                </Tooltip>
                 <Tooltip delayDuration={0}>
                    <TooltipTrigger asChild>
                        <div
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary justify-center"
                            )}
                        >
                            <Users className="h-4 w-4" />
                            <span className="sr-only">Community</span>
                        </div>
                    </TooltipTrigger>
                    <TooltipContent side="right">
                        <p>Community</p>
                        <p className="text-xs text-muted-foreground">(Expand sidebar to view)</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        )
    }

    const CommunityLink = ({ communityId, communityName }: { communityId: string, communityName: string }) => {
        const isOpen = openCommunity === communityId;
        const baseDashboardPath = `/dashboard/${communityId}`;
        const isActive = pathname.startsWith(baseDashboardPath);

        return (
             <Collapsible open={isOpen} onOpenChange={(open) => setOpenCommunity(open ? communityId : null)}>
                <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary [&[data-state=open]>svg]:rotate-180">
                     <Link href={baseDashboardPath} className={cn("flex items-center gap-3", isActive && 'text-primary')}>
                         <span>{communityName}</span>
                    </Link>
                    <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200" />
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-1 py-1 pl-7">
                     <Link href={`${baseDashboardPath}/history`} className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary", pathname === `${baseDashboardPath}/history` && 'text-primary bg-primary/10')}>
                        <History className="h-4 w-4" />
                        <span>History</span>
                    </Link>
                     <Link href={`${baseDashboardPath}/report`} className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary", pathname === `${baseDashboardPath}/report` && 'text-primary bg-primary/10')}>
                        <FileText className="h-4 w-4" />
                        <span>Report</span>
                    </Link>
                </CollapsibleContent>
            </Collapsible>
        )
    }

    return (
        <React.Fragment>
            <Link
                href="/dashboard/community-1"
                className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                    pathname.startsWith('/dashboard') && "text-primary bg-primary/10"
                )}
            >
                <Home className="h-4 w-4" />
                <span>Dashboard</span>
            </Link>
             <Link
                href="/settings"
                className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                    pathname === "/settings" && "text-primary bg-primary/10"
                )}
            >
                <Settings className="h-4 w-4" />
                <span>Settings</span>
            </Link>
            <Collapsible open={isCommunityOpen} onOpenChange={setIsCommunityOpen}>
                <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 font-semibold text-muted-foreground transition-all hover:text-primary [&[data-state=open]>svg]:rotate-180">
                    <div className="flex items-center gap-3">
                        <Users className="h-4 w-4" />
                        <span>COMMUNITY</span>
                    </div>
                    <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200" />
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-1 py-1 pl-4">
                   <CommunityLink communityId="community-1" communityName="Community 1" />
                   <CommunityLink communityId="community-2" communityName="Community 2" />
                    <Button variant="ghost" className="w-full justify-start pl-3 text-muted-foreground hover:text-primary">
                        <Plus className="h-4 w-4 mr-3" />
                        <span>Add community</span>
                    </Button>
                </CollapsibleContent>
            </Collapsible>
        </React.Fragment>
    )
}
