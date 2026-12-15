'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import dayjs from 'dayjs';
import { Loader2, Save, UserCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import ContactInfoCard from './partials/ContactInfoCard';
import { ProfileAvatar } from './partials/ProfileAvatar';
import { GENDER } from '@/constants';
import { useGetProfile } from '@/hooks/api/queries/useGetProfile';
import { useMutationUpdateProfile } from '@/hooks/api/mutations/use-update-profile';
import { toastify } from '@/components/ToastNotification';
import { useTranslation } from 'react-i18next';
import { uploadFile } from '@/services/media.service';

type TProfileForm = {
  name: string;
  avatar: string | File | null;
  email: string;
  phoneNumber: string;
  day: string;
  month: string;
  year: string;
  gender: GENDER;
};

const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString());
const months = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
const years = Array.from({ length: 100 }, (_, i) => (2025 - i).toString());

const GENDER_OPTIONS: { value: GENDER; label: string }[] = [
  { value: GENDER.MALE, label: 'Nam' },
  { value: GENDER.FEMALE, label: 'Nữ' },
  { value: GENDER.OTHER, label: 'Khác' },
];

const schema = yup.object({
  name: yup.string().required('Vui lòng nhập họ và tên'),
  avatar: yup.mixed<string | File>().nullable().default(null).notRequired(),
  email: yup.string().email('Email không hợp lệ').required('Email là bắt buộc'),
  phoneNumber: yup.string().required('Vui lòng nhập số điện thoại'),
  day: yup.string().required('Chọn ngày'),
  month: yup.string().required('Chọn tháng'),
  year: yup.string().required('Chọn năm'),
  gender: yup
    .mixed<GENDER>()
    .oneOf(Object.values(GENDER), 'Giới tính không hợp lệ')
    .required('Chọn giới tính'),
});

function AccountPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 rounded-2xl border-border/70 shadow-xs">
          <CardContent className="p-6 space-y-6">
            <div className="flex items-center gap-4">
              <Skeleton className="h-24 w-24 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <div className="grid grid-cols-3 gap-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
              <Skeleton className="h-10 w-36" />
            </div>
          </CardContent>
        </Card>
        <div className="lg:col-span-5 space-y-4">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-52 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  const { t } = useTranslation();
  const phoneInputRef = useRef<HTMLInputElement | null>(null);

  const { data, isLoading } = useGetProfile({
    select: (data) => data,
    staleTime: 1000 * 60 * 5,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const formValues = useMemo(() => {
    if (!data) return undefined;
    const d = data.dateOfBirth ? dayjs(data.dateOfBirth) : null;
    return {
      name: data.name || '',
      avatar: data.avatar ?? null,
      email: data.email || '',
      phoneNumber: data.phoneNumber || '',
      gender: data.gender || GENDER.OTHER,
      day: d?.isValid() ? String(d.date()) : '',
      month: d?.isValid() ? String(d.month() + 1) : '',
      year: d?.isValid() ? String(d.year()) : '',
    };
  }, [data]);

  const {
    control,
    handleSubmit,
    register,
    watch,
    formState: { errors },
  } = useForm<TProfileForm>({
    resolver: yupResolver(schema),
    values: formValues,
    resetOptions: {
      keepDefaultValues: false,
    },
  });

  const [isUploading, setIsUploading] = useState(false);

  const { isPending, mutate: mutateUpdateProfile } = useMutationUpdateProfile({
    onSuccess: () => {
      toastify.success('Thành công', 'Cập nhật hồ sơ thành công!');
    },
    onError: () => {
      toastify.error('Lỗi', 'Không thể cập nhật hồ sơ!');
    },
  });

  const onSubmit = async (formData: TProfileForm) => {
    const { day, month, year, avatar, ...rest } = formData;
    const dateOfBirth = new Date(Number(year), Number(month) - 1, Number(day));

    let finalAvatarUrl: string | null = data?.avatar ?? null;

    if (avatar instanceof File) {
      try {
        setIsUploading(true);
        const uploadRes = await uploadFile(avatar, true);
        finalAvatarUrl = uploadRes.data?.url || null;
      } catch {
        toastify.error('Avatar', 'Tải ảnh đại diện thất bại');
        return;
      } finally {
        setIsUploading(false);
      }
    } else if (typeof avatar === 'string') {
      finalAvatarUrl = avatar;
    }

    mutateUpdateProfile({
      name: rest.name,
      phoneNumber: rest.phoneNumber,
      gender: rest.gender,
      avatar: finalAvatarUrl,
      dateOfBirth,
    });
  };

  if (isLoading && !data) {
    return <AccountPageSkeleton />;
  }

  const phoneReg = register('phoneNumber');
  const isBusy = isPending || isUploading;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-primary" />
            {t('account.accountInfo')}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Quản lý thông tin hồ sơ cá nhân để bảo mật và cá nhân hóa trải
            nghiệm mua sắm.
          </p>
        </div>
      </div>

      {/* Main 2-column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Profile Form */}
        <Card className="lg:col-span-7 rounded-2xl border-border/70 shadow-xs">
          <CardHeader className="pb-4 border-b border-border/60">
            <CardTitle className="text-base font-semibold">
              Thông tin cơ bản
            </CardTitle>
            <CardDescription className="text-xs">
              Cập nhật ảnh đại diện, tên hiển thị, số điện thoại và ngày sinh.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Avatar */}
              <div className="rounded-xl bg-muted/30 border border-border/60 p-4">
                <Controller
                  name="avatar"
                  control={control}
                  render={({ field }) => (
                    <ProfileAvatar
                      avatar={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>

              {/* Full Name */}
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-sm font-medium">
                  {t('account.fullName')}
                </Label>
                <Input
                  {...register('name')}
                  id="name"
                  placeholder="Nhập họ và tên"
                />
                {errors.name && (
                  <p className="text-rose-600 text-xs">{errors.name.message}</p>
                )}
              </div>

              {/* Phone Number */}
              <div className="space-y-1.5">
                <Label htmlFor="phoneNumber" className="text-sm font-medium">
                  Số điện thoại
                </Label>
                <Input
                  {...phoneReg}
                  ref={(el) => {
                    phoneReg.ref(el);
                    phoneInputRef.current = el;
                  }}
                  id="phoneNumber"
                  placeholder="Nhập số điện thoại"
                />
                {errors.phoneNumber && (
                  <p className="text-rose-600 text-xs">
                    {errors.phoneNumber.message}
                  </p>
                )}
              </div>

              {/* Birth Date */}
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">
                  {t('account.birthday')}
                </Label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['day', 'month', 'year'] as const).map((fieldName) => (
                    <Controller
                      key={fieldName}
                      name={fieldName}
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value || ''}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue
                              placeholder={t(`common.${fieldName}`)}
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {(fieldName === 'day'
                              ? days
                              : fieldName === 'month'
                                ? months
                                : years
                            ).map((opt) => (
                              <SelectItem key={opt} value={opt}>
                                {opt}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  ))}
                </div>
                {(errors.day || errors.month || errors.year) && (
                  <p className="text-rose-600 text-xs">
                    Vui lòng chọn đầy đủ ngày, tháng, năm sinh
                  </p>
                )}
              </div>

              {/* Gender */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  {t('account.gender')}
                </Label>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <div className="grid grid-cols-3 gap-2.5">
                      {GENDER_OPTIONS.map((opt) => {
                        const active = field.value === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => field.onChange(opt.value)}
                            className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                              active
                                ? 'border-primary bg-primary/10 text-primary shadow-2xs'
                                : 'border-border bg-background text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                />
              </div>

              {/* Submit */}
              <div className="flex justify-end pt-2 border-t border-border/60">
                <Button
                  type="submit"
                  disabled={isBusy}
                  className="min-w-[160px] rounded-xl cursor-pointer"
                >
                  {isBusy ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Đang lưu...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      {t('common.update')}
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Right: Contact & Security Shortcuts */}
        <div className="lg:col-span-5">
          <ContactInfoCard
            email={watch('email') || data?.email || ''}
            phoneNumber={watch('phoneNumber') || data?.phoneNumber || ''}
            onFocusPhone={() => phoneInputRef.current?.focus()}
          />
        </div>
      </div>
    </div>
  );
}
