'use client';

import { Fragment, useState } from 'react';
import type React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import Link from 'next/link';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { useAuth } from '@/hooks';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import { sendOTP } from '@/services/auth.service';
import { VerificationCodeTypeType } from '@/constants';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { toastify } from '@/components/ToastNotification';
import axios from 'axios';
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Truck,
  User,
} from 'lucide-react';

const emailSchema = yup
  .object({
    email: yup
      .string()
      .email('Please enter a valid email')
      .required('Email is required'),
  })
  .required();

const otpSchema = yup
  .object({
    code: yup
      .string()
      .length(6, 'OTP must be 6 digits')
      .matches(/^[0-9]{6}$/, 'OTP must contain only numbers')
      .required('OTP is required'),
  })
  .required();

const registrationSchema = yup
  .object({
    email: yup
      .string()
      .email('Please enter a valid email')
      .required('Email is required'),
    name: yup.string().required('Name is required'),
    phoneNumber: yup
      .string()
      .matches(/^[0-9]{9,11}$/, 'Invalid phone number')
      .required('Phone number is required'),
    password: yup
      .string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('password')], 'Passwords do not match')
      .required('Please confirm your password'),
  })
  .required();

const REGISTER_STEPS = [
  { key: 'email', label: 'Email' },
  { key: 'otp', label: 'Xác thực OTP' },
  { key: 'register', label: 'Hoàn tất' },
] as const;

export function RegisterPage({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  const { register: registerUser, loading } = useAuth();
  const { t } = useTranslation();

  const [step, setStep] = useState<'email' | 'otp' | 'register'>('email');
  const [email, setEmail] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const emailForm = useForm({
    resolver: yupResolver(emailSchema),
    defaultValues: { email: '' },
  });

  const otpForm = useForm({
    resolver: yupResolver(otpSchema),
    defaultValues: { code: '' },
  });

  const registerForm = useForm({
    resolver: yupResolver(registrationSchema),
    defaultValues: {
      email: '',
      name: '',
      phoneNumber: '',
      password: '',
      confirmPassword: '',
    },
  });

  const stepIndex = REGISTER_STEPS.findIndex((s) => s.key === step);

  const handleSendOTP = async (data: { email: string }) => {
    setIsSendingOtp(true);
    try {
      const res = await sendOTP({
        email: data.email,
        type: VerificationCodeTypeType.REGISTER,
      });
      if (res.statusCode === 200) {
        setEmail(data.email);
        setStep('otp');
        toastify.success('Đã gửi mã OTP', `Vui lòng kiểm tra hộp thư ${data.email}`);
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const apiError = error.response?.data?.error;
        if (apiError?.path === 'email') {
          toastify.error(
            'Email Error',
            apiError.message || 'Email already exists',
          );
          return;
        }
      }
      toastify.error(
        'Server Error',
        'Something went wrong. Please try again later.',
      );
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOTP = async () => {
    setStep('register');
    registerForm.setValue('email', email);
  };

  const handleRegister = async (data: any) => {
    await registerUser({
      ...data,
      code: otpForm.getValues('code'),
    });

    emailForm.reset();
    otpForm.reset();
    registerForm.reset();
    setEmail('');
    setStep('email');
  };

  const isBusy = loading || isSendingOtp;

  return (
    <div className={cn('flex flex-col gap-5', className)} {...props}>
      <Card className="overflow-hidden rounded-2xl border border-border/70 p-0 shadow-lg">
        <CardContent className="grid p-0 md:grid-cols-12">
          {/* Left: Brand Showcase Panel */}
          <div className="relative hidden md:flex md:col-span-5 flex-col justify-between overflow-hidden bg-zinc-950 p-7 text-white">
            <Image
              width={600}
              height={800}
              src="/images/auth-ecommerce.jpg"
              priority
              alt="FastE Register"
              className="absolute inset-0 h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/95 via-zinc-950/45 to-zinc-950/20" />

            <div className="relative z-10 flex items-center gap-2">
              <span className="font-bold text-xl tracking-tight">
                Fast<span className="text-rose-500">E</span>
              </span>
            </div>

            <div className="relative z-10 space-y-4">
              <div className="space-y-1.5">
                <h2 className="text-xl font-bold leading-snug">
                  Tạo tài khoản FastE chỉ trong 1 phút
                </h2>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Nhận voucher chào mừng, theo dõi đơn hàng dễ dàng và trải
                  nghiệm mua sắm an toàn tuyệt đối.
                </p>
              </div>

              <div className="space-y-2 text-xs text-zinc-200">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Xác thực OTP an toàn &amp; bảo mật</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-sky-400 shrink-0" />
                  <span>Freeship &amp; ưu đãi thành viên mới</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <div className="md:col-span-7 p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-5">
              {/* Heading */}
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  <Sparkles className="h-3 w-3" />
                  FastE Account
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                  {t('auth.register.title')}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {step === 'email' && t('auth.register.subtitle.email')}
                  {step === 'otp' && t('auth.register.subtitle.otp')}
                  {step === 'register' && t('auth.register.subtitle.complete')}
                </p>
              </div>

              {/* 3-Step Progress Indicator */}
              <div className="flex items-center gap-2">
                {REGISTER_STEPS.map((s, idx) => {
                  const isDone = idx < stepIndex;
                  const isCurrent = idx === stepIndex;
                  return (
                    <Fragment key={s.key}>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                            isDone
                              ? 'bg-emerald-600 text-white'
                              : isCurrent
                                ? 'bg-rose-600 text-white'
                                : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                        </span>
                        <span
                          className={`text-xs font-medium hidden sm:inline ${
                            isCurrent
                              ? 'text-foreground'
                              : 'text-muted-foreground'
                          }`}
                        >
                          {s.label}
                        </span>
                      </div>
                      {idx < REGISTER_STEPS.length - 1 && (
                        <div
                          className={`h-px flex-1 ${
                            isDone ? 'bg-emerald-500' : 'bg-border'
                          }`}
                        />
                      )}
                    </Fragment>
                  );
                })}
              </div>

              {/* Step 1: Email */}
              {step === 'email' && (
                <form
                  className="flex flex-col gap-5"
                  onSubmit={emailForm.handleSubmit(handleSendOTP)}
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-sm font-medium">
                      {t('auth.register.emailLabel')}
                    </Label>
                    <Controller
                      name="email"
                      control={emailForm.control}
                      render={({ field }) => (
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            {...field}
                            id="email"
                            type="email"
                            placeholder="name@example.com"
                            className="h-11 rounded-xl pl-10"
                            disabled={isBusy}
                          />
                        </div>
                      )}
                    />
                    {emailForm.formState.errors.email && (
                      <p className="text-xs text-rose-600">
                        {emailForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="h-11 w-full rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
                    disabled={isBusy}
                  >
                    {isBusy && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {isBusy
                      ? t('auth.register.sending')
                      : t('auth.register.sendOtp')}
                  </Button>

                  <div className="relative text-center text-xs after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
                    <span className="bg-card text-muted-foreground relative z-10 px-3">
                      {t('auth.register.continueWith')}
                    </span>
                  </div>

                  {/* Social Buttons */}
                  <div className="grid grid-cols-3 gap-3">
                    <Button
                      variant="outline"
                      type="button"
                      className="h-10 rounded-xl w-full cursor-pointer"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                      >
                        <path
                          d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
                          fill="currentColor"
                        />
                      </svg>
                      <span className="sr-only">Apple</span>
                    </Button>
                    <Button
                      variant="outline"
                      type="button"
                      className="h-10 rounded-xl w-full cursor-pointer"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                      >
                        <path
                          d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                          fill="currentColor"
                        />
                      </svg>
                      <span className="sr-only">Google</span>
                    </Button>
                    <Button
                      variant="outline"
                      type="button"
                      className="h-10 rounded-xl w-full cursor-pointer"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                      >
                        <path
                          d="M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z"
                          fill="currentColor"
                        />
                      </svg>
                      <span className="sr-only">Meta</span>
                    </Button>
                  </div>

                  <div className="text-center text-sm text-muted-foreground">
                    {t('auth.register.alreadyHaveAccount')}{' '}
                    <Link
                      href="/login"
                      className="font-semibold text-rose-600 hover:underline underline-offset-4"
                    >
                      {t('auth.register.login')}
                    </Link>
                  </div>
                </form>
              )}

              {/* Step 2: OTP Verification */}
              {step === 'otp' && (
                <form
                  className="flex flex-col gap-5"
                  onSubmit={otpForm.handleSubmit(handleVerifyOTP)}
                >
                  <div className="rounded-xl bg-muted/40 border border-border/60 px-3.5 py-2.5 text-xs text-muted-foreground">
                    Mã xác thực 6 số đã được gửi tới{' '}
                    <b className="text-foreground">{email}</b>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="code" className="text-sm font-medium">
                      {t('auth.register.otpLabel')}
                    </Label>
                    <Controller
                      name="code"
                      control={otpForm.control}
                      render={({ field }) => (
                        <InputOTP
                          maxLength={6}
                          {...field}
                          id="code"
                          disabled={loading}
                          pattern={REGEXP_ONLY_DIGITS}
                        >
                          <InputOTPGroup className="flex justify-center gap-2 sm:gap-3 w-full">
                            {Array.from({ length: 6 }, (_, i) => (
                              <InputOTPSlot
                                key={i}
                                index={i}
                                className="h-11 w-10 sm:w-11 rounded-xl border border-border text-base font-semibold"
                              />
                            ))}
                          </InputOTPGroup>
                        </InputOTP>
                      )}
                    />
                    {otpForm.formState.errors.code && (
                      <p className="text-xs text-rose-600 text-center">
                        {otpForm.formState.errors.code.message}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="h-11 w-full rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
                    disabled={loading}
                  >
                    {loading
                      ? t('auth.register.verifying')
                      : t('auth.register.verifyOtp')}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    className="h-10 w-full rounded-xl cursor-pointer"
                    onClick={() => {
                      setStep('email');
                      otpForm.reset();
                    }}
                    disabled={loading}
                  >
                    <ArrowLeft className="mr-1.5 h-4 w-4" />
                    {t('auth.register.back')}
                  </Button>
                </form>
              )}

              {/* Step 3: Registration Details */}
              {step === 'register' && (
                <form
                  className="flex flex-col gap-4"
                  onSubmit={registerForm.handleSubmit(handleRegister)}
                >
                  <div className="rounded-xl bg-muted/40 border border-border/60 px-3.5 py-2 text-xs text-muted-foreground flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate font-medium text-foreground">
                      {email}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <Label htmlFor="name" className="text-xs font-medium">
                        {t('auth.register.nameLabel')}
                      </Label>
                      <Controller
                        name="name"
                        control={registerForm.control}
                        render={({ field }) => (
                          <div className="relative">
                            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              {...field}
                              id="name"
                              placeholder="Nguyễn Văn A"
                              className="h-10 rounded-xl pl-9"
                              disabled={loading}
                            />
                          </div>
                        )}
                      />
                      {registerForm.formState.errors.name && (
                        <p className="text-xs text-rose-600">
                          {registerForm.formState.errors.name.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label
                        htmlFor="phoneNumber"
                        className="text-xs font-medium"
                      >
                        {t('auth.register.phoneNumberLabel')}
                      </Label>
                      <Controller
                        name="phoneNumber"
                        control={registerForm.control}
                        render={({ field }) => (
                          <div className="relative">
                            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              {...field}
                              id="phoneNumber"
                              placeholder="0912345678"
                              className="h-10 rounded-xl pl-9"
                              disabled={loading}
                            />
                          </div>
                        )}
                      />
                      {registerForm.formState.errors.phoneNumber && (
                        <p className="text-xs text-rose-600">
                          {registerForm.formState.errors.phoneNumber.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="password" className="text-xs font-medium">
                      {t('auth.register.passwordLabel')}
                    </Label>
                    <Controller
                      name="password"
                      control={registerForm.control}
                      render={({ field }) => (
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            {...field}
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Tối thiểu 6 ký tự"
                            className="h-10 rounded-xl pl-9 pr-10"
                            disabled={loading}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      )}
                    />
                    {registerForm.formState.errors.password && (
                      <p className="text-xs text-rose-600">
                        {registerForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="confirmPassword"
                      className="text-xs font-medium"
                    >
                      {t('auth.register.confirmPasswordLabel')}
                    </Label>
                    <Controller
                      name="confirmPassword"
                      control={registerForm.control}
                      render={({ field }) => (
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            {...field}
                            id="confirmPassword"
                            type={showConfirm ? 'text' : 'password'}
                            placeholder="Nhập lại mật khẩu"
                            className="h-10 rounded-xl pl-9 pr-10"
                            disabled={loading}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirm(!showConfirm)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            {showConfirm ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      )}
                    />
                    {registerForm.formState.errors.confirmPassword && (
                      <p className="text-xs text-rose-600">
                        {registerForm.formState.errors.confirmPassword.message}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 rounded-xl cursor-pointer"
                      onClick={() => {
                        setStep('otp');
                      }}
                      disabled={loading}
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      type="submit"
                      className="h-11 flex-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
                      disabled={loading}
                    >
                      {loading && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      {loading
                        ? t('auth.register.creating')
                        : t('auth.register.createAccount')}
                    </Button>
                  </div>

                  <div className="text-center text-sm text-muted-foreground">
                    {t('auth.register.alreadyHaveAccount')}{' '}
                    <Link
                      href="/login"
                      className="font-semibold text-rose-600 hover:underline underline-offset-4"
                    >
                      {t('auth.register.login')}
                    </Link>
                  </div>
                </form>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
