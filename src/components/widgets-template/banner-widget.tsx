'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';

import { getDefaultWidgetViewConfig } from '@/configs/widget-template';
import { Widget, WidgetType } from '@/types/widget';

const Swiper = dynamic(
  () => import('swiper/react').then((mod) => mod.Swiper),
  { ssr: false },
);

const SwiperSlide = dynamic(
  () => import('swiper/react').then((mod) => mod.SwiperSlide),
  { ssr: false },
);

const FALLBACK_BANNER =
  'https://salt.tikicdn.com/cache/w750/ts/tikimsp/cb/3f/52/5ed5314cabc00d10d36c789df95b4348.png.webp';

interface BannerWidgetProps {
  widget: Widget;
}

export default function BannerWidget({ widget }: BannerWidgetProps) {
  const defaults = getDefaultWidgetViewConfig(widget.type);
  const cfg = { ...defaults, ...(widget.viewConfig ?? {}) };
  const images: string[] =
    Array.isArray(cfg.images) && cfg.images.length > 0
      ? cfg.images
      : [FALLBACK_BANNER];
  const height = Number(cfg.height) || (widget.type === WidgetType.BANNER_GRID4 ? 180 : 360);

  if (widget.type === WidgetType.BANNER_GRID4) {
    const gridImages = images.slice(0, 4);
    return (
      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-xs">
        {gridImages.map((image, index) => (
          <div
            key={index}
            style={{ height }}
            className="relative overflow-hidden rounded-xl bg-muted"
          >
            <Image
              src={image || FALLBACK_BANNER}
              alt={`Banner ${index + 1}`}
              fill
              sizes="(max-width: 768px) 50vw, 33vw"
              className="object-cover"
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
      <Swiper
        slidesPerView={1}
        spaceBetween={16}
        loop={images.length > 1}
        autoplay={
          cfg.autoplay !== false && images.length > 1
            ? {
                delay: Number(cfg.autoplayDelay) || 3500,
                disableOnInteraction: false,
              }
            : false
        }
        pagination={{ clickable: true }}
        modules={[Autoplay, Pagination, Navigation]}
        className="mySwiper"
      >
        {images.map((image, index) => (
          <SwiperSlide key={index}>
            <div style={{ height }} className="relative w-full bg-muted">
              <Image
                src={image || FALLBACK_BANNER}
                alt={`Slide ${index + 1}`}
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
