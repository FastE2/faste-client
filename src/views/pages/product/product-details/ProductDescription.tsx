'use client';

import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, ChevronUp, Link2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const SOCIALS = [
  ['facebook', 'bxl:facebook-circle', 'text-blue-600', 'Share Facebook'],
  ['x', 'ri:twitter-x-fill', 'text-foreground', 'Share X'],
  ['linkedin', 'ant-design:linkedin-filled', 'text-blue-700', 'Share LinkedIn'],
  [
    'pinterest',
    'ant-design:pinterest-circle-filled',
    'text-rose-500',
    'Share Pinterest',
  ],
] as const;

const getShareUrl = (type: string, url: string) => {
  const encodedUrl = encodeURIComponent(url);
  if (type === 'facebook')
    return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  if (type === 'x')
    return `https://twitter.com/intent/tweet?url=${encodedUrl}`;
  if (type === 'linkedin')
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
  return `https://pinterest.com/pin/create/button/?url=${encodedUrl}`;
};

export default function ProductDescription({
  description,
  canonicalUrl,
}: {
  description: string;
  canonicalUrl: string;
}) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const isLongContent = (description || '').length > 900;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6 shadow-xs space-y-4">
      {/* Header & Share */}
      <div className="flex flex-col gap-3 border-b border-border/60 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold uppercase tracking-wide text-foreground">
          {t('product.description')}
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground mr-1">
            {t('common.share')}:
          </span>
          {SOCIALS.map(([type, icon, color, label]) => (
            <a
              key={type}
              href={getShareUrl(type, canonicalUrl)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-background hover:bg-muted transition-colors"
            >
              <Icon icon={icon} width="18" height="18" className={color} />
            </a>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopyLink}
            className="h-8 rounded-full px-3 text-xs"
          >
            {copied ? (
              <>
                <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
                Đã sao chép
              </>
            ) : (
              <>
                <Link2 className="mr-1.5 h-3.5 w-3.5" />
                Sao chép link
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="relative">
        <div
          className={`prose prose-sm dark:prose-invert max-w-none leading-relaxed text-foreground/90 break-words [&_img]:rounded-xl [&_img]:max-w-full ${
            isLongContent && !expanded ? 'max-h-[380px] overflow-hidden' : ''
          }`}
          dangerouslySetInnerHTML={{
            __html:
              description ||
              '<p class="text-muted-foreground italic">Chưa có mô tả cho sản phẩm này.</p>',
          }}
        />
        {isLongContent && !expanded && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-card via-card/80 to-transparent" />
        )}
      </div>

      {isLongContent && (
        <div className="flex justify-center pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setExpanded((prev) => !prev)}
            className="rounded-full px-5"
          >
            {expanded ? (
              <>
                Thu gọn <ChevronUp className="ml-1.5 h-4 w-4" />
              </>
            ) : (
              <>
                Xem thêm mô tả <ChevronDown className="ml-1.5 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      )}
    </section>
  );
}
