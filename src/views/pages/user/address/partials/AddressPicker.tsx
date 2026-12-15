'use client';

import * as React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, ChevronRight, Loader2, MapPin, Search } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import {
  getDistricts,
  getStates,
  getWards,
} from '@/services/provinces.service';

const LEVELS = {
  STATE: 'state',
  DISTRICT: 'district',
  WARD: 'ward',
} as const;

interface ProvinceItem {
  id: number;
  name: string;
  parentId: string | null;
}

export interface OnChangeValueType {
  state: ProvinceItem | null;
  district: ProvinceItem | null;
  ward: ProvinceItem | null;
  divisionId: number;
}

interface AddressPickerProps {
  value?: number | string;
  onChange: (value: OnChangeValueType) => void;
  placeholder?: string;
  initialLabel?: string;
}

const ProvinceSkeleton = () => (
  <div className="flex flex-col gap-1 p-2">
    {[...Array(6)].map((_, i) => (
      <div
        key={i}
        className="h-9 w-full animate-pulse rounded-lg bg-muted/60"
      />
    ))}
  </div>
);

export function AddressPicker({
  value,
  onChange,
  placeholder,
  initialLabel,
}: AddressPickerProps) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string>(LEVELS.STATE);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');

  const [data, setData] = useState({
    states: [] as ProvinceItem[],
    districts: [] as ProvinceItem[],
    wards: [] as ProvinceItem[],
  });

  const [selected, setSelected] = useState({
    state: null as ProvinceItem | null,
    district: null as ProvinceItem | null,
    ward: null as ProvinceItem | null,
  });

  const hasSelection =
    Boolean(selected.state || selected.district || selected.ward) ||
    Boolean(initialLabel) ||
    Boolean(value && Number(value) > 0);

  const displayValue = useMemo(() => {
    const parts = [
      selected.state?.name,
      selected.district?.name,
      selected.ward?.name,
    ].filter(Boolean);
    if (parts.length > 0) return parts.join(', ');
    return initialLabel || placeholder || 'Tỉnh/Thành, Quận/Huyện, Phường/Xã';
  }, [selected, initialLabel, placeholder]);

  const fetchProvinces = useCallback(
    async (level: string, parentId?: number) => {
      setLoading(true);
      try {
        const params = { page: 1, limit: 200, parentId };

        if (level === LEVELS.STATE) {
          if (data.states.length > 0) return;
          const res = await getStates('VN', params);
          setData((prev) => ({ ...prev, states: res.data.data || [] }));
        } else if (level === LEVELS.DISTRICT && parentId) {
          const res = await getDistricts('VN', params);
          setData((prev) => ({ ...prev, districts: res.data.data || [] }));
        } else if (level === LEVELS.WARD && parentId) {
          const res = await getWards('VN', params);
          setData((prev) => ({ ...prev, wards: res.data.data || [] }));
        }
      } catch (error) {
        console.error('Fetch error:', error);
      } finally {
        setLoading(false);
      }
    },
    [data.states.length],
  );

  useEffect(() => {
    if (open && data.states.length === 0) {
      void fetchProvinces(LEVELS.STATE);
    }
  }, [open, data.states.length, fetchProvinces]);

  const handleSelect = (item: ProvinceItem, level: string) => {
    setQuery('');
    if (level === LEVELS.STATE) {
      setSelected({ state: item, district: null, ward: null });
      setData((prev) => ({ ...prev, districts: [], wards: [] }));
      setActiveTab(LEVELS.DISTRICT);
      void fetchProvinces(LEVELS.DISTRICT, item.id);
    } else if (level === LEVELS.DISTRICT) {
      setSelected((prev) => ({ ...prev, district: item, ward: null }));
      setData((prev) => ({ ...prev, wards: [] }));
      setActiveTab(LEVELS.WARD);
      void fetchProvinces(LEVELS.WARD, item.id);
    } else {
      setSelected((prev) => ({ ...prev, ward: item }));
      onChange({
        state: selected.state,
        district: selected.district,
        ward: item,
        divisionId: item.id,
      });
      setOpen(false);
    }
  };

  const filterList = (list: ProvinceItem[]) => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => item.name.toLowerCase().includes(q));
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            'h-10 w-full justify-between rounded-xl border-border/70 bg-background font-normal transition-all hover:bg-muted/40',
            !hasSelection && 'text-muted-foreground',
          )}
        >
          <div className="mr-2 flex items-center gap-2 truncate">
            <MapPin
              className={cn(
                'h-4 w-4 shrink-0',
                hasSelection
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-muted-foreground',
              )}
            />
            <span className="truncate text-sm">{displayValue}</span>
          </div>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin opacity-50" />
          ) : (
            <ChevronRight
              className={cn(
                'h-4 w-4 shrink-0 opacity-50 transition-transform',
                open && 'rotate-90',
              )}
            />
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[320px] overflow-hidden rounded-2xl border-border/70 p-0 shadow-xl sm:w-[460px]"
        align="start"
      >
        <Tabs
          value={activeTab}
          onValueChange={(next) => {
            setActiveTab(next);
            setQuery('');
          }}
          className="w-full"
        >
          <TabsList className="grid h-11 w-full grid-cols-3 rounded-none border-b border-border/60 bg-muted/30 p-0">
            <TabsTrigger
              value={LEVELS.STATE}
              className="rounded-none border-0 border-b-2 border-transparent text-xs font-medium data-[state=active]:border-rose-600 data-[state=active]:bg-transparent data-[state=active]:text-rose-600 data-[state=active]:shadow-none"
            >
              Tỉnh/Thành
            </TabsTrigger>
            <TabsTrigger
              value={LEVELS.DISTRICT}
              disabled={!selected.state}
              className="rounded-none border-0 border-b-2 border-transparent text-xs font-medium data-[state=active]:border-rose-600 data-[state=active]:bg-transparent data-[state=active]:text-rose-600 data-[state=active]:shadow-none"
            >
              Quận/Huyện
            </TabsTrigger>
            <TabsTrigger
              value={LEVELS.WARD}
              disabled={!selected.district}
              className="rounded-none border-0 border-b-2 border-transparent text-xs font-medium data-[state=active]:border-rose-600 data-[state=active]:bg-transparent data-[state=active]:text-rose-600 data-[state=active]:shadow-none"
            >
              Phường/Xã
            </TabsTrigger>
          </TabsList>

          {/* Quick Search Filter */}
          <div className="border-b border-border/60 px-3 py-2">
            <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-muted/30 px-2.5 py-1.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm nhanh..."
                className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>
          </div>

          <div className="custom-scrollbar max-h-[280px] overflow-y-auto p-1.5">
            {/* TỈNH / THÀNH */}
            <TabsContent value={LEVELS.STATE} className="m-0 outline-none">
              {loading && activeTab === LEVELS.STATE ? (
                <ProvinceSkeleton />
              ) : (
                <div className="grid grid-cols-1 gap-0.5">
                  {filterList(data.states).map((item) => (
                    <Button
                      key={item.id}
                      type="button"
                      variant="ghost"
                      className={cn(
                        'h-9 w-full justify-start rounded-lg px-3 text-sm font-normal',
                        selected.state?.id === item.id &&
                          'bg-rose-500/10 font-medium text-rose-600 dark:text-rose-400',
                      )}
                      onClick={() => handleSelect(item, LEVELS.STATE)}
                    >
                      {item.name}
                      {selected.state?.id === item.id && (
                        <Check className="ml-auto h-4 w-4" />
                      )}
                    </Button>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* QUẬN / HUYỆN */}
            <TabsContent value={LEVELS.DISTRICT} className="m-0 outline-none">
              {loading && activeTab === LEVELS.DISTRICT ? (
                <ProvinceSkeleton />
              ) : (
                <div className="grid grid-cols-1 gap-0.5">
                  {data.districts.length === 0 && !loading && (
                    <div className="py-10 text-center text-xs text-muted-foreground">
                      Vui lòng chọn Tỉnh/Thành trước
                    </div>
                  )}
                  {filterList(data.districts).map((item) => (
                    <Button
                      key={item.id}
                      type="button"
                      variant="ghost"
                      className={cn(
                        'h-9 w-full justify-start rounded-lg px-3 text-sm font-normal',
                        selected.district?.id === item.id &&
                          'bg-rose-500/10 font-medium text-rose-600 dark:text-rose-400',
                      )}
                      onClick={() => handleSelect(item, LEVELS.DISTRICT)}
                    >
                      {item.name}
                      {selected.district?.id === item.id && (
                        <Check className="ml-auto h-4 w-4" />
                      )}
                    </Button>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* PHƯỜNG / XÃ */}
            <TabsContent value={LEVELS.WARD} className="m-0 outline-none">
              {loading && activeTab === LEVELS.WARD ? (
                <ProvinceSkeleton />
              ) : (
                <div className="grid grid-cols-1 gap-0.5">
                  {data.wards.length === 0 && !loading && (
                    <div className="py-10 text-center text-xs text-muted-foreground">
                      Vui lòng chọn Quận/Huyện trước
                    </div>
                  )}
                  {filterList(data.wards).map((item) => (
                    <Button
                      key={item.id}
                      type="button"
                      variant="ghost"
                      className={cn(
                        'h-9 w-full justify-start rounded-lg px-3 text-sm font-normal',
                        Number(value) === item.id &&
                          'bg-rose-500/10 font-medium text-rose-600 dark:text-rose-400',
                      )}
                      onClick={() => handleSelect(item, LEVELS.WARD)}
                    >
                      {item.name}
                      {Number(value) === item.id && (
                        <Check className="ml-auto h-4 w-4" />
                      )}
                    </Button>
                  ))}
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </PopoverContent>
    </Popover>
  );
}
