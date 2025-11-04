import Link from "next/link";
import {
  Home,
  Settings,
} from "lucide-react";

export function SidebarNav() {
    return (
      <>
        <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
        >
            <Home className="h-4 w-4" />
            Dashboard
        </Link>
        <Link
            href="/settings"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
        >
            <Settings className="h-4 w-4" />
            Settings
        </Link>
      </>
    )
}
