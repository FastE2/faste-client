'use client';

import React, { useState, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Menu, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import LocaleSwitcher from '@/components/locale-switcher';
import { TopNavigation } from './TopNavigation';
import BottomNavigation from './BottomNavigation';
import CartPopover from './CartPopover';
import SearchHeader from './SearchHeader';
import UserDropdownMenu from './UserDropdownMenu';
import MobileNavigation from './mobile/MobileNavigation';
import MobileTopNavigation from './mobile/MobileTopNavigation';
import { ModeToggle } from '@/components/ModeToggle';
import { useTranslation } from 'react-i18next';
import { useHeaderVisibility } from './use-header-visibility';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSearchStore } from '@/stores/useSearchStore';

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const isHeaderVisible = useHeaderVisibility({ disabled: isOpen });

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b border-border/70 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/85 shadow-2xs transition-transform duration-300 ease-in-out motion-reduce:transition-none ${
        isHeaderVisible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      {/* Subtle Top Utility Bar */}
      <div className="hidden md:block border-b border-border/50 bg-muted/30">
        <TopNavigation />
      </div>

      {/* Main Header */}
      <div className="container mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between gap-4 sm:gap-6">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
          >
            <Image
              src="/images/logo.svg"
              width={40}
              height={40}
              alt="FastE logo"
              priority
              className="dark:invert h-9 sm:h-10 w-auto object-contain"
            />
            <span className="font-bold text-xl tracking-tight text-foreground hidden sm:inline">
              Fast<span className="text-rose-600">E</span>
            </span>
          </Link>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl">
            <SearchHeader />
          </div>

          {/* User Actions */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Tìm kiếm"
              onClick={() => setIsOpen(true)}
              className="md:hidden h-9 w-9 rounded-full text-foreground/80 hover:bg-muted"
            >
              <Search className="h-4.5 w-4.5" />
            </Button>

            <UserDropdownMenu />

            <Button
              asChild
              variant="ghost"
              size="icon"
              className="hidden sm:inline-flex h-9 w-9 rounded-full text-foreground/80 hover:bg-muted hover:text-rose-600 transition-colors"
            >
              <Link href="/user/favorite" aria-label="Sản phẩm yêu thích">
                <Heart className="h-4.5 w-4.5" />
              </Link>
            </Button>

            <CartPopover />

            <div className="hidden sm:block pl-0.5">
              <ModeToggle />
            </div>

            {/* Mobile Menu */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Mở menu"
                  className="lg:hidden h-9 w-9 rounded-full text-foreground/80 hover:bg-muted"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 overflow-y-auto">
                <SheetHeader className="pb-2 border-b border-border/60">
                  <SheetTitle className="text-left text-base font-bold">
                    Fast<span className="text-rose-600">E</span>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-4 py-4">
                  <div className="md:hidden">
                    <MobileSearchInput setIsOpen={setIsOpen} />
                  </div>
                  <MobileNavigation setIsOpen={setIsOpen} />
                  <MobileTopNavigation setIsOpen={setIsOpen} />
                  <div className="flex items-center justify-between border-t border-border pt-4">
                    <LocaleSwitcher />
                    <ModeToggle />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Bottom Navigation (Desktop) */}
      <BottomNavigation />
    </header>
  );
};

const MobileSearchInputContent = ({
  setIsOpen,
}: {
  setIsOpen: (o: boolean) => void;
}) => {
  const { t } = useTranslation();
  const { searchText, setSearchText } = useSearchStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleMobileSearch = () => {
    setIsOpen(false);
    const params = new URLSearchParams(searchParams.toString());
    if (searchText.trim()) params.set('keyword', searchText.trim());
    else params.delete('keyword');
    router.replace(`/product?${params.toString()}`);
  };

  return (
    <div className="relative">
      <Input
        type="text"
        placeholder={t('header.searchPlaceholder')}
        className="pr-10 bg-muted/50 border-border/70 rounded-full"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            handleMobileSearch();
          }
        }}
      />
      <Button
        type="button"
        size="icon"
        className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
        onClick={handleMobileSearch}
        aria-label="Tìm kiếm"
      >
        <Search className="w-3.5 h-3.5" />
      </Button>
    </div>
  );
};

const MobileSearchInput = ({
  setIsOpen,
}: {
  setIsOpen: (o: boolean) => void;
}) => {
  return (
    <Suspense
      fallback={
        <div className="relative">
          <Input
            type="text"
            className="pr-10 bg-muted/50 border-border/70 rounded-full"
            disabled
          />
        </div>
      }
    >
      <MobileSearchInputContent setIsOpen={setIsOpen} />
    </Suspense>
  );
};

export default Header;
