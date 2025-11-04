import Link from "next/link";
import { Icons } from "./icons";
import { SidebarNav } from "./sidebar-nav";
import { cn } from "@/lib/utils";

export function Sidebar({ isCollapsed }: { isCollapsed: boolean }) {
  return (
    <div className={cn(
        "hidden border-r bg-background md:block transition-all duration-300 ease-in-out fixed h-full",
        isCollapsed ? "w-16" : "w-64"
    )}>
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b px-4 lg:px-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-primary">
            <Icons.logo className="h-7 w-7" />
            <span className={cn(
                "text-xl transition-all duration-200", 
                isCollapsed ? "opacity-0 w-0" : "opacity-100 delay-200"
            )}>AquaGuard</span>
          </Link>
        </div>
        <div className="flex-1">
          <nav className="grid items-start px-2 lg:px-4 text-sm font-medium">
            <SidebarNav isCollapsed={isCollapsed} />
          </nav>
        </div>
      </div>
    </div>
  );
}
