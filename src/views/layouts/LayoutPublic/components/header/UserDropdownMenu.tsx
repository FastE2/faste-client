'use client';

import { Button } from '@/components/ui/button';
import { ROUTE_CONFIG } from '@/configs/router';
import { useAuth } from '@/hooks';
import { createUrlQuery } from '@/utils/create-query-url';
import { UserRound, Package, TicketPercent, HelpCircle, LogOut } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';

const UserDropdownMenu = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathName = usePathname();
  const { t } = useTranslation();

  const handleNavigateLogin = () => {
    if (pathName !== '/') {
      router.replace(
        ROUTE_CONFIG.LOGIN + '?' + createUrlQuery('returnUrl', pathName),
      );
    } else {
      router.replace('/login');
    }
  };

  const handleNavigateMyAccount = () => {
    router.replace(ROUTE_CONFIG.USER.INFO.ACCOUNT);
  };

  return (
    <div className="group relative">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={!user ? handleNavigateLogin : handleNavigateMyAccount}
        className="h-9 rounded-full px-2.5 gap-2 text-foreground/80 hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
      >
        {user?.avatar ? (
          <Image
            src={user.avatar}
            alt={user.name || 'User'}
            width={24}
            height={24}
            className="h-6 w-6 rounded-full object-cover border border-border"
          />
        ) : (
          <UserRound className="h-4.5 w-4.5" />
        )}
        <span className="hidden xl:inline text-xs font-medium max-w-[100px] truncate">
          {user ? user.name || t('account.accountInfo') : t('auth.login.loginButton', 'Đăng nhập')}
        </span>
      </Button>

      {user && (
        <div className="absolute right-0 top-full pt-1.5 z-50 hidden w-56 group-hover:block">
          <div className="rounded-xl border border-border bg-popover p-1.5 shadow-xl text-popover-foreground space-y-0.5">
            <div className="px-3 py-2 border-b border-border/60 mb-1">
              <p className="text-xs font-semibold truncate">{user.name}</p>
              <p className="text-[11px] text-muted-foreground truncate">
                {user.email}
              </p>
            </div>
            <Link
              href={ROUTE_CONFIG.USER.INFO.ACCOUNT}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium hover:bg-muted transition-colors"
              prefetch={false}
            >
              <UserRound className="h-3.5 w-3.5 text-muted-foreground" />
              {t('account.accountInfo')}
            </Link>
            <Link
              href={ROUTE_CONFIG.USER.ORDER.ORDER_LIST}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium hover:bg-muted transition-colors"
              prefetch={false}
            >
              <Package className="h-3.5 w-3.5 text-muted-foreground" />
              {t('userMenu.myOrders')}
            </Link>
            <Link
              href={ROUTE_CONFIG.USER.VOUCHER_WALLET}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium hover:bg-muted transition-colors"
              prefetch={false}
            >
              <TicketPercent className="h-3.5 w-3.5 text-muted-foreground" />
              {t('userMenu.voucherWallet')}
            </Link>
            <Link
              href="/contact"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium hover:bg-muted transition-colors"
              prefetch={false}
            >
              <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" />
              {t('support.helpCenter')}
            </Link>
            <div className="my-1 h-px bg-border/60" />
            <button
              type="button"
              onClick={logout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t('navigation.logout')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDropdownMenu;
