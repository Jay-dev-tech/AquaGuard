
import Link from "next/link";
import {
  Menu,
  CircleUser,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SidebarNav } from "./sidebar-nav";
import { Icons } from "./icons";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Input } from "./ui/input";

const userAvatar = PlaceHolderImages.find(p => p.id === 'user-avatar');

function formatCommunityName(id: string) {
  if (!id) return 'Dashboard';
  return id.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
}


export function Header({ toggleSidebar, communityId, isLive }: { toggleSidebar?: () => void, communityId?: string, isLive?: boolean }) {
  return (
    <header className="flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-2">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="shrink-0 md:hidden">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex flex-col">
            <nav className="grid gap-2 text-base font-medium">
              <Link
                href="/"
                className="flex items-center gap-2 text-lg font-semibold text-primary mb-4"
              >
                <Icons.logo className="h-6 w-6" />
                <span>AquaGuard AI</span>
              </Link>
              <SidebarNav />
            </nav>
          </SheetContent>
        </Sheet>
        {toggleSidebar && (
             <Button variant="ghost" size="icon" className="shrink-0 hidden md:flex" onClick={toggleSidebar}>
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
            </Button>
        )}
      </div>
      
      <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
        <div className="flex-1 items-center gap-3 hidden sm:flex">
          <h1 className="text-xl font-semibold">
            {communityId ? formatCommunityName(communityId) : 'Dashboard'}
          </h1>
          {isLive && (
            <div className="flex items-center gap-2 ml-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <span className="text-sm font-medium text-green-500">Live</span>
            </div>
          )}
        </div>
        <div className="relative ml-auto flex-1 sm:grow-0">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search..."
            className="w-full rounded-lg bg-secondary pl-8 sm:w-[200px] md:w-[200px] lg:w-[300px]"
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="rounded-full">
              {userAvatar && (
                <Avatar className="h-8 w-8">
                  <AvatarImage src={userAvatar.imageUrl} alt="User avatar" data-ai-hint={userAvatar.imageHint} />
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
              )}
              {!userAvatar && <CircleUser className="h-5 w-5" />}
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <Link href="/settings"><DropdownMenuItem>Settings</DropdownMenuItem></Link>
            <DropdownMenuItem>Support</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
