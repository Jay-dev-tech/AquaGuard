import Link from "next/link";
import { Icons } from "./icons";
import { SidebarNav } from "./sidebar-nav";

export function Sidebar() {
  return (
    <div className="hidden border-r bg-card md:block">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b px-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-primary">
            <Icons.logo className="h-7 w-7" />
            <span className="text-xl">AquaGuard AI</span>
          </Link>
        </div>
        <div className="flex-1">
          <nav className="grid items-start px-4 text-sm font-medium">
            <SidebarNav />
          </nav>
        </div>
      </div>
    </div>
  );
}
