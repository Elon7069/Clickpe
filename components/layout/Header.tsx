'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, LogOut, LayoutDashboard, Package, X, User as UserIcon } from 'lucide-react';
import type { User } from '@/types';

interface HeaderProps {
  user: User | null;
}

export function Header({ user }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/products', label: 'All Products', icon: Package },
  ];

  const isActive = (href: string) => pathname === href;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b h-14 sm:h-16 safe-area-top shadow-sm">
      <nav className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 flex items-center justify-between h-full gap-2">
        {/* Logo */}
        <Link 
          href="/dashboard" 
          className="flex items-center gap-2 active:scale-95 transition-transform touch-manipulation flex-shrink-0"
          aria-label="ClickPe Home"
        >
          <div className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-transparent shrink-0">
            <Image
              src="/logo.png"
              alt="ClickPe Logo"
              width={40}
              height={40}
              className="object-contain rounded-full w-full h-full"
              priority
            />
          </div>
          <span className="font-bold text-base sm:text-lg md:text-xl text-foreground hidden sm:inline-block whitespace-nowrap">
            ClickPe
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                isActive(link.href)
                  ? 'text-primary font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* User Menu (Desktop) */}
        <div className="hidden md:flex items-center gap-4">
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full"
                  aria-label="User menu"
                >
                  <Avatar className="h-10 w-10 border-2 border-border">
                    <AvatarFallback className="bg-primary text-primary-foreground font-medium">
                      {getInitials(user.display_name || user.email)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex flex-col space-y-1 p-2">
                  <p className="text-sm font-medium text-foreground">
                    {user.display_name}
                  </p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer">
                    <UserIcon className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-red-600 cursor-pointer"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Mobile Menu Button */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle menu"
              className="h-10 w-10 touch-manipulation active:scale-95 transition-transform"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent 
            side="right" 
            className="w-full sm:w-[400px] max-w-[95vw] p-0 overflow-hidden flex flex-col"
          >
            <div className="flex flex-col h-full min-h-0">
              {/* Header */}
              <div className="px-4 sm:px-6 py-4 sm:py-5 border-b bg-gradient-to-b from-muted/30 to-muted/10 shrink-0">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-lg sm:text-xl md:text-2xl text-foreground tracking-tight">
                    Menu
                  </h2>
                </div>
              </div>

              {/* User Info Section */}
              {user && (
                <div className="px-4 sm:px-6 py-4 sm:py-5 border-b bg-gradient-to-b from-background to-muted/5 shrink-0">
                  <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-gradient-to-br from-primary/8 via-primary/5 to-primary/3 rounded-2xl border border-primary/15 shadow-sm active:scale-[0.98] transition-all duration-200 touch-manipulation">
                    <Avatar className="h-11 w-11 sm:h-12 sm:w-12 md:h-14 md:w-14 border-2 border-primary/25 shadow-md shrink-0">
                      <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground font-bold text-sm sm:text-base md:text-lg">
                        {getInitials(user.display_name || user.email)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col min-w-0 flex-1 gap-0.5">
                      <span className="text-sm sm:text-base md:text-lg font-bold text-foreground truncate leading-tight">
                        {user.display_name}
                      </span>
                      <span className="text-xs sm:text-sm text-muted-foreground truncate break-all">
                        {user.email}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <div className="flex-1 min-h-0 px-4 sm:px-6 py-4 sm:py-5 overflow-y-auto overscroll-contain">
                <nav className="space-y-2.5 sm:space-y-3">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    const active = isActive(link.href);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3 sm:gap-4 px-3.5 sm:px-4 py-3.5 sm:py-4 md:py-5 min-h-[52px] sm:min-h-[56px] md:min-h-[60px] text-sm sm:text-base md:text-lg font-semibold transition-all duration-200 rounded-xl group touch-manipulation active:scale-[0.97] ${
                          active
                            ? 'text-primary bg-gradient-to-r from-primary/15 via-primary/10 to-primary/5 border-2 border-primary/30 shadow-md shadow-primary/10'
                            : 'text-foreground bg-card hover:bg-muted/70 border-2 border-transparent hover:border-primary/15 hover:shadow-sm'
                        }`}
                      >
                        <div className={`p-2 sm:p-2.5 rounded-xl transition-all duration-200 shrink-0 ${
                          active
                            ? 'bg-primary/25 text-primary shadow-sm'
                            : 'bg-muted/60 text-muted-foreground group-hover:bg-primary/15 group-hover:text-primary'
                        }`}>
                          <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={active ? 2.5 : 2} />
                        </div>
                        <span className="flex-1 font-medium">{link.label}</span>
                        {active && (
                          <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-primary rounded-full shrink-0 shadow-sm shadow-primary/50 animate-pulse" />
                        )}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Bottom Actions */}
              {user && (
                <div className="px-4 sm:px-6 py-4 sm:py-5 border-t bg-gradient-to-b from-muted/10 to-muted/20 space-y-2.5 sm:space-y-3 shrink-0 safe-area-pb">
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 sm:gap-4 px-3.5 sm:px-4 py-3.5 sm:py-4 md:py-5 min-h-[52px] sm:min-h-[56px] md:min-h-[60px] text-sm sm:text-base md:text-lg font-semibold transition-all duration-200 rounded-xl group touch-manipulation active:scale-[0.97] ${
                      isActive('/profile')
                        ? 'text-primary bg-gradient-to-r from-primary/15 via-primary/10 to-primary/5 border-2 border-primary/30 shadow-md shadow-primary/10'
                        : 'text-foreground bg-card hover:bg-muted/70 border-2 border-transparent hover:border-primary/15 hover:shadow-sm'
                    }`}
                  >
                    <div className={`p-2 sm:p-2.5 rounded-xl transition-all duration-200 shrink-0 ${
                      isActive('/profile')
                        ? 'bg-primary/25 text-primary shadow-sm'
                        : 'bg-muted/60 text-muted-foreground group-hover:bg-primary/15 group-hover:text-primary'
                    }`}>
                      <UserIcon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={isActive('/profile') ? 2.5 : 2} />
                    </div>
                    <span className="flex-1 font-medium">Profile</span>
                    {isActive('/profile') && (
                      <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-primary rounded-full shrink-0 shadow-sm shadow-primary/50 animate-pulse" />
                    )}
                  </Link>
                  
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50/80 dark:hover:bg-red-950/30 px-3.5 sm:px-4 py-3.5 sm:py-4 md:py-5 h-auto min-h-[52px] sm:min-h-[56px] md:min-h-[60px] rounded-xl border-2 border-red-200/50 dark:border-red-800/30 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 touch-manipulation active:scale-[0.97] shadow-sm hover:shadow-md"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    <div className="p-2 sm:p-2.5 rounded-xl bg-red-100/80 dark:bg-red-950/40 text-red-600 dark:text-red-400 mr-3 sm:mr-4 shrink-0 shadow-sm">
                      <LogOut className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2.5} />
                    </div>
                    <span className="text-sm sm:text-base md:text-lg font-semibold">Log out</span>
                  </Button>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
