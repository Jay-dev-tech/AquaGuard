
'use client';

import Link from "next/link";
import * as React from "react";
import {
  Home,
  Settings,
  Users,
  ChevronDown,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { usePathname } from "next/navigation";
import { Button } from "./ui/button";


export function SidebarNav({ isCollapsed }: { isCollapsed?: boolean }) {
    const pathname = usePathname();
    const navItems = [
        { href: "/", icon: Home, label: "Dashboard" },
        { href: "/settings", icon: Settings, label: "Settings" },
    ];

    const [isCommunityOpen, setIsCommunityOpen] = React.useState(false);

    if (isCollapsed) {
        return (
            <TooltipProvider>
                {navItems.map((item) => (
                    <Tooltip key={item.label} delayDuration={0}>
                        <TooltipTrigger asChild>
                            <Link
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                                    isCollapsed && "justify-center",
                                    pathname === item.href && "text-primary bg-primary/10"
                                )}
                            >
                                <item.icon className="h-4 w-4" />
                                <span className="sr-only">{item.label}</span>
                            </Link>
                        </TooltipTrigger>
                        <TooltipContent side="right">{item.label}</TooltipContent>
                    </Tooltip>
                ))}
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

    return (
        <React.Fragment>
            {navItems.map((item) => (
                <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                        pathname === item.href && "text-primary bg-primary/10"
                    )}
                >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                </Link>
            ))}
            <Collapsible open={isCommunityOpen} onOpenChange={setIsCommunityOpen}>
                <CollapsibleTrigger className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary [&[data-state=open]>svg]:rotate-180">
                    <div className="flex items-center gap-3">
                        <Users className="h-4 w-4" />
                        <span>COMMUNITY</span>
                    </div>
                    <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200" />
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-1 py-1 pl-7">
                    <Link href="#" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary">
                        <span>Community 1</span>
                    </Link>
                    <div className="flex items-center justify-between gap-1 rounded-lg pr-2 text-muted-foreground transition-all hover:text-primary">
                        <Link href="#" className="flex flex-1 items-center gap-3 rounded-lg px-3 py-2">
                            <span>Community 2</span>
                        </Link>
                        <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full">
                            <Plus className="h-4 w-4" />
                            <span className="sr-only">Add community</span>
                        </Button>
                    </div>
                </CollapsibleContent>
            </Collapsible>
        </React.Fragment>
    )
}
