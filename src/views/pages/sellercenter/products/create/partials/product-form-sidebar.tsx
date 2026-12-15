'use client';

import { memo, useMemo, useState } from 'react';
import { useWatch } from 'react-hook-form';
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from 'react-i18next';
import {
  ContentScoreCriterion,
  ContentScoreSectionKey,
  evaluateProductContentScore,
  ProductExtraMeta,
} from '../content-score';
import {
  ProductPreviewData,
  ProductPreviewPanel,
} from './ProductPreviewPanel';

export type BlockKey = ContentScoreSectionKey;

interface ProductFormSidebarProps {
  control?: any;
  scrollToBlock: (key: BlockKey) => void;
  brandData?: { id: number; name: string }[];
  categorys?: { id: number | string; name: string }[];
  extraMeta?: ProductExtraMeta;
}

const EMPTY_EXTRA_META: ProductExtraMeta = {
  characteristics: {},
  stock: 0,
  weight: '',
  width: '',
  length: '',
  height: '',
  shippingUnit: '',
};

const SECTION_META: { key: BlockKey; i18nKey: string }[] = [
  { key: 'basic', i18nKey: 'sellercenter.products.create.basicInfo' },
  {
    key: 'characteristics',
    i18nKey: 'sellercenter.products.create.characteristicsTitle',
  },
  { key: 'pricing', i18nKey: 'sellercenter.products.create.pricingAndStock' },
  {
    key: 'description',
    i18nKey: 'sellercenter.products.create.descriptionTitle',
  },
  { key: 'shipping', i18nKey: 'sellercenter.products.create.shippingTitle' },
];

function CriterionIcon({ status }: { status: ContentScoreCriterion['status'] }) {
  if (status === 'pass') {
    return (
      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
    );
  }
  if (status === 'warning') {
    return (
      <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
    );
  }
  return <XCircle className="h-3.5 w-3.5 text-rose-500 shrink-0 mt-0.5" />;
}

function WatchedSidebarBridge({
  control,
  scrollToBlock,
  brandData,
  categorys,
  extraMeta,
}: {
  control: any;
  scrollToBlock: (key: BlockKey) => void;
  brandData: { id: number; name: string }[];
  categorys: { id: number | string; name: string }[];
  extraMeta: ProductExtraMeta;
}) {
  // Isolated subscription — typing in form fields re-renders only this sidebar, not the whole form
  const watched = useWatch({ control });
  return (
    <ProductFormSidebarInner
      watched={watched}
      scrollToBlock={scrollToBlock}
      brandData={brandData}
      categorys={categorys}
      extraMeta={extraMeta}
    />
  );
}

export const ProductFormSidebar = memo(function ProductFormSidebar({
  control,
  scrollToBlock,
  brandData = [],
  categorys = [],
  extraMeta = EMPTY_EXTRA_META,
}: ProductFormSidebarProps) {
  if (control) {
    return (
      <WatchedSidebarBridge
        control={control}
        scrollToBlock={scrollToBlock}
        brandData={brandData}
        categorys={categorys}
        extraMeta={extraMeta}
      />
    );
  }
  return (
    <ProductFormSidebarInner
      watched={{}}
      scrollToBlock={scrollToBlock}
      brandData={brandData}
      categorys={categorys}
      extraMeta={extraMeta}
    />
  );
});

const ProductFormSidebarInner = memo(function ProductFormSidebarInner({
  watched,
  scrollToBlock,
  brandData,
  categorys,
  extraMeta,
}: {
  watched: any;
  scrollToBlock: (key: BlockKey) => void;
  brandData: { id: number; name: string }[];
  categorys: { id: number | string; name: string }[];
  extraMeta: ProductExtraMeta;
}) {
  const { t } = useTranslation();
  const [expandedSection, setExpandedSection] = useState<BlockKey | ''>(
    'basic',
  );

  const scoreResult = useMemo(
    () =>
      evaluateProductContentScore({
        name: watched?.name,
        slugId: watched?.slugId,
        categories: watched?.categories,
        brandId: watched?.brandId,
        images: watched?.images,
        basePrice: watched?.basePrice,
        variants: watched?.variants,
        skus: watched?.skus,
        description: watched?.description,
        extra: extraMeta,
      }),
    [watched, extraMeta],
  );

  const previewData = useMemo<ProductPreviewData>(() => {
    const brandName =
      brandData.find((b) => Number(b.id) === Number(watched?.brandId))?.name ||
      '';

    const categoryMap = new Map(
      categorys.map((c) => [String(c.id), c.name]),
    );
    const categoryNames = (watched?.categories || [])
      .map((id: any) => categoryMap.get(String(id)))
      .filter(Boolean) as string[];

    const images = (watched?.images || [])
      .map((img: any) => (typeof img === 'string' ? img : img?.previewUrl))
      .filter(Boolean) as string[];

    return {
      name: watched?.name || '',
      slugId: watched?.slugId || '',
      brandName,
      categoryNames,
      images,
      basePrice: Number(watched?.basePrice || 0),
      variants: watched?.variants || [],
      skus: watched?.skus || [],
      description: watched?.description || '',
      extra: extraMeta,
    };
  }, [watched, brandData, categorys, extraMeta]);

  const toggleSection = (section: BlockKey) => {
    scrollToBlock(section);
    setExpandedSection((prev) => (prev === section ? '' : section));
  };

  return (
    <div className="flex flex-col gap-y-2">
      <Tabs defaultValue="info-product">
        <TabsList className="bg-muted w-full grid grid-cols-2">
          <TabsTrigger value="info-product">
            {t('sellercenter.products.create.productInfoTab')}
          </TabsTrigger>
          <TabsTrigger value="preview-product">
            {t('sellercenter.products.create.productPreviewTab')}
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Content Score */}
        <TabsContent value="info-product">
          <Card className="p-4 space-y-3">
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold">
                {t('sellercenter.products.create.contentScore')}
              </h2>
              <div className="flex items-center gap-1.5">
                <span
                  className={`text-lg font-bold tabular-nums ${scoreResult.grade.colorClass}`}
                >
                  {scoreResult.totalScore}
                </span>
                <span className="text-xs text-muted-foreground">
                  /{scoreResult.maxScore}
                </span>
              </div>
            </div>

            {/* Progress bar & Grade */}
            <div className="space-y-1.5">
              <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${scoreResult.grade.barClass}`}
                  style={{ width: `${scoreResult.totalScore}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className={`font-semibold ${scoreResult.grade.colorClass}`}>
                  {scoreResult.grade.label}
                </span>
                <span className="text-muted-foreground">
                  Đạt {scoreResult.passedCount}/{scoreResult.totalCriteriaCount}{' '}
                  tiêu chí
                </span>
              </div>
            </div>

            <div className="border-t" />

            {/* Sections Checklist */}
            <div className="space-y-2">
              {SECTION_META.map(({ key, i18nKey }) => {
                const section = scoreResult.sections[key];
                const isExpanded = expandedSection === key;
                const isFull = section.score === section.maxScore;
                const hasFail = section.criteria.some(
                  (c) => c.status === 'fail',
                );

                return (
                  <div
                    key={key}
                    className="rounded-lg border bg-card/60 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSection(key)}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-muted/40 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {isFull ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        ) : hasFail ? (
                          <XCircle className="h-4 w-4 text-rose-500 shrink-0" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                        )}
                        <span className="text-xs font-medium truncate">
                          {t(i18nKey)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge
                          variant={isFull ? 'default' : 'secondary'}
                          className={`text-[10px] px-1.5 py-0 tabular-nums ${
                            isFull
                              ? 'bg-emerald-600 hover:bg-emerald-600 text-white'
                              : ''
                          }`}
                        >
                          {section.score}/{section.maxScore}đ
                        </Badge>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t bg-muted/20 px-3 py-2.5 space-y-2">
                        {section.criteria.map((criterion) => (
                          <div
                            key={criterion.id}
                            className="flex items-start gap-2 text-xs"
                          >
                            <CriterionIcon status={criterion.status} />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-medium text-foreground">
                                  {criterion.label}
                                </span>
                                <span className="text-[10px] text-muted-foreground tabular-nums shrink-0">
                                  {criterion.score}/{criterion.maxScore}đ
                                </span>
                              </div>
                              <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                                {criterion.detail}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </TabsContent>

        {/* Tab 2: Full Preview (Mobile + Laptop) */}
        <TabsContent value="preview-product">
          <ProductPreviewPanel data={previewData} />
        </TabsContent>
      </Tabs>
    </div>
  );
});
