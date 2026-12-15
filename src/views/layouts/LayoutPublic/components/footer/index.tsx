'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { Mail, Phone, MapPin, ShieldCheck, Truck, CreditCard } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Newsletter from './Newsletter';

const SOCIAL_LINKS = [
  { icon: 'ri:facebook-fill', href: '#', label: 'Facebook' },
  { icon: 'ri:instagram-line', href: '#', label: 'Instagram' },
  { icon: 'ri:youtube-fill', href: '#', label: 'YouTube' },
  { icon: 'ri:tiktok-fill', href: '#', label: 'TikTok' },
];

const PAYMENT_BADGES = ['COD', 'SePay QR', 'Web3 / SUI', 'VNPay'];
const SHIPPING_BADGES = ['GHN', 'GHTK', 'Ninja Van'];

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="mt-auto border-t border-border/70 bg-card text-card-foreground">
      <div className="container mx-auto max-w-7xl px-4 py-10 sm:py-12 space-y-10">
        {/* Newsletter Band */}
        <Newsletter />

        {/* Main Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-8">
          {/* Brand & Contact */}
          <div className="col-span-2 md:col-span-4 lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2">
              <Image
                src="/images/logo.svg"
                width={38}
                height={38}
                alt="FastE logo"
                className="dark:invert h-9 w-auto object-contain"
              />
              <span className="font-bold text-xl tracking-tight text-foreground">
                Fast<span className="text-rose-600">E</span>
              </span>
            </Link>

            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-sm">
              Nền tảng thương mại điện tử hiện đại — mua sắm chính hãng, thanh
              toán linh hoạt và giao hàng nhanh toàn quốc.
            </p>

            <div className="space-y-2 text-xs text-muted-foreground">
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                <span>Hotline: 1900 6868 (8:00 – 21:00)</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                <span>support@faste.vn</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                <span>TP. Hồ Chí Minh, Việt Nam</span>
              </p>
            </div>

            <div className="flex items-center gap-2 pt-1">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  aria-label={item.label}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-muted/40 text-muted-foreground hover:border-rose-500 hover:bg-rose-600 hover:text-white transition-colors"
                >
                  <Icon icon={item.icon} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Shopping */}
          <div className="col-span-1 lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Mua sắm
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li>
                <Link
                  href="/product?page=1&limit=20"
                  className="hover:text-foreground transition-colors"
                >
                  Tất cả sản phẩm
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="hover:text-foreground transition-colors"
                >
                  Gian hàng nổi bật
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="hover:text-foreground transition-colors"
                >
                  Giỏ hàng
                </Link>
              </li>
              <li>
                <Link
                  href="/user/order"
                  className="hover:text-foreground transition-colors"
                >
                  Theo dõi đơn hàng
                </Link>
              </li>
            </ul>
          </div>

          {/* Seller */}
          <div className="col-span-1 lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Kênh Người Bán
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li>
                <Link
                  href="/seller/register"
                  className="hover:text-foreground transition-colors"
                >
                  Đăng ký mở Shop
                </Link>
              </li>
              <li>
                <Link
                  href="/sellercenter/dashboard"
                  className="hover:text-foreground transition-colors"
                >
                  Quản lý gian hàng
                </Link>
              </li>
              <li>
                <Link
                  href="/sellercenter/products/list"
                  className="hover:text-foreground transition-colors"
                >
                  Quản lý sản phẩm
                </Link>
              </li>
              <li>
                <Link
                  href="/sellercenter/flash-sale/shop"
                  className="hover:text-foreground transition-colors"
                >
                  Flash Sale của Shop
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="col-span-1 lg:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Hỗ trợ
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li>
                <Link
                  href="/contact"
                  className="hover:text-foreground transition-colors"
                >
                  Liên hệ hỗ trợ
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="hover:text-foreground transition-colors"
                >
                  Tin tức &amp; Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/user/account"
                  className="hover:text-foreground transition-colors"
                >
                  Tài khoản của tôi
                </Link>
              </li>
              <li>
                <Link
                  href="/user/securitys"
                  className="hover:text-foreground transition-colors"
                >
                  Bảo mật tài khoản
                </Link>
              </li>
            </ul>
          </div>

          {/* Payment & Shipping */}
          <div className="col-span-1 lg:col-span-2 space-y-4">
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-rose-600" />
                Thanh toán
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {PAYMENT_BADGES.map((badge) => (
                  <span
                    key={badge}
                    className="rounded-md border border-border/80 bg-muted/40 px-2 py-1 text-[11px] font-medium text-foreground/85"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-emerald-600" />
                Vận chuyển
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {SHIPPING_BADGES.map((badge) => (
                  <span
                    key={badge}
                    className="rounded-md border border-border/80 bg-muted/40 px-2 py-1 text-[11px] font-medium text-foreground/85"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-border/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 hidden sm:block" />
            <p>{t('footer.copyright')}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-medium">
            <Link
              href="/contact"
              className="hover:text-foreground transition-colors"
            >
              {t('footer.terms')}
            </Link>
            <Link
              href="/contact"
              className="hover:text-foreground transition-colors"
            >
              {t('footer.privacy')}
            </Link>
            <Link
              href="/user/order"
              className="hover:text-foreground transition-colors"
            >
              {t('footer.trackOrder')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
