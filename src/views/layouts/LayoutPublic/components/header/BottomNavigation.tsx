'use client';

import { Badge } from '@/components/ui/badge';
import { navigationItems } from '@/configs/header';
import { cn } from '@/lib/utils';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { usePathname } from 'next/navigation';
import { LANGUAGE_MAP } from '@/configs/i18n';
import { Flame, TrendingUp } from 'lucide-react';

export default function BottomNavigation() {
  const { t } = useTranslation();
  const pathname = usePathname();

  const normalizedPathname = LANGUAGE_MAP.find((lang) =>
    pathname.startsWith(`/${lang}`),
  )
    ? pathname.replace(/^\/[^/]+/, '') || '/'
    : pathname;

  return (
    <div className="hidden lg:block border-t border-border/50 bg-background">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="flex items-center justify-between h-11">
          <nav className="flex items-center gap-6 h-full">
            {navigationItems.map((item) => {
              const isActive =
                normalizedPathname === item.href ||
                (item.href === '/' && normalizedPathname.length <= 3);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'relative flex h-full items-center gap-1.5 text-[13px] font-medium transition-colors',
                    isActive
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon icon={item.icon} className="w-4 h-4 shrink-0" />
                  <span>{t(item.label)}</span>
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-rose-600 dark:bg-rose-400" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-5">
            <Link
              href="/product?page=1&limit=20"
              className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
              <span>{t('navigation.trendingProducts')}</span>
            </Link>

            <Link
              href="/product?page=1&limit=20"
              className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors"
            >
              <Flame className="h-3.5 w-3.5" />
              <span>{t('navigation.almostFinished')}</span>
              <Badge className="bg-rose-600 hover:bg-rose-600 text-white text-[10px] px-1.5 py-0 rounded-full">
                {t('navigation.sale')}
              </Badge>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
