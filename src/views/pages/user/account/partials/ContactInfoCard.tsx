'use client';

import Link from 'next/link';
import {
  Mail,
  Phone,
  ShieldCheck,
  KeyRound,
  MapPin,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { maskString, maskStringEmail } from '@/helpers/mask-string';
import { ROUTE_CONFIG } from '@/configs/router';
import { useTranslation } from 'react-i18next';

type TProps = {
  email: string;
  phoneNumber: string;
  onFocusPhone?: () => void;
};

const ContactInfoCard = ({ email, phoneNumber, onFocusPhone }: TProps) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      {/* Contact Card */}
      <Card className="rounded-2xl border-border/70 shadow-xs">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">
            {t('account.phoneEmail')}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
                <Phone className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Số điện thoại</p>
                <p className="text-sm font-medium text-foreground truncate">
                  {phoneNumber
                    ? maskString(phoneNumber)
                    : 'Chưa cập nhật số điện thoại'}
                </p>
              </div>
            </div>
            {onFocusPhone && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs shrink-0 cursor-pointer"
                onClick={onFocusPhone}
              >
                {t('common.update')}
              </Button>
            )}
          </div>

          <div className="h-px bg-border/60" />

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                <Mail className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs text-muted-foreground">Địa chỉ email</p>
                  {email && (
                    <Badge
                      variant="secondary"
                      className="text-[10px] px-1.5 py-0 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                    >
                      <CheckCircle2 className="mr-0.5 h-2.5 w-2.5" />
                      Đã xác thực
                    </Badge>
                  )}
                </div>
                <p className="text-sm font-medium text-foreground truncate mt-0.5">
                  {email ? maskStringEmail(email) : 'Chưa có email'}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Security & Account Shortcuts */}
      <Card className="rounded-2xl border-border/70 shadow-xs">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-semibold">
            Bảo mật &amp; Cài đặt nhanh
          </CardTitle>
        </CardHeader>
        <CardContent className="p-2">
          <Link
            href={ROUTE_CONFIG.USER.INFO.CHANGE_PASSWORD}
            className="flex items-center justify-between rounded-xl px-3 py-2.5 hover:bg-muted/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
                <KeyRound className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Đổi mật khẩu
                </p>
                <p className="text-xs text-muted-foreground">
                  Cập nhật mật khẩu định kỳ
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>

          <Link
            href={ROUTE_CONFIG.USER.INFO.SECURITYS}
            className="flex items-center justify-between rounded-xl px-3 py-2.5 hover:bg-muted/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Bảo mật 2FA &amp; Thiết bị
                </p>
                <p className="text-xs text-muted-foreground">
                  Quản lý xác thực hai lớp
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>

          <Link
            href={ROUTE_CONFIG.USER.INFO.ADDRESS}
            className="flex items-center justify-between rounded-xl px-3 py-2.5 hover:bg-muted/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Sổ địa chỉ giao hàng
                </p>
                <p className="text-xs text-muted-foreground">
                  Thêm hoặc chỉnh sửa địa chỉ nhận hàng
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContactInfoCard;
