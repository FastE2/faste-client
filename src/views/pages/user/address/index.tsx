'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  Loader2,
  MapPin,
  MapPinOff,
  Pencil,
  Phone,
  Plus,
  Star,
  Trash2,
  Truck,
} from 'lucide-react';

import AlertConfirm from '@/components/AlertConfirm';
import { toastify } from '@/components/ToastNotification';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import addressShipService from '@/services/address-ship.service';
import { AddressShipType } from '@/types/address-ship';
import { AddressModal } from './partials/address-modal';

export default function AddressPage() {
  const { t } = useTranslation();
  const [addresses, setAddresses] = useState<AddressShipType[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<
    AddressShipType | undefined
  >(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [settingDefaultId, setSettingDefaultId] = useState<number | null>(null);

  const [addressToDelete, setAddressToDelete] = useState<number | null>(null);
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const fetchAddresses = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await addressShipService.getAllAddressShips();
      const list = res?.data?.data ?? res?.data ?? [];
      setAddresses(Array.isArray(list) ? list : []);
    } catch {
      toastify.error('Địa chỉ', 'Không thể tải danh sách địa chỉ.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAddresses();
  }, [fetchAddresses]);

  const handleSetDefault = async (id: number) => {
    setSettingDefaultId(id);
    try {
      await addressShipService.updateAddressShip(id, { isDefault: true });
      toastify.success('Địa chỉ', 'Đã đặt làm địa chỉ mặc định.');
      await fetchAddresses();
    } catch {
      toastify.error('Địa chỉ', 'Không thể cập nhật địa chỉ mặc định.');
    } finally {
      setSettingDefaultId(null);
    }
  };

  const handleDeleteClick = (id: number) => {
    setAddressToDelete(id);
    setIsAlertOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!addressToDelete) return;
    try {
      await addressShipService.deleteAddressShip(addressToDelete);
      toastify.success('Địa chỉ', 'Đã xóa địa chỉ thành công.');
      await fetchAddresses();
    } catch {
      toastify.error('Địa chỉ', 'Không thể xóa địa chỉ này.');
    } finally {
      setIsAlertOpen(false);
      setAddressToDelete(null);
    }
  };

  const openAddModal = () => {
    setEditingAddress(undefined);
    setShowAddForm(true);
  };

  const openEditModal = (address: AddressShipType) => {
    setEditingAddress(address);
    setShowAddForm(true);
  };

  const sortedAddresses = [...addresses].sort(
    (a, b) => Number(Boolean(b.isDefault)) - Number(Boolean(a.isDefault)),
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {t('address.myAddresses')}
              </h1>
              <Badge
                variant="secondary"
                className="rounded-full bg-muted text-xs font-medium text-muted-foreground tabular-nums"
              >
                {addresses.length}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
              Quản lý địa chỉ nhận hàng và thiết lập địa chỉ giao hàng mặc định
            </p>
          </div>
        </div>

        <Button
          type="button"
          className="h-10 rounded-xl bg-rose-600 px-4 font-semibold text-white hover:bg-rose-700"
          onClick={openAddModal}
        >
          <Plus className="mr-1.5 h-4 w-4" />
          {t('address.addNew')}
        </Button>
      </div>

      {/* Address List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-border/70 bg-card p-5 shadow-xs"
            >
              <div className="flex flex-col justify-between gap-4 md:flex-row">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-5 w-36 rounded-md" />
                    <Skeleton className="h-5 w-28 rounded-md" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                  <Skeleton className="h-4 w-3/4 rounded-md" />
                  <Skeleton className="h-4 w-1/2 rounded-md" />
                </div>
                <div className="flex gap-2 md:flex-col md:items-end">
                  <Skeleton className="h-8 w-24 rounded-lg" />
                  <Skeleton className="h-8 w-32 rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : sortedAddresses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card px-6 py-16 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <MapPinOff className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">
            {t('address.emptyTitle')}
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
            {t('address.emptyDescription')}
          </p>
          <Button
            type="button"
            className="mt-6 h-10 rounded-xl bg-rose-600 px-6 font-semibold text-white hover:bg-rose-700"
            onClick={openAddModal}
          >
            <Plus className="mr-1.5 h-4 w-4" />
            {t('address.addNow')}
          </Button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {sortedAddresses.map((address) => {
            const divisionLabel = address.divisionPath
              ? Object.values(address.divisionPath).filter(Boolean).join(', ')
              : '';
            const isUpdatingDefault = settingDefaultId === address.id;

            return (
              <div
                key={address.id}
                className={cn(
                  'rounded-2xl border bg-card p-5 shadow-xs transition-all',
                  address.isDefault
                    ? 'border-rose-500/50 bg-rose-500/[0.02] dark:bg-rose-500/[0.04]'
                    : 'border-border/70 hover:border-border',
                )}
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  {/* Left: Contact & Address Details */}
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-foreground sm:text-base">
                        {address.name}
                      </span>
                      <span className="text-border">|</span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground tabular-nums sm:text-sm">
                        <Phone className="h-3.5 w-3.5" />
                        {address.phone}
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {address.isDefault && (
                          <Badge
                            variant="secondary"
                            className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                          >
                            <Star className="h-3 w-3 fill-current" />
                            {t('address.default')}
                          </Badge>
                        )}
                        {address.isDeliveryAddress && (
                          <Badge
                            variant="secondary"
                            className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-700 dark:text-sky-400"
                          >
                            <Truck className="h-3 w-3" />
                            {t('address.deliveryAddress')}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1 text-sm text-muted-foreground">
                      <p className="font-medium text-foreground/90">
                        {address.address}
                      </p>
                      {divisionLabel && (
                        <p className="text-xs sm:text-sm">{divisionLabel}</p>
                      )}
                      {address.addressInstruction && (
                        <p className="text-xs italic text-muted-foreground/85">
                          Ghi chú: {address.addressInstruction}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 md:flex-col md:items-end md:border-t-0 md:pt-0">
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg border-border/70 px-3 text-xs"
                        onClick={() => openEditModal(address)}
                      >
                        <Pencil className="mr-1.5 h-3.5 w-3.5" />
                        {t('address.update')}
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 rounded-lg px-2.5 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => handleDeleteClick(address.id)}
                      >
                        <Trash2 className="mr-1 h-3.5 w-3.5" />
                        {t('address.delete')}
                      </Button>
                    </div>

                    {!address.isDefault && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isUpdatingDefault}
                        className="h-8 rounded-lg border-border/70 px-3 text-xs font-medium hover:border-rose-500/50 hover:text-rose-600 dark:hover:text-rose-400"
                        onClick={() => void handleSetDefault(address.id)}
                      >
                        {isUpdatingDefault ? (
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        {t('address.setDefault')}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <AddressModal
        isOpen={showAddForm}
        initialData={editingAddress}
        onClose={() => {
          setShowAddForm(false);
          setEditingAddress(undefined);
        }}
        onSuccess={() => {
          setShowAddForm(false);
          setEditingAddress(undefined);
          void fetchAddresses();
        }}
      />

      <AlertConfirm
        open={isAlertOpen}
        title={t('address.deleteConfirmTitle')}
        description={t('address.deleteConfirmDescription')}
        type="warning"
        onConfirm={handleConfirmDelete}
        onClose={() => setIsAlertOpen(false)}
        onCancel={() => setIsAlertOpen(false)}
      />
    </div>
  );
}
