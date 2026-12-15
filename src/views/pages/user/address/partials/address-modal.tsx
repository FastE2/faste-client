'use client';

import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Loader2, MapPin, UserRound } from 'lucide-react';
import z from 'zod';

import { toastify } from '@/components/ToastNotification';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { DIVISION_LEVEL } from '@/enums/division-level.constant';
import addressShipService from '@/services/address-ship.service';
import { AddressPicker } from './AddressPicker';

const DivisionRecordSchema = z
  .object({
    [DIVISION_LEVEL.STATE]: z.string().optional(),
    [DIVISION_LEVEL.CITY]: z.string().optional(),
    [DIVISION_LEVEL.DISTRICT]: z.string().optional(),
    [DIVISION_LEVEL.WARD]: z.string().optional(),
  })
  .nullable();

const AddressShipSchema = z.object({
  name: z.string().min(1, 'Vui lòng nhập họ và tên').max(50),
  phone: z
    .string()
    .regex(/^[0-9]{10,11}$/, 'Số điện thoại gồm 10-11 chữ số'),
  countryId: z.coerce.number().min(1),
  divisionId: z.coerce.number().min(1, 'Vui lòng chọn Tỉnh/Quận/Phường'),
  address: z.string().min(1, 'Vui lòng nhập địa chỉ chi tiết'),
  houseNumber: z.string().nullable().default(''),
  street: z.string().nullable().default(''),
  town: z.string().nullable().default(''),
  zipcode: z.string().nullable().default(''),
  addressInstruction: z.string().nullable().default(''),
  isDefault: z.boolean().default(false),
  isDeliveryAddress: z.boolean().default(true),
  divisionPath: DivisionRecordSchema.nullable(),
});

type AddressFormValues = z.infer<typeof AddressShipSchema>;

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
}

export function AddressModal({
  isOpen,
  onClose,
  onSuccess,
  initialData,
}: AddressModalProps) {
  const { t } = useTranslation();
  const isEdit = !!initialData?.id;

  const initialDivisionLabel = useMemo(() => {
    if (!initialData?.divisionPath) return undefined;
    const parts = Object.values(initialData.divisionPath).filter(
      Boolean,
    ) as string[];
    return parts.length > 0 ? parts.join(', ') : undefined;
  }, [initialData]);

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(AddressShipSchema) as any,
    mode: 'onTouched',
    defaultValues: {
      name: '',
      phone: '',
      address: '',
      countryId: 1,
      divisionId: 0,
      houseNumber: '',
      street: '',
      zipcode: '',
      addressInstruction: '',
      isDefault: false,
      isDeliveryAddress: true,
      divisionPath: {
        [DIVISION_LEVEL.STATE]: '',
        [DIVISION_LEVEL.DISTRICT]: '',
        [DIVISION_LEVEL.WARD]: '',
      },
    },
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        form.reset({
          ...initialData,
          divisionId: Number(initialData.divisionId) || 0,
          houseNumber: initialData.houseNumber ?? '',
          street: initialData.street ?? '',
          zipcode: initialData.zipcode ?? '',
          addressInstruction: initialData.addressInstruction ?? '',
          isDefault: Boolean(initialData.isDefault),
          isDeliveryAddress: initialData.isDeliveryAddress ?? true,
        });
      } else {
        form.reset({
          name: '',
          phone: '',
          address: '',
          countryId: 1,
          divisionId: 0,
          houseNumber: '',
          street: '',
          zipcode: '',
          addressInstruction: '',
          isDefault: false,
          isDeliveryAddress: true,
          divisionPath: {
            [DIVISION_LEVEL.STATE]: '',
            [DIVISION_LEVEL.DISTRICT]: '',
            [DIVISION_LEVEL.WARD]: '',
          },
        });
      }
    }
  }, [isOpen, initialData, form]);

  const onSubmit = async (values: AddressFormValues) => {
    try {
      if (isEdit && initialData?.id) {
        await addressShipService.updateAddressShip(initialData.id, values);
      } else {
        await addressShipService.createAddressShip(values);
      }
      toastify.success(
        t('addressModal.success'),
        isEdit ? t('addressModal.updateSuccess') : t('addressModal.addSuccess'),
      );
      onSuccess();
      onClose();
    } catch (error: any) {
      toastify.error(
        t('addressModal.error'),
        error?.message || t('addressModal.saveError'),
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden rounded-2xl border-border/70 p-0 sm:max-w-[640px]">
        {/* Header */}
        <DialogHeader className="border-b border-border/60 bg-muted/25 px-6 py-4 text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-foreground sm:text-lg">
                {isEdit
                  ? t('addressModal.editTitle')
                  : t('addressModal.addTitle')}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Điền chính xác thông tin người nhận để giao hàng nhanh chóng.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Scrollable Form Body */}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* Section 1: Contact */}
              <div className="space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <UserRound className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                  Thông tin người nhận
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold">
                          {t('addressModal.fullName')}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t('addressModal.fullNamePlaceholder')}
                            className="h-10 rounded-xl border-border/70"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold">
                          {t('addressModal.phone')}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t('addressModal.phonePlaceholder')}
                            className="h-10 rounded-xl border-border/70 tabular-nums"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator className="bg-border/60" />

              {/* Section 2: Address Details */}
              <div className="space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                  Địa chỉ giao hàng
                </div>

                <FormField
                  control={form.control}
                  name="divisionId"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel className="text-xs font-semibold">
                        {t('addressModal.division')}
                      </FormLabel>
                      <FormControl>
                        <AddressPicker
                          value={field.value ? field.value.toString() : ''}
                          initialLabel={initialDivisionLabel}
                          onChange={(val) => {
                            field.onChange(Number(val.divisionId));
                            form.setValue(
                              'divisionPath',
                              {
                                [DIVISION_LEVEL.STATE]: val.state?.name,
                                [DIVISION_LEVEL.DISTRICT]: val.district?.name,
                                [DIVISION_LEVEL.WARD]: val.ward?.name,
                              },
                              { shouldValidate: true },
                            );
                          }}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="houseNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold">
                          {t('addressModal.houseNumber')}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t(
                              'addressModal.houseNumberPlaceholder',
                            )}
                            className="h-10 rounded-xl border-border/70"
                            {...field}
                            value={field.value ?? ''}
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="street"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold">
                          {t('addressModal.street')}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t('addressModal.streetPlaceholder')}
                            className="h-10 rounded-xl border-border/70"
                            {...field}
                            value={field.value ?? ''}
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-semibold">
                            {t('addressModal.fullAddress')}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder={t(
                                'addressModal.fullAddressPlaceholder',
                              )}
                              className="h-10 rounded-xl border-border/70"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="zipcode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-semibold">
                          {t('addressModal.zipcode')}
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            value={field.value ?? ''}
                            placeholder={t('addressModal.zipcodePlaceholder')}
                            className="h-10 rounded-xl border-border/70 tabular-nums"
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="addressInstruction"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-semibold">
                        {t('addressModal.instruction')}
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder={t('addressModal.instructionPlaceholder')}
                          className="h-10 rounded-xl border-border/70"
                          {...field}
                          value={field.value ?? ''}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Section 3: Preferences */}
              <div className="space-y-3 rounded-xl border border-border/70 bg-muted/30 p-3.5">
                <FormField
                  control={form.control}
                  name="isDefault"
                  render={({ field }) => (
                    <div className="flex items-center space-x-2.5">
                      <Checkbox
                        id="isDefault"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                      <label
                        htmlFor="isDefault"
                        className="cursor-pointer text-sm font-medium text-foreground"
                      >
                        {t('addressModal.setAsDefault')}
                      </label>
                    </div>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isDeliveryAddress"
                  render={({ field }) => (
                    <div className="flex items-center space-x-2.5">
                      <Checkbox
                        id="isDelivery"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                      <label
                        htmlFor="isDelivery"
                        className="cursor-pointer text-sm font-medium text-foreground"
                      >
                        {t('addressModal.useForDelivery')}
                      </label>
                    </div>
                  )}
                />
              </div>
            </div>

            {/* Sticky Footer */}
            <DialogFooter className="border-t border-border/60 bg-muted/20 px-6 py-3.5 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-10 rounded-xl border-border/70 px-5"
              >
                {t('addressModal.cancel')}
              </Button>
              <Button
                type="submit"
                className="h-10 min-w-[120px] rounded-xl bg-rose-600 px-5 font-semibold text-white hover:bg-rose-700"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <>
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    {t('addressModal.saving')}
                  </>
                ) : (
                  t('addressModal.save')
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
