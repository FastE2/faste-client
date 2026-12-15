'use client';

import { Autoplay, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/pagination';
import Image from 'next/image';
import { Truck, ShieldCheck, RotateCcw, CreditCard } from 'lucide-react';

const SLIDES = [
  'https://salt.tikicdn.com/cache/w750/ts/tikimsp/a8/2a/88/3ba09c5a662677b72cf8263dbd4ab56e.png.webp',
  'https://salt.tikicdn.com/cache/w750/ts/tikimsp/8c/a7/e5/a95e0e2b29839fad6ade9e67b812dd23.png.webp',
  'https://salt.tikicdn.com/cache/w750/ts/tikimsp/fa/24/87/4daa3133468283a826bb863e733f0ec8.png.webp',
  'https://salt.tikicdn.com/cache/w750/ts/tikimsp/62/65/2f/1382aac2b64e019f76fb155610805826.png.webp',
  'https://salt.tikicdn.com/cache/w750/ts/tikimsp/4e/b2/be/38cddd899e0897b09d7167fccd90a25a.png.webp',
];

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: '100% Chính hãng',
    desc: 'Cam kết nguồn gốc rõ ràng',
    color: 'text-emerald-600 bg-emerald-500/10',
  },
  {
    icon: Truck,
    title: 'Giao nhanh toàn quốc',
    desc: 'Hỗ trợ nhiều đơn vị vận chuyển',
    color: 'text-blue-600 bg-blue-500/10',
  },
  {
    icon: RotateCcw,
    title: 'Đổi trả dễ dàng 7 ngày',
    desc: 'Bảo vệ quyền lợi người mua',
    color: 'text-amber-600 bg-amber-500/10',
  },
  {
    icon: CreditCard,
    title: 'Thanh toán linh hoạt',
    desc: 'COD, SePay QR & Web3',
    color: 'text-rose-600 bg-rose-500/10',
  },
];

const BannerWeb = () => {
  return (
    <section className="space-y-4">
      <div className="rounded-2xl border border-border/70 bg-card p-3 sm:p-4 shadow-xs">
        <Swiper
          slidesPerView={1}
          breakpoints={{
            768: {
              slidesPerView: 2,
            },
          }}
          spaceBetween={16}
          loop
          autoplay={{
            delay: 4000,
            disableOnInteraction: false,
          }}
          pagination={{
            clickable: true,
          }}
          modules={[Autoplay, Pagination]}
          className="rounded-xl"
        >
          {SLIDES.map((img, index) => (
            <SwiperSlide key={index}>
              <div className="relative aspect-[16/9] sm:h-[290px] sm:aspect-auto w-full rounded-xl overflow-hidden bg-muted">
                <Image
                  src={`${img}?w=800&q=75`}
                  alt={`Khuyến mãi nổi bật ${index + 1}`}
                  fill
                  priority={index < 2}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Trust & Value Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {HIGHLIGHTS.map((item) => {
          const IconComp = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-center gap-3 rounded-xl border border-border/70 bg-card px-3.5 py-3 shadow-xs"
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.color}`}
              >
                <IconComp className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                  {item.title}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default BannerWeb;
