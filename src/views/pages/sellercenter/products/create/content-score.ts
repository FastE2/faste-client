import { TSKUs, VariantsType } from '@/types/product';

export type ContentScoreSectionKey =
  | 'basic'
  | 'characteristics'
  | 'pricing'
  | 'description'
  | 'shipping';

export type CriterionStatus = 'pass' | 'warning' | 'fail';

export interface ContentScoreCriterion {
  id: string;
  label: string;
  detail: string;
  score: number;
  maxScore: number;
  status: CriterionStatus;
}

export interface ContentScoreSection {
  key: ContentScoreSectionKey;
  score: number;
  maxScore: number;
  criteria: ContentScoreCriterion[];
}

export interface ContentScoreGrade {
  label: string;
  level: 'poor' | 'average' | 'good' | 'excellent';
  colorClass: string;
  barClass: string;
}

export interface ContentScoreResult {
  totalScore: number;
  maxScore: number;
  grade: ContentScoreGrade;
  sections: Record<ContentScoreSectionKey, ContentScoreSection>;
  passedCount: number;
  totalCriteriaCount: number;
}

export interface ProductExtraMeta {
  characteristics: Record<number, string>;
  stock: number;
  weight: string;
  width: string;
  length: string;
  height: string;
  shippingUnit: string;
}

export interface ContentScoreInput {
  name?: string;
  slugId?: string;
  categories?: (number | string | undefined)[];
  brandId?: number;
  images?: any[];
  basePrice?: number;
  variants?: VariantsType;
  skus?: TSKUs[];
  description?: string;
  extra: ProductExtraMeta;
}

const BANNED_NAME_PATTERNS = [
  /\b(fake|super\s*fake|rep\s*1:1|nhái|hàng\s*lậu|spam)\b/i,
  /([!?*#$@])\1{2,}/,
];

function stripHtml(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isMostlyUppercase(text: string): boolean {
  const letters = text.replace(/[^a-zA-ZÀ-ỹ]/g, '');
  if (letters.length < 10) return false;
  const upperCount = letters
    .split('')
    .filter((ch) => ch === ch.toUpperCase() && ch !== ch.toLowerCase()).length;
  return upperCount / letters.length > 0.7;
}

export function getContentScoreGrade(score: number): ContentScoreGrade {
  if (score >= 85) {
    return {
      label: 'Xuất sắc',
      level: 'excellent',
      colorClass: 'text-emerald-600',
      barClass: 'bg-emerald-500',
    };
  }
  if (score >= 65) {
    return {
      label: 'Tốt',
      level: 'good',
      colorClass: 'text-blue-600',
      barClass: 'bg-blue-500',
    };
  }
  if (score >= 40) {
    return {
      label: 'Trung bình',
      level: 'average',
      colorClass: 'text-amber-600',
      barClass: 'bg-amber-500',
    };
  }
  return {
    label: 'Kém',
    level: 'poor',
    colorClass: 'text-rose-600',
    barClass: 'bg-rose-500',
  };
}

export function evaluateProductContentScore(
  input: ContentScoreInput,
): ContentScoreResult {
  const name = (input.name || '').trim();
  const slugId = (input.slugId || '').trim();
  const categoriesCount = (input.categories || []).filter(Boolean).length;
  const imagesCount = (input.images || []).length;
  const basePrice = Number(input.basePrice || 0);
  const skus = input.skus || [];
  const variants = input.variants || [];
  const rawDescription = input.description || '';
  const extra = input.extra;

  // === 1. BASIC INFO (35 pts) ===
  const basicCriteria: ContentScoreCriterion[] = [];

  // 1.1 Product Name (12 pts)
  const hasBannedPattern = BANNED_NAME_PATTERNS.some((rx) => rx.test(name));
  const mostlyCaps = isMostlyUppercase(name);
  if (!name || name.length < 10) {
    basicCriteria.push({
      id: 'basic-name',
      label: 'Tên sản phẩm chuẩn SEO',
      detail:
        name.length === 0
          ? 'Chưa nhập tên sản phẩm (nên từ 20–120 ký tự).'
          : `Tên quá ngắn (${name.length} ký tự). Nên có 20–120 ký tự kèm thương hiệu & đặc điểm chính.`,
      score: 0,
      maxScore: 12,
      status: 'fail',
    });
  } else if (hasBannedPattern) {
    basicCriteria.push({
      id: 'basic-name',
      label: 'Tên sản phẩm chuẩn SEO',
      detail:
        'Tên chứa từ khóa nhạy cảm hoặc ký tự spam (!!!, ***, fake...). Vui lòng chỉnh sửa.',
      score: 3,
      maxScore: 12,
      status: 'fail',
    });
  } else if (name.length < 20 || name.length > 120 || mostlyCaps) {
    basicCriteria.push({
      id: 'basic-name',
      label: 'Tên sản phẩm chuẩn SEO',
      detail: mostlyCaps
        ? 'Tránh viết IN HOA toàn bộ tên sản phẩm để dễ đọc hơn.'
        : name.length < 20
          ? `Hiện có ${name.length} ký tự — thêm thông tin nổi bật để đạt 20–120 ký tự.`
          : `Tên hơi dài (${name.length} ký tự) — nên rút gọn dưới 120 ký tự.`,
      score: 7,
      maxScore: 12,
      status: 'warning',
    });
  } else {
    basicCriteria.push({
      id: 'basic-name',
      label: 'Tên sản phẩm chuẩn SEO',
      detail: `Độ dài lý tưởng (${name.length} ký tự), rõ ràng và không vi phạm quy chuẩn.`,
      score: 12,
      maxScore: 12,
      status: 'pass',
    });
  }

  // 1.2 Product Images (13 pts)
  if (imagesCount === 0) {
    basicCriteria.push({
      id: 'basic-images',
      label: 'Hình ảnh sản phẩm',
      detail:
        'Chưa có ảnh. Tải lên ít nhất 3–5 ảnh rõ nét để tăng tỷ lệ chuyển đổi.',
      score: 0,
      maxScore: 13,
      status: 'fail',
    });
  } else if (imagesCount < 3) {
    basicCriteria.push({
      id: 'basic-images',
      label: 'Hình ảnh sản phẩm',
      detail: `Mới có ${imagesCount}/8 ảnh. Nên thêm tối thiểu 3 ảnh (tốt nhất từ 5 ảnh).`,
      score: 5,
      maxScore: 13,
      status: 'warning',
    });
  } else if (imagesCount < 5) {
    basicCriteria.push({
      id: 'basic-images',
      label: 'Hình ảnh sản phẩm',
      detail: `Có ${imagesCount}/8 ảnh — thêm đủ 5 ảnh trở lên để đạt điểm tối đa.`,
      score: 10,
      maxScore: 13,
      status: 'warning',
    });
  } else {
    basicCriteria.push({
      id: 'basic-images',
      label: 'Hình ảnh sản phẩm',
      detail: `Đầy đủ ${imagesCount}/8 ảnh đa góc chụp.`,
      score: 13,
      maxScore: 13,
      status: 'pass',
    });
  }

  // 1.3 Category (5 pts)
  basicCriteria.push({
    id: 'basic-category',
    label: 'Danh mục sản phẩm',
    detail:
      categoriesCount > 0
        ? `Đã phân loại vào ${categoriesCount} danh mục.`
        : 'Chưa chọn danh mục ngành hàng.',
    score: categoriesCount > 0 ? 5 : 0,
    maxScore: 5,
    status: categoriesCount > 0 ? 'pass' : 'fail',
  });

  // 1.4 Brand & Slug (5 pts)
  const hasBrand = Boolean(input.brandId);
  const hasValidSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slugId);
  const brandSlugScore = (hasBrand ? 3 : 0) + (hasValidSlug ? 2 : 0);
  basicCriteria.push({
    id: 'basic-brand-slug',
    label: 'Thương hiệu & Đường dẫn (Slug)',
    detail:
      hasBrand && hasValidSlug
        ? 'Đã chọn thương hiệu và có đường dẫn thân thiện SEO.'
        : !hasBrand && !hasValidSlug
          ? 'Chưa chọn thương hiệu và chưa có slug hợp lệ.'
          : !hasBrand
            ? 'Nên chọn thương hiệu để tăng độ tin cậy (+3đ).'
            : 'Slug nên chỉ gồm chữ thường không dấu và dấu gạch ngang (+2đ).',
    score: brandSlugScore,
    maxScore: 5,
    status:
      brandSlugScore === 5 ? 'pass' : brandSlugScore > 0 ? 'warning' : 'fail',
  });

  // === 2. CHARACTERISTICS (15 pts) ===
  const filledCharacteristics = Object.values(
    extra.characteristics || {},
  ).filter((v) => v && v.trim().length > 0).length;
  const characteristicsCriteria: ContentScoreCriterion[] = [
    {
      id: 'char-required',
      label: 'Đặc tính bắt buộc (tối thiểu 3)',
      detail:
        filledCharacteristics >= 3
          ? `Đã điền ${filledCharacteristics}/8 đặc tính sản phẩm.`
          : `Mới điền ${filledCharacteristics}/3 đặc tính cơ bản.`,
      score: Math.min(9, filledCharacteristics * 3),
      maxScore: 9,
      status:
        filledCharacteristics >= 3
          ? 'pass'
          : filledCharacteristics > 0
            ? 'warning'
            : 'fail',
    },
    {
      id: 'char-extra',
      label: 'Thông số chi tiết mở rộng (≥ 5)',
      detail:
        filledCharacteristics >= 5
          ? 'Thông số kỹ thuật đầy đủ giúp khách dễ lọc & so sánh.'
          : `Điền thêm ${Math.max(0, 5 - filledCharacteristics)} đặc tính nữa để đạt điểm tối đa.`,
      score:
        filledCharacteristics >= 5 ? 6 : filledCharacteristics === 4 ? 3 : 0,
      maxScore: 6,
      status:
        filledCharacteristics >= 5
          ? 'pass'
          : filledCharacteristics === 4
            ? 'warning'
            : 'fail',
    },
  ];

  // === 3. PRICING, STOCK & VARIANTS (20 pts) ===
  const pricingCriteria: ContentScoreCriterion[] = [];
  if (basePrice <= 0) {
    pricingCriteria.push({
      id: 'price-base',
      label: 'Giá bán cơ bản',
      detail: 'Chưa thiết lập giá bán hợp lệ (> 0đ).',
      score: 0,
      maxScore: 8,
      status: 'fail',
    });
  } else if (basePrice < 1000) {
    pricingCriteria.push({
      id: 'price-base',
      label: 'Giá bán cơ bản',
      detail: 'Giá bán dưới 1.000đ — kiểm tra lại để tránh nhập nhầm đơn vị.',
      score: 4,
      maxScore: 8,
      status: 'warning',
    });
  } else {
    pricingCriteria.push({
      id: 'price-base',
      label: 'Giá bán cơ bản',
      detail: 'Giá bán hợp lệ.',
      score: 8,
      maxScore: 8,
      status: 'pass',
    });
  }

  if (skus.length > 0) {
    const allSkusHavePrice = skus.every((s) => Number(s.price) > 0);
    const allSkusHaveStock = skus.every((s) => Number(s.quantity) > 0);
    const skuCodes = skus.map((s) => (s.skuCode || '').trim()).filter(Boolean);
    const uniqueSkuCodes = new Set(skuCodes).size === skus.length;

    const skuScore =
      (allSkusHavePrice ? 4 : 0) +
      (allSkusHaveStock ? 4 : 0) +
      (uniqueSkuCodes ? 4 : 0);

    const missingParts: string[] = [];
    if (!allSkusHavePrice) missingParts.push('giá > 0');
    if (!allSkusHaveStock) missingParts.push('tồn kho > 0');
    if (!uniqueSkuCodes) missingParts.push('mã SKU không trùng');

    pricingCriteria.push({
      id: 'price-skus',
      label: `Biến thể & Tồn kho (${skus.length} SKU)`,
      detail:
        missingParts.length === 0
          ? `Tất cả ${skus.length} SKU đã đủ giá, tồn kho và mã SKU duy nhất.`
          : `Một số SKU còn thiếu: ${missingParts.join(', ')}.`,
      score: skuScore,
      maxScore: 12,
      status: skuScore === 12 ? 'pass' : skuScore >= 4 ? 'warning' : 'fail',
    });
  } else {
    const hasStock = Number(extra.stock || 0) > 0;
    const hasVariantDraft = variants.length > 0;
    pricingCriteria.push({
      id: 'price-stock',
      label: 'Tồn kho & Phân loại',
      detail: hasStock
        ? 'Đã có tồn kho. Thêm biến thể (Màu/Size) nếu có để đạt 12/12đ.'
        : hasVariantDraft
          ? 'Đã thêm nhóm biến thể — nhập tên và tùy chọn để sinh bảng SKU.'
          : 'Chưa nhập số lượng tồn kho (> 0) hoặc biến thể sản phẩm.',
      score: hasStock ? 9 : 0,
      maxScore: 12,
      status: hasStock ? 'warning' : 'fail',
    });
  }

  // === 4. DESCRIPTION (20 pts) ===
  const plainDesc = stripHtml(rawDescription);
  const wordsCount = plainDesc
    ? plainDesc.split(/\s+/).filter(Boolean).length
    : 0;
  const hasDescImage = /<img\s/i.test(rawDescription);
  const hasRichStructure =
    /<(ul|ol|li|h[1-6]|strong|b)\b/i.test(rawDescription) ||
    (rawDescription.match(/<p\b/gi)?.length ?? 0) >= 2;

  const descriptionCriteria: ContentScoreCriterion[] = [
    {
      id: 'desc-length',
      label: 'Độ dài mô tả sản phẩm',
      detail:
        wordsCount >= 120
          ? `Mô tả chi tiết (${wordsCount} từ).`
          : wordsCount >= 50
            ? `Hiện có ${wordsCount} từ — nên mở rộng lên ≥ 120 từ (công dụng, chất liệu, bảo hành).`
            : wordsCount >= 20
              ? `Mô tả hơi ngắn (${wordsCount} từ). Nên viết tối thiểu 50 từ.`
              : `Mô tả quá ngắn (${wordsCount} từ). Cần tối thiểu 50 từ.`,
      score:
        wordsCount >= 120
          ? 10
          : wordsCount >= 50
            ? 8
            : wordsCount >= 20
              ? 4
              : 0,
      maxScore: 10,
      status:
        wordsCount >= 120 ? 'pass' : wordsCount >= 20 ? 'warning' : 'fail',
    },
    {
      id: 'desc-structure',
      label: 'Bố cục rõ ràng (đoạn văn / gạch đầu dòng)',
      detail: hasRichStructure
        ? 'Mô tả có chia đoạn, in đậm hoặc danh sách dễ đọc.'
        : 'Nên chia đoạn, dùng in đậm hoặc gạch đầu dòng cho điểm nổi bật.',
      score: hasRichStructure ? 5 : 0,
      maxScore: 5,
      status: hasRichStructure ? 'pass' : 'warning',
    },
    {
      id: 'desc-images',
      label: 'Hình ảnh trong mô tả',
      detail: hasDescImage
        ? 'Đã chèn hình ảnh minh họa trong phần mô tả.'
        : 'Chèn thêm ít nhất 1 ảnh minh họa vào mô tả (+5đ).',
      score: hasDescImage ? 5 : 0,
      maxScore: 5,
      status: hasDescImage ? 'pass' : 'warning',
    },
  ];

  // === 5. SHIPPING (10 pts) ===
  const hasWeight = Number(extra.weight || 0) > 0;
  const hasDimensions =
    Number(extra.width || 0) > 0 &&
    Number(extra.length || 0) > 0 &&
    Number(extra.height || 0) > 0;
  const hasShippingUnit = Boolean(extra.shippingUnit);

  const shippingCriteria: ContentScoreCriterion[] = [
    {
      id: 'ship-weight',
      label: 'Cân nặng đóng gói',
      detail: hasWeight
        ? `Đã nhập cân nặng (${extra.weight} gr).`
        : 'Chưa nhập cân nặng sản phẩm sau đóng gói.',
      score: hasWeight ? 4 : 0,
      maxScore: 4,
      status: hasWeight ? 'pass' : 'fail',
    },
    {
      id: 'ship-dimensions',
      label: 'Kích thước đóng gói (D × R × C)',
      detail: hasDimensions
        ? `${extra.length} × ${extra.width} × ${extra.height} cm.`
        : 'Nhập đủ Rộng, Dài, Cao giúp tính phí ship chính xác.',
      score: hasDimensions ? 3 : 0,
      maxScore: 3,
      status: hasDimensions ? 'pass' : 'warning',
    },
    {
      id: 'ship-unit',
      label: 'Đơn vị vận chuyển',
      detail: hasShippingUnit
        ? `Đơn vị vận chuyển: ${extra.shippingUnit}.`
        : 'Chưa chọn đơn vị vận chuyển.',
      score: hasShippingUnit ? 3 : 0,
      maxScore: 3,
      status: hasShippingUnit ? 'pass' : 'warning',
    },
  ];

  const makeSection = (
    key: ContentScoreSectionKey,
    criteria: ContentScoreCriterion[],
  ): ContentScoreSection => ({
    key,
    score: criteria.reduce((s, c) => s + c.score, 0),
    maxScore: criteria.reduce((s, c) => s + c.maxScore, 0),
    criteria,
  });

  const sections: Record<ContentScoreSectionKey, ContentScoreSection> = {
    basic: makeSection('basic', basicCriteria),
    characteristics: makeSection('characteristics', characteristicsCriteria),
    pricing: makeSection('pricing', pricingCriteria),
    description: makeSection('description', descriptionCriteria),
    shipping: makeSection('shipping', shippingCriteria),
  };

  const allCriteria = Object.values(sections).flatMap((s) => s.criteria);
  const totalScore = Object.values(sections).reduce(
    (s, sec) => s + sec.score,
    0,
  );
  const maxScore = Object.values(sections).reduce(
    (s, sec) => s + sec.maxScore,
    0,
  );
  const passedCount = allCriteria.filter((c) => c.status === 'pass').length;

  return {
    totalScore,
    maxScore,
    grade: getContentScoreGrade(totalScore),
    sections,
    passedCount,
    totalCriteriaCount: allCriteria.length,
  };
}
