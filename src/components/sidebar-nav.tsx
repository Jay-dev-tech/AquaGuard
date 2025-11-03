import Link from "next/link";
import {
  Home,
} from "lucide-react";

export function SidebarNav() {
    return (
        <Link
            href="#"
            className="flex items-center gap-3 rounded-lg bg-muted px-3 py-2 text-primary transition-all hover:text-primary"
        >
            <Home className="h-4 w-4" />
            Dashboard
        </Link>
    )
}
