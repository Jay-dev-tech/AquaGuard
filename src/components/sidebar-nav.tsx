import Link from "next/link";
import {
  Home,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";


export function SidebarNav({ isCollapsed }: { isCollapsed?: boolean }) {
    const navItems = [
        { href: "/", icon: Home, label: "Dashboard" },
        { href: "/settings", icon: Settings, label: "Settings" },
    ];

    return (
      <TooltipProvider>
        {navItems.map((item) => (
            <Tooltip key={item.label} delayDuration={0}>
                <TooltipTrigger asChild>
                    <Link
                        href={item.href}
                        className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                            isCollapsed && "justify-center"
                        )}
                    >
                        <item.icon className="h-4 w-4" />
                        <span className={cn("whitespace-nowrap", isCollapsed ? "sr-only" : "")}>
                            {item.label}
                        </span>
                    </Link>
                </TooltipTrigger>
                {isCollapsed && (
                    <TooltipContent side="right" className="flex items-center gap-4">
                        {item.label}
                    </TooltipContent>
                )}
            </Tooltip>
        ))}
      </TooltipProvider>
    )
}