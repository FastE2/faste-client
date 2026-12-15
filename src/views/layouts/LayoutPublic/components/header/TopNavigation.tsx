'use client';

import { rightNavItems, topNavItems } from '@/configs/header';
import Link from 'next/link';
import { useTranslation, Trans } from 'react-i18next';
import LocaleSwitcher from '@/components/locale-switcher';

export const TopNavigation = () => {
  const { t } = useTranslation();
  return (
    <div className="container mx-auto max-w-7xl px-4">
      <div className="flex items-center justify-between py-1.5 text-xs text-muted-foreground">
        <nav className="flex items-center gap-4 min-w-0">
          <ul className="flex items-center gap-4">
            {topNavItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="hover:text-foreground transition-colors"
                >
                  {t(item.label)}
                </Link>
              </li>
            ))}
          </ul>
          <span className="hidden lg:block w-px h-3.5 bg-border" />
          <p className="hidden lg:block text-xs truncate">
            <Trans
              i18nKey="header.deliveryInfo"
              components={{
                1: <span className="text-rose-600 dark:text-rose-400 font-semibold" />,
                2: <span className="text-rose-600 dark:text-rose-400 font-semibold" />,
              }}
            />
          </p>
        </nav>

        <ul className="flex items-center gap-4 shrink-0">
          {rightNavItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="hover:text-foreground transition-colors"
              >
                {t(item.label)}
              </Link>
            </li>
          ))}
          <li className="border-l border-border pl-3">
            <LocaleSwitcher />
          </li>
        </ul>
      </div>
    </div>
  );
};
