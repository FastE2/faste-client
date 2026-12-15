import { TAdminProduct } from '@/types/admin/product';

export type AiEvaluationDecision = 'PASS' | 'FAIL';

export interface AiProductEvaluationItem {
  product: TAdminProduct;
  decision: AiEvaluationDecision;
  score: number;
  autoApproved: boolean;
  summary: string;
  reasons: string[];
  evaluatedAt: string;
}

export interface AiEvaluationBatchResult {
  batchId: string;
  evaluatedAt: string;
  autoApproveEnabled: boolean;
  total: number;
  passed: AiProductEvaluationItem[];
  failed: AiProductEvaluationItem[];
}

const SUSPICIOUS_KEYWORDS = [
  'fake',
  'nhái',
  'super fake',
  'rep 1:1',
  'cấm',
  'lậu',
  'spam',
];

const MOCK_FAIL_REASONS_POOL = [
  'Hình ảnh sản phẩm chưa rõ nét hoặc nghi ngờ chứa watermark quảng cáo.',
  'Tên sản phẩm chứa từ khóa chưa chuẩn hóa / thiếu thông tin phân loại rõ ràng.',
  'Mức giá cơ bản có dấu hiệu bất thường so với mặt bằng danh mục.',
];

const MOCK_PASS_REASONS_POOL = [
  'Tên sản phẩm rõ ràng, đúng quy chuẩn hiển thị sàn.',
  'Giá bán hợp lệ, nằm trong ngưỡng tham chiếu danh mục.',
  'Không phát hiện từ khóa vi phạm chính sách nội dung.',
  'Thông tin hình ảnh và gian hàng đầy đủ.',
];

function evaluateSingleProductMock(
  product: TAdminProduct,
  autoApproveEnabled: boolean,
  evaluatedAt: string,
): AiProductEvaluationItem {
  const failReasons: string[] = [];
  const passReasons: string[] = [];

  const trimmedName = (product.name || '').trim();
  const lowerName = trimmedName.toLowerCase();

  if (trimmedName.length < 6) {
    failReasons.push(
      'Tên sản phẩm quá ngắn (dưới 6 ký tự), thiếu mô tả cơ bản.',
    );
  } else {
    passReasons.push(MOCK_PASS_REASONS_POOL[0]);
  }

  const matchedKeyword = SUSPICIOUS_KEYWORDS.find((kw) =>
    lowerName.includes(kw),
  );
  if (matchedKeyword) {
    failReasons.push(
      `Phát hiện từ khóa nhạy cảm / vi phạm chính sách ("${matchedKeyword}").`,
    );
  } else {
    passReasons.push(MOCK_PASS_REASONS_POOL[2]);
  }

  if (!product.basePrice || product.basePrice <= 0) {
    failReasons.push('Giá cơ bản không hợp lệ (<= 0đ).');
  } else {
    passReasons.push(MOCK_PASS_REASONS_POOL[1]);
  }

  if (!product.images || product.images.length === 0) {
    failReasons.push('Thiếu hình ảnh sản phẩm minh họa.');
  } else {
    passReasons.push(MOCK_PASS_REASONS_POOL[3]);
  }

  // Deterministic fallback so mock demos show both PASS and FAIL cases
  // even when all products have valid basic fields.
  if (failReasons.length === 0 && product.id % 3 === 0) {
    const reasonIdx = product.id % MOCK_FAIL_REASONS_POOL.length;
    failReasons.push(MOCK_FAIL_REASONS_POOL[reasonIdx]);
  }

  const passed = failReasons.length === 0;
  const score = passed
    ? 86 + (product.id % 13) // 86..98
    : Math.max(25, 62 - failReasons.length * 14 - (product.id % 9));

  return {
    product,
    decision: passed ? 'PASS' : 'FAIL',
    score,
    autoApproved: passed && autoApproveEnabled,
    summary: passed
      ? autoApproveEnabled
        ? 'Đạt toàn bộ tiêu chí kiểm duyệt AI — đã tự động duyệt (Mock).'
        : 'Đạt tiêu chí kiểm duyệt AI — sẵn sàng duyệt.'
      : 'Chưa đạt tiêu chí kiểm duyệt AI — cần admin kiểm tra thủ công.',
    reasons: passed ? passReasons : failReasons,
    evaluatedAt,
  };
}

/**
 * Mock AI evaluation & auto-approval service.
 * TODO: Replace this function with real backend AI endpoint call when ready.
 */
export async function mockEvaluateProductsWithAi(
  products: TAdminProduct[],
  options: { autoApprove: boolean } = { autoApprove: true },
): Promise<AiEvaluationBatchResult> {
  // Simulate AI inference latency
  const delayMs = Math.min(1800, 600 + products.length * 150);
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  const evaluatedAt = new Date().toISOString();
  const items = products.map((product) =>
    evaluateSingleProductMock(product, options.autoApprove, evaluatedAt),
  );

  const passed = items.filter((item) => item.decision === 'PASS');
  const failed = items.filter((item) => item.decision === 'FAIL');

  return {
    batchId: `AI-MOCK-${Date.now()}`,
    evaluatedAt,
    autoApproveEnabled: options.autoApprove,
    total: items.length,
    passed,
    failed,
  };
}
