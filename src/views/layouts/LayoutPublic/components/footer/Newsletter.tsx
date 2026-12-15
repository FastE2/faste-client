'use client';

import { useState } from 'react';
import { Mail, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toastify } from '@/components/ToastNotification';
import { useTranslation } from 'react-i18next';

export default function Newsletter() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toastify.error('Email không hợp lệ', 'Vui lòng nhập đúng địa chỉ email.');
      return;
    }
    toastify.success(
      'Đăng ký thành công',
      'Cảm ơn bạn đã đăng ký nhận ưu đãi từ FastE!',
    );
    setEmail('');
  };

  return (
    <div className="rounded-2xl border border-border/70 bg-muted/40 p-5 sm:p-7">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-xl space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-rose-600">
            <Mail className="h-3.5 w-3.5" />
            Bản tin ưu đãi
          </div>
          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-foreground">
            {t('footer.newsletterTitle')}
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {t('footer.newsletterDesc')}
          </p>
        </div>

        <form
          onSubmit={handleSubscribe}
          className="w-full lg:max-w-md space-y-2"
        >
          <div className="flex h-11 items-center rounded-full border border-border bg-background pl-4 pr-1 focus-within:border-rose-500/70 focus-within:ring-2 focus-within:ring-rose-500/15 transition-all">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('footer.emailPlaceholder')}
              className="h-full w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <Button
              type="submit"
              size="sm"
              className="h-9 rounded-full bg-rose-600 hover:bg-rose-700 text-white px-5 text-xs font-semibold shrink-0 cursor-pointer"
            >
              {t('footer.subscribe')}
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground px-2">
            {t('footer.termsDesc')}
          </p>
        </form>
      </div>
    </div>
  );
}
